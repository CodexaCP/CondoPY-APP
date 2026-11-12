// Modelos de los comandos de voz del Encargado (ver docs/GUIA_PRUEBAS_COMANDOS_DE_VOZ.md en el repo del backend).

export type VoiceCommandIntent = 'Unknown' | 'CreateEmptyPeriod' | 'ClonePreviousPeriod' | 'ListDelinquents';
export type OverdueAgeUnit = 'Days' | 'Weeks' | 'Months' | 'Years';

export interface ExpensePeriodRequest {
  buildingId: string;
  year: number;
  month: number;
  name: string;
  startDate: string;
  endDate: string;
  dueDate: string;
  lateFeeDate: string | null;
  status: string;
  notes: string;
}

export interface VoiceCommandInterpretation {
  text: string; intent: VoiceCommandIntent; requiresConfirmation: boolean; summary: string; message: string | null;
  buildingId: string | null; buildingName: string | null; sourcePeriodId: string | null; sourcePeriodName: string | null;
  targetPeriodName: string | null; proposedPeriod: ExpensePeriodRequest | null;
  ageAmount: number | null; ageUnit: OverdueAgeUnit | null; dueOnOrBefore: string | null;
}

export interface MorosityUnit {
  unitId: string; unitCode: string; buildingId: string; buildingName: string;
  responsibleName: string; responsiblePhone: string; ownerName: string; ownerPhone: string;
  oldestDueDate: string; daysOverdue: number; overduePeriods: number; totalBalance: number;
}

export interface ClonePeriodResult {
  period: { id: string; name: string };
  copiedExpenses: number;
  copiedIncomes: number;
  accumulatedBalance: number;
}
