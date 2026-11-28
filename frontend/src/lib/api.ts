import { getWebApp } from './telegram';
import type {
  AdminProduct,
  Category,
  CreateOrderPayload,
  Order,
  Product,
  ProductInput,
  Profile,
  ShopConfig,
  Story,
  StoryInput,
} from './types';

// Bo'sh bo'lsa — shu domen (/api/... next.config.mjs orqali backendga proksilanadi)
const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '');
const DEV_AUTH = process.env.NEXT_PUBLIC_DEV_AUTH === 'true';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

// Backend har bir himoyalangan so'rovda Telegram initData imzosini tekshiradi
function authHeader(): string | null {
  const initData = getWebApp()?.initData;
  if (initData) return `tma ${initData}`;
  if (DEV_AUTH) return 'tma dev';
  return null;
}

/** Buyurtma berish / profil uchun foydalanuvchi aniqlanganmi */
export const canAuthenticate = () => authHeader() !== null;

type RequestOptions = { method?: 'GET' | 'POST' | 'PUT' | 'DELETE'; body?: unknown; auth?: boolean };

async function request<T>(path: string, { method = 'GET', body, auth }: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const value = authHeader();
    if (!value) throw new ApiError(401, 'Buyurtma berish uchun ilovani Telegram ichida oching');
    headers.Authorization = value;
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Internet aloqasini tekshirib, qayta urinib ko'ring");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(response.status, data?.error || "Xatolik yuz berdi, qayta urinib ko'ring");
  }
  return data as T;
}

export const api = {
  getConfig: () => request<ShopConfig>('/api/config'),
  getMenu: () => request<{ categories: Category[]; products: Product[] }>('/api/products'),
  getStories: () => request<{ stories: Story[] }>('/api/stories'),
  getMe: () => request<{ user: Profile; isAdmin: boolean }>('/api/me', { auth: true }),
  updateMe: (patch: { phone?: string; address?: string }) =>
    request<{ user: Profile }>('/api/me', { method: 'PUT', body: patch, auth: true }),
  getOrders: () => request<{ orders: Order[] }>('/api/orders', { auth: true }),
  createOrder: (payload: CreateOrderPayload) =>
    request<{ order: Order; invoiceLink?: string }>('/api/order', { method: 'POST', body: payload, auth: true }),

  // Admin panel (backend ADMIN_ID ni tekshiradi)
  admin: {
    getProducts: () => request<{ categories: Category[]; products: AdminProduct[] }>('/api/admin/products', { auth: true }),
    createProduct: (input: ProductInput) =>
      request<{ product: AdminProduct }>('/api/admin/products', { method: 'POST', body: input, auth: true }),
    updateProduct: (id: number, input: Partial<ProductInput>) =>
      request<{ product: AdminProduct }>(`/api/admin/products/${id}`, { method: 'PUT', body: input, auth: true }),
    uploadImage: (image: { full: string; sm: string }) =>
      request<{ id: number; url: string }>('/api/admin/images', { method: 'POST', body: image, auth: true }),
    getStories: () => request<{ stories: Story[] }>('/api/admin/stories', { auth: true }),
    createStory: (input: StoryInput) =>
      request<{ story: Story }>('/api/admin/stories', { method: 'POST', body: input, auth: true }),
    deleteStory: (id: number) => request<{ ok: true }>(`/api/admin/stories/${id}`, { method: 'DELETE', auth: true }),
  },
};
