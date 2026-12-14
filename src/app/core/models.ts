export interface LoginRequest {
  email: string;
  password: string;
}

import { CompanyLocale } from './locale.models';

export interface LoginResponse {
  token: string;
  mustChangePassword: boolean;
  userId: string;
  fullName: string;
  email: string;
  role: string;
  // País, moneda, impuesto, vocabulario y capacidades de la empresa (Paraguay si no tiene empresa).
  locale?: CompanyLocale;
}

export interface MyUnit {
  unitId: string;
  unitCode: string;
  floor: string;
  coefficient: number;
  buildingId: string;
  buildingName: string;
  buildingCode: string;
  buildingAddress: string;
  condominiumId: string;
  condominiumName: string;
  relationRole: string;
  isPrimary: boolean;
}

export interface AccountStatementPeriod {
  expensePeriodId: string;
  expensePeriodName: string;
  year: number;
  month: number;
  startDate: string;
  endDate: string;
  dueDate: string;
  status: string;
  totalCharges: number;
  totalPayments: number;
  balance: number;
  previousBalance: number;
  runningBalance: number;
}

export interface AccountStatementCharge {
  id: string;
  chargeType: string;
  concept: string;
  amount: number;
  notes: string;
  isReversal: boolean;
}

export interface AccountStatementPayment {
  id: string;
  paymentDate: string;
  amount: number;
  method: string;
  reference: string;
  notes: string;
  isReversed: boolean;
  reversedAt: string | null;
}

export interface AccountStatementDetail {
  unitId: string;
  unitCode: string;
  buildingId: string;
  buildingName: string;
  expensePeriodId: string;
  expensePeriodName: string;
  year: number;
  month: number;
  startDate: string;
  endDate: string;
  dueDate: string;
  status: string;
  charges: AccountStatementCharge[];
  payments: AccountStatementPayment[];
  totalCharges: number;
  totalPayments: number;
  balance: number;
}

export type ClaimCategory = 'Ruido' | 'Limpieza' | 'Mantenimiento' | 'Otro';
export type ClaimStatus = 'Pendiente' | 'EnProceso' | 'Resuelto';

export interface Claim {
  id: string;
  condominiumId: string | null;
  condominiumName: string;
  buildingId: string;
  buildingName: string;
  unitId: string;
  unitCode: string;
  category: ClaimCategory;
  description: string;
  status: ClaimStatus;
  createdByUserId: string;
  createdByName: string;
  createdAtUtc: string;
  updatedAtUtc: string;
  resolvedAtUtc: string | null;
  resolvedByUserId: string | null;
  resolvedByUserName: string;
}

export interface CreateClaimRequest {
  unitId: string;
  category: ClaimCategory;
  description: string;
}

// ── Owner Payments ────────────────────────────────────────────────────────────

export type OwnerPaymentStatus = 'Pending' | 'UnderReview' | 'Approved' | 'Rejected';

export interface OwnerPayment {
  id: string;
  reference: string;
  ownerId: string;
  ownerFullName: string;
  paymentDate: string;
  comprobanteUrl: string | null;
  declaredAmount: number;
  reviewedAmount: number | null;
  status: OwnerPaymentStatus;
  rejectionReason: string | null;
  reviewedAt: string | null;
  resolvedAt: string | null;
  createdAtUtc: string;
  units: OwnerPaymentUnit[];
  applications?: OwnerPaymentApplication[];
  // App: lo declaró el propietario. Web: lo registró el personal. Online: lo confirmó el proveedor de pagos.
  channel?: 'App' | 'Web' | 'Online';
}

export interface OwnerPaymentInvoice {
  id: string;
  numeroFormateado: string | null;
  unitCode: string;
  montoTotal: number;
  fechaEmisionUtc: string | null;
}

export interface OwnerPaymentApplication {
  unitCode: string;
  concept: string;
  periodYear: number;
  periodMonth: number;
  amount: number;
}

export interface OwnerPaymentUnit {
  unitId: string;
  unitCode: string;
  allocatedAmount: number;
}

export interface OwnerPaymentCreateRequest {
  unitIds: string[];
  paymentDate: string;
  declaredAmount: number;
  comprobanteUrl: string | null;
}

export interface OwnerDebtCharge {
  chargeId: string;
  concept: string;
  chargeType: string;
  periodYear: number;
  periodMonth: number;
  amount: number;
  pendingAmount: number;
}

export interface OwnerDebtUnit {
  unitId: string;
  unitCode: string;
  buildingName: string;
  totalDebt: number;
  charges: OwnerDebtCharge[];
}

// Saldo a favor: se genera por notas de credito y se descuenta solo en el proximo pago aprobado.
export interface OwnerCredit {
  amount: number;
}

// ── Announcements ─────────────────────────────────────────────────────────────

export type AnnouncementCategory = 'General' | 'Mantenimiento' | 'Seguridad' | 'Financiero' | 'Convocatoria' | 'Otro';

export interface Announcement {
  id: string;
  buildingId: string;
  buildingName: string;
  title: string;
  body: string;
  category: AnnouncementCategory;
  publishedAt: string | null;
  expiresAt: string | null;
  isActive: boolean;
  createdByUserId: string | null;
  createdByName: string;
  createdAtUtc: string;
  updatedAtUtc: string;
}

// ── Notifications ─────────────────────────────────────────────────────────────

export type NotificationType =
  | 'OwnerPaymentSubmitted'
  | 'PaymentUnderReview'
  | 'PaymentApproved'
  | 'PaymentRejected'
  | 'LateFeeConfigChanged'
  | 'AmenityReservationUpdated'
  | 'AnnouncementPublished'
  | 'ClaimCreated'
  | 'ClaimStatusUpdated'
  | 'AmenityReservationCreated'
  | 'VoteOpened'
  | 'ExpensePeriodPublished'
  | 'SettlementRejected'
  | 'InvoiceIssued'
  | 'InvoiceVoided'
  | 'CreditNoteApproved'
  | 'CreditNoteVoided'
  | 'SettlementPendingPresidentReview'
  | 'SettlementRejectedByPresident'
  | 'SettlementApprovedByPresident'
  | 'ExpensePeriodUnpublished'
  | 'PlanExpiringSoon'
  | 'PlanExpired'
  | 'PlanSuspended'
  | 'MarketplaceReservationExpired'
  | 'MarketplacePaymentPending'
  | 'MarketplaceReservationConfirmed'
  | 'MarketplaceReservationRejected'
  | 'MarketplaceNewReservation'
  | 'MarketplaceCreditApplied'
  | 'MarketplaceCreditReversed'
  | 'MarketplaceReservationCancelled'
  | 'MarketplaceRefundPending'
  | 'MarketplaceRefundReturned'
  | 'MarketplaceRefundOverdue'
  | 'MarketplaceClaimOpened'
  | 'MarketplaceClaimResolved'
  | 'MarketplaceStartNotice'
  | 'MarketplaceHandoverNote'
  | 'SupplierCreditApplied';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  isRead: boolean;
  entityType: string | null;
  entityId: string | null;
  createdAtUtc: string;
}

// ── Amenities ──────────────────────────────────────────────────────────

export type AmenityReservationStatus = 'PendingPayment' | 'PendingReview' | 'Confirmed' | 'Rejected' | 'Cancelled';

export interface Amenity {
  id: string;
  buildingId: string;
  buildingName: string;
  name: string;
  description: string;
  reservationPrice: number;
  isActive: boolean;
}

export interface AmenityScheduleSlot {
  startsAt: string;
  endsAt: string;
  status: AmenityReservationStatus;
}

export interface AmenityReservation {
  id: string;
  amenityId: string;
  amenityName: string;
  buildingId: string;
  buildingName: string;
  startsAt: string;
  endsAt: string;
  price: number;
  status: AmenityReservationStatus;
  notes: string;
  comprobanteUrl: string | null;
  reservedByName: string;
  rejectionReason: string | null;
  createdAtUtc: string;
}

// ── Liquidacion / revision del presidente de consorcio ───────────────────

export interface SettlementCategoryItem {
  description: string;
  amount: number;
}

export interface SettlementCategoryTotal {
  category: string;
  expenseCount: number;
  amount: number;
  items: SettlementCategoryItem[];
}

export interface ExpenseSettlementSummary {
  id: string | null;
  // false = el edificio publica sin revisión del presidente del consorcio (no hay paso del presidente).
  requiresPresidentReview?: boolean;
  expensePeriodId: string;
  buildingId: string;
  expensePeriodName: string;
  buildingName: string;
  totalBuildingExpenses: number;
  totalBuildingIncomes: number;
  reserveFundAmount: number;
  extraordinaryAmount: number;
  netCommonAmount: number;
  status: string | null;
  periodStatus: string;
  generatedChargeCount: number;
  isCalculated: boolean;
  categoryTotals: SettlementCategoryTotal[];
  presidentApprovedAtUtc: string | null;
  presidentApprovedByUserId: string | null;
  presidentRejectionReason: string;
  presidentRejectedAtUtc: string | null;
  presidentRejectedByUserId: string | null;
}

export interface PresidentSettlementExpenseItem {
  id: string;
  category: string;
  supplierName: string;
  description: string;
  expenseDate: string;
  amount: number;
  hasReceipt: boolean;
  receiptFileName: string | null;
}

export interface PresidentSettlementReview {
  settlement: ExpenseSettlementSummary;
  expenses: PresidentSettlementExpenseItem[];
}

// Publicidad del edificio (banners). Viene vacía si el edificio no tiene el módulo activado.
export interface AdSlot {
  id: string;
  advertiserName: string;
  description: string | null;
  ctaText: string;
  ctaUrl: string | null;
  imageUrl: string;
  category: string;
  position: number;
}

export interface BuildingAds {
  slots: AdSlot[];
  // Teléfono de contacto del edificio, para el banner "publicitá acá" cuando no hay campañas.
  managerPhone: string | null;
  // Segundos que se muestra cada banner (lo define el SuperAdmin por edificio).
  rotationSeconds: number;
}
