export type Variant = {
  id: string;
  name: string;
  price: number;
  oldPrice: number | null;
  isDefault: boolean;
};

export type Product = {
  id: number;
  name: string;
  description: string;
  category: string;
  imageUrl: string | null;
  price: number;
  oldPrice: number | null;
  variants: Variant[];
  ingredients: string[];
  /** "Qanday tayyorlanadi" matni */
  preparation: string;
  isRecommended: boolean;
};

/** Admin panel: yashirin taomlar ham keladi */
export type AdminProduct = Product & {
  slug: string;
  isActive: boolean;
  /** Savatchadagi qo'shimcha taklif (Kartoshka fri) */
  isBump: boolean;
};

export type StorySlide = {
  title: string;
  text: string;
  /** Rasm yoki video (masalan, mijoz video-sharhi) */
  media?: { type: 'image' | 'video'; src: string };
};

export type Story = {
  id: number;
  title: string;
  imageUrl: string;
  /** Keng logotip/ikonka bo'lsa 'contain' */
  coverFit: 'cover' | 'contain';
  color: string;
  slides: StorySlide[];
  isActive: boolean;
};

/** Admin formasidan yuboriladigan taom */
export type ProductInput = {
  name: string;
  category: string;
  price: number | null;
  variants: { id?: string; name: string; price: number; isDefault?: boolean }[];
  description: string;
  ingredients: string[];
  preparation: string;
  imageUrl: string | null;
  isRecommended: boolean;
  isActive: boolean;
};

export type StoryInput = {
  title: string;
  text: string;
  imageUrl: string;
  color: string;
};

export type Category = {
  slug: string;
  name: string;
  emoji: string | null;
};

export type PaymentMethodId = 'cash' | 'card_on_delivery' | 'online';

export type PaymentMethod = {
  id: PaymentMethodId;
  label: string;
};

export type ShopConfig = {
  shopName: string;
  currency: string;
  deliveryFee: number;
  serviceFeePercent: number;
  minOrderAmount: number;
  supportUsername: string | null;
  supportPhone: string | null;
  botUsername: string | null;
  paymentMethods: PaymentMethod[];
  orderBump: Product | null;
};

export type Profile = {
  telegramId: number;
  fullName: string;
  username: string | null;
  phone: string | null;
  address: string | null;
};

export type OrderStatus = 'awaiting_payment' | 'new' | 'accepted' | 'delivering' | 'delivered' | 'cancelled';

export type OrderItem = {
  productId: number;
  variantId: string | null;
  name: string;
  variantName: string | null;
  price: number;
  quantity: number;
  isBump?: boolean;
};

export type Order = {
  id: number;
  status: OrderStatus;
  statusLabel: string;
  paymentMethod: PaymentMethodId;
  paymentStatus: 'pending' | 'paid';
  items: OrderItem[];
  subtotal: number;
  serviceFee: number;
  deliveryFee: number;
  totalPrice: number;
  customer: { name: string; phone: string; address: string; comment: string };
  createdAt: string;
};

export type CartEntry = {
  productId: number;
  variantId: string | null;
  quantity: number;
};

export type CreateOrderPayload = {
  items: CartEntry[];
  orderBump: boolean;
  paymentMethod: PaymentMethodId;
  customer: {
    name: string;
    phone: string;
    address: string;
    comment: string;
    location: { lat: number; lng: number } | null;
  };
};
