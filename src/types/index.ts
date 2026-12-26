export type UserRole = "admin" | "operator" | "customer";

export type RequestStatus =
  | "REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "SCHEDULED"
  | "COLLECTED"
  | "AWAITING_PAYMENT"
  | "PAID"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus = "UNPAID" | "PENDING" | "PAID" | "FAILED" | "CANCELLED";

export type ProcessingStatus = "PENDING" | "PROCESSED";

export interface WasteCategory {
  _id: string;
  name: string;
  description: string;
  examples: string[];
  preparationRule?: string;
  image: string;
  pricePerKg: number;
  isActive: boolean;
  createdAt?: string;
}

export interface ServiceArea {
  _id: string;
  name: string;
  cityOrDistrict: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
}

export interface RecyclingCenter {
  _id: string;
  name: string;
  district: string;
  address?: string;
  isActive: boolean;
}

export interface RequestItem {
  _id?: string;
  categoryId: string;
  categoryName: string;
  unitPrice: number;
  estimatedWeight: number;
  description?: string;
  wasteImage?: string;
  actualWeight?: number | null;
  recyclableWeight?: number | null;
  nonRecyclableWeight?: number | null;
  recyclingCenterId?: string | null;
  recyclingCenterName?: string;
  processingNotes?: string;
  processingStatus: ProcessingStatus;
  processedAt?: string | null;
}

export interface StatusHistoryEntry {
  status: RequestStatus;
  note?: string;
  updatedBy?: string;
  updatedAt: string;
}

export interface CollectionRequest {
  _id: string;
  requestNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  assignedOperatorId?: string | null;
  assignedOperatorName?: string;
  assignedOperatorEmail?: string;
  assignedOperatorPhone?: string;
  items: RequestItem[];
  serviceAreaId: string;
  areaName: string;
  cityOrDistrict: string;
  pickupAddress: string;
  preferredDate: string;
  preferredTimeSlot: string;
  instructions?: string;
  scheduledDate?: string | null;
  scheduledTimeSlot?: string;
  collectedAt?: string | null;
  collectionProofImage?: string;
  collectionNotes?: string;
  totalEstimatedWeight: number;
  totalActualWeight: number;
  estimatedFee: number;
  finalFee: number;
  status: RequestStatus;
  paymentStatus: PaymentStatus;
  rejectionReason?: string;
  cancellationReason?: string;
  statusHistory: StatusHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  _id: string;
  requestId: string | Partial<CollectionRequest>;
  requestNumber: string;
  customerId: string;
  customerEmail?: string;
  stripeSessionId?: string;
  transactionId?: string;
  amount: number;
  currency: string;
  method: string;
  status: PaymentStatus;
  paidAt?: string | null;
  createdAt: string;
}

export interface NotificationItem {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  requestId?: string | null;
  requestNumber?: string;
  isRead: boolean;
  createdAt: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface OperatorUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  image?: string;
  role: "operator";
  isActive: boolean;
  createdAt?: string;
  stats?: {
    assignedCount: number;
    completedCount: number;
    totalCollectedWeight: number;
  };
}
