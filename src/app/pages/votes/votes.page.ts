import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AlertController, NavController, ToastController } from '@ionic/angular';
import { finalize } from 'rxjs';
import { OwnerVotesService } from '../../core/owner-votes.service';
import { OwnerVote, OwnerVoteUnit } from '../../core/votes.models';
import { apiErrorMessage } from '../marketplace/marketplace.util';

@Component({
  selector: 'app-votes',
  templateUrl: './votes.page.html',
  styleUrls: ['./votes.page.scss'],
  standalone: false,
})
export class VotesPage implements OnInit {
  votes: OwnerVote[] = [];
  loading = true;
  error = '';
  segment: 'open' | 'finished' = 'open';
  focusId: string | null = null;
  savingKey: string | null = null;
  selection: Record<string, string> = {};

  constructor(
    private readonly votesService: OwnerVotesService,
    private readonly route: ActivatedRoute,
    private readonly navCtrl: NavController,
    private readonly alertCtrl: AlertController,
    private readonly toastCtrl: ToastController
  ) {}

  ngOnInit(): void {
    this.focusId = this.route.snapshot.queryParamMap.get('focus');
  }

  ionViewWillEnter(): void {
    this.load();
  }

  get openVotes(): OwnerVote[] {
    return this.votes.filter(v => v.status === 'Open');
  }

  get finishedVotes(): OwnerVote[] {
    return this.votes.filter(v => v.status !== 'Open');
  }

  key(vote: OwnerVote, unit: OwnerVoteUnit): string {
    return `${vote.id}:${unit.unitId}`;
  }

  load(event?: CustomEvent): void {
    this.error = '';
    this.votesService.getAll().subscribe({
      next: list => {
        this.votes = list;
        for (const vote of list) {
          for (const unit of vote.myUnits) {
            const key = this.key(vote, unit);
            if (unit.votedOptionId && !(key in this.selection)) {
              this.selection[key] = unit.votedOptionId;
            }
          }
        }
        const focused = this.focusId ? list.find(v => v.id === this.focusId) : null;
        if (focused && focused.status !== 'Open') {
          this.segment = 'finished';
        }
        this.loading = false;
        event?.detail.complete();
      },
      error: (err) => {
        this.loading = false;
        this.error = apiErrorMessage(err, 'No se pudieron cargar las votaciones.');
        event?.detail.complete();
      }
    });
  }

  async confirmCast(vote: OwnerVote, unit: OwnerVoteUnit): Promise<void> {
    const key = this.key(vote, unit);
    const optionId = this.selection[key];
    if (!optionId) {
      await this.toast('Elegí una opción.', 'warning');
      return;
    }
    if (optionId === unit.votedOptionId) {
      return;
    }
    const label = vote.options.find(o => o.id === optionId)?.label ?? '';
    const alert = await this.alertCtrl.create({
      header: 'Confirmar voto',
      message: `Unidad ${unit.unitCode}: "${label}"` + (unit.votedOptionId ? ' (reemplaza tu voto anterior)' : ''),
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Votar', handler: () => this.cast(vote, unit, optionId) }
      ]
    });
    await alert.present();
  }

  private cast(vote: OwnerVote, unit: OwnerVoteUnit, optionId: string): void {
    this.savingKey = this.key(vote, unit);
    this.votesService.cast(vote.id, { unitId: unit.unitId, voteOptionId: optionId })
      .pipe(finalize(() => this.savingKey = null))
      .subscribe({
        next: updated => {
          this.votes = this.votes.map(v => v.id === updated.id ? updated : v);
          void this.toast('Voto registrado.', 'success');
        },
        error: (err) => {
          void this.toast(apiErrorMessage(err, 'No se pudo registrar el voto.'), 'danger');
          this.load();
        }
      });
  }

  private async toast(message: string, color: string): Promise<void> {
    const t = await this.toastCtrl.create({ message, color, duration: 2500, position: 'bottom' });
    await t.present();
  }

  statusLabel(status: string): string {
    switch (status) {
      case 'Open': return 'Abierta';
      case 'Closed': return 'Cerrada';
      case 'Cancelled': return 'Anulada';
      default: return status;
    }
  }

  dateLabel(vote: OwnerVote): string {
    const value = vote.status === 'Open' ? vote.openedAtUtc : (vote.closedAtUtc ?? vote.cancelledAtUtc ?? vote.openedAtUtc);
    if (!value) return '';
    return new Date(value).toLocaleString('es-PY', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  goBack(): void {
    this.navCtrl.back();
  }
}
