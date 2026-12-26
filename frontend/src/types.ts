export type Role = 'SHIPPER' | 'FORWARDER' | 'ADMIN';
export type UserStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED';
export type RequestStatus = 'OPEN' | 'QUOTED' | 'BOOKED' | 'CANCELLED';
export type QuoteStatus = 'OPEN' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED';

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
  name: string;
  companyName?: string | null;
  status?: UserStatus;
}

export interface AdminUser {
  id: string;
  email: string;
  role: Role;
  name: string;
  companyName?: string | null;
  status: UserStatus;
  createdAt: string;
}

export interface UserSummary {
  id: string;
  name: string;
  companyName?: string | null;
}

export interface CargoDetails {
  type: string;
  weight: number | string;
  volume: number | string;
}

export interface Quote {
  id: string;
  requestId: string;
  forwarderId: string;
  price: number | string;
  currency: string;
  transitTime?: string | null;
  validUntil: string;
  status: QuoteStatus;
  createdAt: string;
  forwarder?: UserSummary;
  shipmentId?: string;
}

export interface Shipment {
  id: string;
  requestId: string;
  quoteId: string;
  shipperId: string;
  forwarderId: string;
  currentStatus: string;
  createdAt: string;
  forwarder?: UserSummary;
}

export interface ShipmentRequestSummary {
  id: string;
  shipperId: string;
  origin: string;
  destination: string;
  cargoDetails: CargoDetails;
  preferredDate: string;
  status: RequestStatus;
  createdAt: string;
  shipper?: UserSummary;
  _count?: { quotes: number };
}

export interface ShipmentRequestDetails
  extends Omit<ShipmentRequestSummary, '_count'> {
  quotes: Quote[];
  shipment?: Shipment | null;
}

export interface TrackingEvent {
  id: string;
  shipmentId: string;
  status: string;
  location?: string | null;
  notes?: string | null;
  timestamp: string;
  createdAt: string;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}

export interface CreateShipmentPayload {
  origin: string;
  destination: string;
  preferredDate: string;
  cargoDetails: CargoDetails;
}

export interface CreateQuotePayload {
  price: number;
  currency: string;
  transitTime?: string;
  validUntil: string;
}

export interface CreateTrackingPayload {
  status: string;
  location?: string;
  notes?: string;
}
