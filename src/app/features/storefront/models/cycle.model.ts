export type CycleCategory =
  | 'Kids'
  | 'Adult'
  | 'Mountain'
  | 'Road'
  | 'Remote Control'
  | 'Gravel';

export type CycleBadge = 'Bestseller' | 'New Arrival' | 'Top Rated' | 'Sale';

export type CycleSortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'rating'
  | 'newest';

export interface CycleColorOption {
  readonly name: string;
  readonly hex: string;
}

export interface CycleSpecs {
  readonly frameMaterial: string;
  readonly gears: string;
  readonly brakes: string;
  readonly suspension: string;
  readonly wheelSize: string;
  readonly weightKg: number;
  readonly warranty: string;
}

export interface Cycle {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly brand: string;
  readonly category: CycleCategory;
  readonly priceInr: number;
  readonly mrpInr: number;
  readonly rating: number;
  readonly reviewCount: number;
  readonly stock: number;
  readonly imageUrl: string;
  readonly shortDescription: string;
  readonly description: string;
  readonly badge?: CycleBadge;
  readonly featured: boolean;
  readonly frameSizes: readonly string[];
  readonly colors: readonly CycleColorOption[];
  readonly specs: CycleSpecs;
  readonly createdAt: string;
}

export interface CycleQueryParams {
  readonly search?: string;
  readonly category?: CycleCategory | 'All';
  readonly brand?: string | 'All';
  readonly wheelSize?: string | 'All';
  readonly frameSize?: string | 'All';
  readonly maxPrice?: number | null;
  readonly inStockOnly?: boolean;
  readonly sort?: CycleSortOption;
}

export interface CyclePayload {
  readonly name: string;
  readonly brand: string;
  readonly category: CycleCategory;
  readonly priceInr: number;
  readonly mrpInr: number;
  readonly stock: number;
  readonly imageUrl: string;
  readonly shortDescription: string;
  readonly description: string;
  readonly badge?: CycleBadge;
  readonly featured: boolean;
  readonly frameSizes: readonly string[];
  readonly colors: readonly CycleColorOption[];
  readonly specs: CycleSpecs;
}

export interface CartItem {
  readonly key: string;
  readonly cycleId: string;
  readonly slug: string;
  readonly name: string;
  readonly brand: string;
  readonly category: CycleCategory;
  readonly imageUrl: string;
  readonly unitPriceInr: number;
  readonly mrpInr: number;
  readonly frameSize: string;
  readonly colorName: string;
  readonly colorHex: string;
  readonly quantity: number;
  readonly maxStock: number;
}

export type DeliveryMode = 'Showroom Pickup' | 'Home Delivery';
export type PaymentPreference =
  | 'Pay at Showroom'
  | 'UPI / Card on Delivery'
  | 'Easy EMI Inquiry';

export interface OrderItemInput {
  readonly cycleId: string;
  readonly name: string;
  readonly frameSize: string;
  readonly colorName: string;
  readonly quantity: number;
  readonly unitPriceInr: number;
}

export interface CreateOrderPayload {
  readonly customerName: string;
  readonly phone: string;
  readonly email: string;
  readonly deliveryMode: DeliveryMode;
  readonly address: string;
  readonly paymentPreference: PaymentPreference;
  readonly notes: string;
  readonly items: readonly OrderItemInput[];
}

export interface OrderRecord extends CreateOrderPayload {
  readonly id: string;
  readonly orderRef: string;
  readonly subtotalInr: number;
  readonly deliveryFeeInr: number;
  readonly totalInr: number;
  readonly status: 'Confirmed Inquiry' | 'Preparing' | 'Ready for Pickup';
  readonly createdAt: string;
}

export const CYCLE_CATEGORIES: readonly CycleCategory[] = [
  'Kids',
  'Adult',
  'Mountain',
  'Road',
  'Remote Control',
  'Gravel',
];

export const CYCLE_BRANDS: readonly string[] = [
  'Hercules',
  'Hero',
  'BSA',
  'Montra',
  'Firefox',
  'Leader',
  'Avon',
  'Geekay',
  'Kross',
  'Babyhug',
  'Everready',
  'Youma',
  'Urban Star',
  'FirstCry',
  'Kiara',
  'Hi-Fast',
  'Vesco',
  'Lifelong',
  'Coolki',
  'OMO',
  'Trek',
  'Giant',
  'Scott',
  'Ninety One',
  'Roadeo',
];

export const WHEEL_SIZES: readonly string[] = [
  '12"',
  '14"',
  '16"',
  '20"',
  '24"',
  '26"',
  '27.5"',
  '29"',
  '700c',
];

export const FRAME_SIZES: readonly string[] = ['Kids S', 'Kids M', 'S', 'M', 'L', 'XL'];

export const CATEGORY_IMAGE_MAP: Record<CycleCategory, string> = {
  Kids: '/images/bike-kids.jpg',
  Adult: '/images/kids-ladybird-diva.jpg',
  Mountain: '/images/bike-mtb.jpg',
  Road: '/images/bike-road.jpg',
  'Remote Control': '/images/rc-jeep-red-gclass.jpg',
  Gravel: '/images/bike-gravel.jpg',
};
