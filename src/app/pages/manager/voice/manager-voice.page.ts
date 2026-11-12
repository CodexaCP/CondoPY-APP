import { Component, NgZone } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { Capacitor } from '@capacitor/core';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { BuildingContextService } from '../../../core/building-context.service';
import { VoiceCommandsService } from '../../../core/voice-commands.service';
import { MorosityUnit, VoiceCommandInterpretation } from '../../../core/voice.models';
import { formatGs } from '../manager.util';

// Comandos de voz del Encargado: crear período vacío / igual al anterior y listar morosos por antigüedad.
// Lo que escribe (crear/clonar) siempre pide confirmación antes de ejecutarse.
@Component({
  selector: 'app-manager-voice',
  templateUrl: './manager-voice.page.html',
  styleUrls: ['../manager.shared.scss', './manager-voice.page.scss'],
  standalone: false,
})
export class ManagerVoicePage {
  text = '';
  busy = false;
  listening = false;
  error = '';
  info = '';
  success = '';
  delinquents: MorosityUnit[] | null = null;
  summary = '';
  total = 0;

  readonly gs = formatGs;

  constructor(
    private buildings: BuildingContextService,
    private voice: VoiceCommandsService,
    private alertCtrl: AlertController,
    private toast: ToastController,
    private zone: NgZone
  ) {}

  get buildingId(): string | null { return this.buildings.selectedId; }

  fmt(value: string): string {
    const [y, m, d] = value.split('-');
    return `${d}/${m}/${y}`;
  }

  private reset(): void {
    this.error = '';
    this.info = '';
    this.success = '';
    this.delinquents = null;
  }

  async listen(): Promise<void> {
    this.reset();
    if (Capacitor.isNativePlatform()) {
      await this.listenNative();
    } else {
      this.listenWeb();
    }
  }

  private async listenNative(): Promise<void> {
    try {
      const { available } = await SpeechRecognition.available();
      if (!available) {
        this.info = 'Este teléfono no tiene reconocimiento de voz: escribí el comando.';
        return;
      }
      let perm = await SpeechRecognition.checkPermissions();
      if (perm.speechRecognition !== 'granted') {
        perm = await SpeechRecognition.requestPermissions();
      }
      if (perm.speechRecognition !== 'granted') {
        this.info = 'Sin permiso de micrófono: escribí el comando.';
        return;
      }
      this.listening = true;
      const res = await SpeechRecognition.start({
        language: 'es-PY',
        maxResults: 1,
        partialResults: false,
        popup: true,
        prompt: 'Decí el comando',
      });
      this.zone.run(() => {
        this.listening = false;
        this.text = res.matches?.[0] ?? '';
        if (this.text) this.interpret();
      });
    } catch {
      this.zone.run(() => {
        this.listening = false;
        this.error = 'No pude escuchar. Probá de nuevo o escribí el comando.';
      });
    }
  }

  // En el navegador (no nativo) se usa el reconocimiento de voz del navegador si existe; si no, solo texto.
  private listenWeb(): void {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      this.info = 'Este navegador no permite dictar: escribí el comando.';
      return;
    }
    const rec = new SR();
    rec.lang = 'es-PY';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e: any) => this.zone.run(() => {
      this.text = e.results[0][0].transcript;
      this.interpret();
    });
    rec.onerror = () => this.zone.run(() => {
      this.error = 'No pude escuchar. Probá de nuevo o escribí el comando.';
    });
    rec.onend = () => this.zone.run(() => { this.listening = false; });
    this.listening = true;
    rec.start();
  }

  interpret(): void {
    const command = this.text.trim();
    if (!command) return;
    this.reset();
    const buildingId = this.buildingId ?? undefined;
    this.busy = true;
    this.voice.interpret(command, buildingId).subscribe({
      next: result => {
        if (result.message) {
          this.info = result.message;
          this.busy = false;
          return;
        }
        if (result.intent === 'ListDelinquents') {
          this.voice.getMorosityUnits(buildingId, result.dueOnOrBefore).subscribe({
            next: rows => {
              this.summary = result.summary;
              this.total = rows.reduce((acc, r) => acc + r.totalBalance, 0);
              this.delinquents = rows;
              this.busy = false;
            },
            error: err => this.fail(err, 'No se pudo procesar el comando.'),
          });
          return;
        }
        this.busy = false;
        if (result.requiresConfirmation) void this.askConfirmation(result);
      },
      error: err => this.fail(err, 'No se pudo procesar el comando.'),
    });
  }

  private async askConfirmation(result: VoiceCommandInterpretation): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Confirmar',
      message: result.summary,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Confirmar', role: 'confirm', handler: () => { this.execute(result); } },
      ],
    });
    await alert.present();
  }

  // Solo se llama desde el botón «Confirmar».
  private execute(result: VoiceCommandInterpretation): void {
    this.busy = true;
    if (result.intent === 'ClonePreviousPeriod') {
      this.voice.clonePeriod(result.sourcePeriodId!).subscribe({
        next: r => this.done(`Período ${r.period.name} creado con ${r.copiedExpenses} gastos y ${r.copiedIncomes} ingresos copiados.`),
        error: err => this.fail(err, 'No se pudo crear el período.'),
      });
    } else {
      this.voice.createPeriod(result.proposedPeriod!).subscribe({
        next: p => this.done(`Período ${p.name} creado sin gastos.`),
        error: err => this.fail(err, 'No se pudo crear el período.'),
      });
    }
  }

  private done(message: string): void {
    this.busy = false;
    this.success = message;
    void this.toast.create({ message, duration: 3000, color: 'success' }).then(t => t.present());
  }

  private fail(err: any, fallback: string): void {
    this.busy = false;
    const body = err?.error;
    this.error = (typeof body === 'string' && body) || body?.message || body?.detail || fallback;
    void this.toast.create({ message: this.error, duration: 3000, color: 'danger' }).then(t => t.present());
  }
}
