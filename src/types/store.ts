export type SizeKey = 'S' | 'M';

export const SIZES: SizeKey[] = ['S', 'M'];

export type ImageCropPreset = 'center' | 'mint' | 'top';

export interface ProductGalleryItem {
  url: string;
  label: string;
  crop?: ImageCropPreset;
}

export interface SizeMeasurementRow {
  size: SizeKey;
  chest: string;
  shoulder: string;
  length: string;
  upperArm: string;
  sleeveLength: string;
  cuffOpening: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  nameEn: string;
  category: string;
  colorLabel: string;
  price: number;
  compareAtPrice?: number;
  description: string;
  fabricNote: string;
  careNote: string;
  tag?: string;
  imageUrl: string;
  imageCrop?: ImageCropPreset;
  gallery?: ProductGalleryItem[];
  sizeChart?: SizeMeasurementRow[];
  stock: Record<SizeKey, number>;
  active: boolean;
  createdAt: string;
}

export type MemberRole = 'member' | 'admin';
export type MemberTier = 'Classic' | 'Silver' | 'Gold';

export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: MemberRole;
  tier: MemberTier;
  address: string;
  postalCode: string;
  createdAt: string;
}

export type PromoDiscountType = 'percent' | 'fixed';

export interface Promotion {
  id: string;
  code: string;
  description: string;
  discountType: PromoDiscountType;
  value: number;
  minSpend: number;
  active: boolean;
  validUntil?: string;
}

export interface CartItem {
  productId: string;
  size: SizeKey;
  quantity: number;
}

export type PaymentMethod = 'promptpay' | 'card' | 'bank_transfer' | 'cod';

export interface PaymentDetails {
  method: PaymentMethod;
  reference?: string;
  cardLast4?: string;
  cardholderName?: string;
  bankName?: string;
  slipDataUrl?: string;
  slipFileName?: string;
  recipientName?: string;
  recipientPhone?: string;
  shippingAddress?: string;
  postalCode?: string;
  note?: string;
}

export type OrderStatus = 'pending' | 'preparing' | 'shipped' | 'completed' | 'cancelled';

export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  colorLabel: string;
  size: SizeKey;
  quantity: number;
  unitPrice: number;
  imageUrl: string;
  imageCrop?: ImageCropPreset;
}

export interface Order {
  id: string;
  orderNumber: string;
  channel: 'online' | 'pos';
  memberId?: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  items: OrderItem[];
  subtotal: number;
  promoCode?: string;
  discount: number;
  shippingFee: number;
  total: number;
  payment: PaymentDetails;
  status: OrderStatus;
  createdAt: string;
}

export type ToastTone = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}

export type AppView = 'storefront' | 'admin';
export type AdminTab = 'pos' | 'orders' | 'products' | 'promotions' | 'members';
