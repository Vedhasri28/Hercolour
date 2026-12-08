export type ScreenId =
  | 'splash'
  | 'onboarding'
  | 'login'
  | 'home'
  | 'smart-finder'
  | 'filters'
  | 'explore'
  | 'ar-preview'
  | 'calculator'
  | 'compare'
  | 'wishlist'
  | 'product-detail'
  | 'cart'
  | 'checkout'
  | 'order-success'
  | 'order-tracking'
  | 'profile';

export type FinishType = 'Matte' | 'Satin' | 'Gloss' | 'Textured';
export type PaintUsageType = 'Interior' | 'Exterior';
export type RoomType = 'Living Room' | 'Bedroom' | 'Kitchen' | 'Office';
export type StyleType = 'Modern' | 'Minimal' | 'Classic' | 'Bold';
export type ColourFamily =
  | 'Reds & Corals'
  | 'Warm Earth'
  | 'Yellows & Gold'
  | 'Greens & Sage'
  | 'Blues & Teal'
  | 'Purples & Mauve'
  | 'Neutrals'
  | 'Whites & Cream';

export type PackSize = '1 Litre' | '4 Litre' | '10 Litre' | '20 Litre';

export interface PaintShade {
  id: string;
  code: string;
  name: string;
  hex: string;
  family: ColourFamily;
  rooms: RoomType[];
  styles: StyleType[];
  mood: string;
  trending?: boolean;
  newArrival?: boolean;
}

export interface PaintProduct {
  id: string;
  name: string;
  brand: 'Asian Paints' | 'Berger Paints' | 'Nerolac' | 'Dulux';
  finish: FinishType;
  type: PaintUsageType;
  basePrice: number; // Displayed default price matching wireframe
  defaultSize: PackSize;
  sizePrices: Record<PackSize, number>;
  rating: number;
  reviewsCount: number;
  coverageSqFtPerLitre: number;
  dryingTime: string;
  washability: 'High' | 'Ultra High' | 'Medium';
  warrantyYears: number;
  description: string;
  highlights: string[];
  defaultShadeId: string;
  availableFamilies: ColourFamily[];
  badge?: string;
}

export interface CartItem {
  id: string;
  productId: string;
  shadeId: string;
  size: PackSize;
  quantity: number;
  unitPrice: number;
}

export interface SavedPreview {
  id: string;
  room: RoomType;
  shadeId: string;
  finish: FinishType;
  lighting: 'Daylight' | 'Warm Sunset' | 'Evening Lamp';
  savedAt: string;
}

export interface SavedCalculation {
  id: string;
  roomType: string;
  wallArea: number;
  litresRequired: number;
  coats: number;
  suggestedPack: string;
  savedAt: string;
}

export interface FilterState {
  search: string;
  brand: string; // 'All' or brand name
  colourFamily: ColourFamily | 'All';
  finish: FinishType | 'All';
  maxPrice: number;
  type: PaintUsageType | 'All';
}

export interface UserAddress {
  id: string;
  label: string;
  recipient: string;
  line1: string;
  cityPin: string;
  phone: string;
}

export interface OrderRecord {
  id: string;
  placedDate: string;
  estimatedDelivery: string;
  statusStep: number; // 0 to 4
  paymentMethod: string;
  totalAmount: number;
  deliveryPartner: string;
  itemsSummary: string;
  address: UserAddress;
}

export interface StoreLocation {
  id: string;
  name: string;
  area: string;
  distanceKm: number;
  rating: number;
  openUntil: string;
  phone: string;
  services: string[];
}
