export type UserRole = 'Customer' | 'Dealer' | 'Admin';
export type DealerStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | null;

export type ProductCategory =
  | 'Purifiers'
  | 'Dispensers'
  | 'Pumps'
  | 'Filters'
  | 'Spares';

export type OrderType = 'RETAIL' | 'BULK_DEALER';
export type PaymentMethod = 'RAZORPAY_TEST';
export type PaymentStatus = 'PAID' | 'FAILED';
export type OrderStatus =
  | 'PLACED'
  | 'CONFIRMED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export type ServiceType =
  | 'Installation'
  | 'Filter Change'
  | 'RO Repair'
  | 'AMC Renewal';

export type ServiceStatus =
  | 'OPEN'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COMPLETED';

export interface GeoAddress {
  lat: number;
  lng: number;
  fullAddress: string;
  landmark?: string;
  city?: string;
  pincode?: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  dealerStatus: DealerStatus;
  businessName?: string;
  gstNumber?: string;
  fcmToken?: string;
  referralCode: string;
  referredBy?: string;
  rewardPoints: number;
  savedAddress?: GeoAddress;
  createdAt: string | number | unknown;
}

export interface ProductSpecs {
  capacity: string;
  stages: string;
  technology: string;
  warranty: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: ProductCategory;
  retailPrice: number;
  wholesalePrice: number;
  minBulkQty: number;
  mrp: number;
  stock: number;
  imageUrl: string;
  gallery: string[];
  specs: ProductSpecs;
  description: string;
  rating: number;
  isActive: boolean;
}

export interface OrderItem {
  productId: string;
  name: string;
  qty: number;
  unitPrice: number;
  imageUrl: string;
}

export interface Order {
  orderId: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  orderType: OrderType;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  totalAmount: number;
  deliveryAddress: GeoAddress;
  paymentMethod: PaymentMethod;
  paymentId: string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  referralCodeApplied?: string;
  createdAt: string | number | unknown;
}

export interface ServiceBooking {
  ticketId: string;
  userId: string;
  userName: string;
  userPhone: string;
  serviceType: ServiceType;
  productModel: string;
  preferredDate: string;
  timeSlot: string;
  address: GeoAddress;
  notes?: string;
  status: ServiceStatus;
  technicianName?: string;
  createdAt: string | number | unknown;
}

export interface ReferralRecord {
  id?: string;
  referrerUid: string;
  refereeUid: string;
  referralCode: string;
  rewardAmount: number;
  status: 'CREDITED';
  createdAt: string | number | unknown;
}

export interface NotifyPayload {
  event:
    | 'ORDER_PLACED'
    | 'ORDER_STATUS_UPDATED'
    | 'DEALER_APPROVED'
    | 'DEALER_REJECTED'
    | 'SERVICE_UPDATED';
  orderId?: string;
  ticketId?: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  fcmToken?: string;
  title: string;
  body: string;
  totalAmount?: number;
  orderStatus?: OrderStatus;
  dealerStatus?: DealerStatus;
}
