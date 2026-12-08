export enum ArtworkCategory {
  ALL = 'Все работы',
  LANDSCAPES = 'Пейзажи',
  ABSTRACT = 'Абстракция',
  BOTANICAL = 'Флористика',
  WILDLIFE = 'Анималистика',
}

export enum ArtworkSizeBucket {
  ALL = 'Любой размер',
  SMALL = 'Камерный (до 50 см)',
  MEDIUM = 'Средний (50–65 см)',
  LARGE = 'Крупный (от 65 см)',
}

export enum ArtworkColorFamily {
  ALL = 'Все оттенки',
  NEUTRAL = 'Экрю и камень',
  FOREST = 'Хвоя и шалфей',
  SLATE = 'Графит и синий',
  OCHRE = 'Охра и тёплое дерево',
}

export enum SortOption {
  CURATED = 'curated',
  PRICE_ASC = 'price_asc',
  PRICE_DESC = 'price_desc',
  POPULAR = 'popular',
}

export interface Artwork {
  id: number;
  slug: string;
  title: string;
  artist: string;
  category: Exclude<ArtworkCategory, ArtworkCategory.ALL>;
  price: number;
  widthCm: number;
  heightCm: number;
  dimensions: string;
  sizeBucket: Exclude<ArtworkSizeBucket, ArtworkSizeBucket.ALL>;
  colorFamily: Exclude<ArtworkColorFamily, ArtworkColorFamily.ALL>;
  paletteHex: string[];
  technique: string;
  techniqueShort: string;
  materials: string;
  frame: string;
  year: number;
  edition: string;
  curatedPick: boolean;
  shortDescription: string;
  fullDescription: string;
  careNote: string;
  imageUrl: string;
  baseLikes: number;
  inStock: boolean;
  craftHours: number;
}

export interface CartItem {
  artwork: Artwork;
  quantity: number;
}

export interface PriceBounds {
  min: number;
  max: number;
}

export interface CheckoutFormData {
  fullName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  comment: string;
}

export interface OrderConfirmation {
  orderNumber: string;
  createdAt: string;
  customerName: string;
  city: string;
  totalAmount: number;
  itemsCount: number;
}

export interface AuthUser {
  id: string;
  email: string;
  email_verified?: boolean;
  phone?: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type?: string;
}

export interface OrderRecord {
  id: number;
  order_number: string;
  customer_name: string;
  city: string;
  subtotal: number;
  shipping_cost: number;
  total_amount: number;
  status: string;
  created_at: string;
}
