import axios from 'axios';

console.log('🔍 VITE_API_URL:', import.meta.env.VITE_API_URL);

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
console.log('✅ API_BASE_URL dipakai:', API_BASE_URL);

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ===== Auth header helpers =====
export const setAuth = (token: string | null) => {
  if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  else delete api.defaults.headers.common['Authorization'];
};

export const initAuthFromStorage = () => {
  try {
    const raw = localStorage.getItem('minimart-store');
    const token = raw ? JSON.parse(raw)?.state?.user?.token : undefined;
    if (token) setAuth(token);
  } catch (e) {
    console.warn('initAuthFromStorage error', e);
  }
};

// ===== Interceptor: log error + redirect 401 (kecuali endpoint auth) =====
api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error('API ERROR:', {
      url: err?.config?.url,
      method: err?.config?.method,
      status: err?.response?.status,
      data: err?.response?.data,
    });
    if (err?.response?.status === 401 && !String(err?.config?.url || '').includes('/api/auth/')) {
      setAuth(null);
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ===== Types =====
export interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
}

export type Role = 'USER' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  role: Role;
  token: string;
}

export interface AuthResponse {
  data: {
    token: string;
    user: Omit<User, 'token'>;
  };
}

export interface CheckoutResponse {
  data: {
    orderId: string;
    snapToken: string;
  };
}

export interface OrderItem {
  id: string;
  qty: number;
  price: number;
  product: Product;         // ⬅️ penting: BE kirim product di dalam item
}

export type OrderStatus = 'PENDING' | 'PAID' | 'CANCELLED';

export interface Order {
  id: string;
  status: OrderStatus;
  total: number;
  createdAt?: string;
  items: OrderItem[];       // ⬅️ pastikan ada items
}

// ===== APIs =====
export const productAPI = {
  getAll: () => api.get<{ data: Product[] }>('/api/products'),
  getById: (id: string) => api.get<{ data: Product }>(`/api/products/${id}`),
  create: (product: Omit<Product, 'id'>) => api.post<{ data: Product }>('/api/products', product),
  update: (id: string, patch: Partial<Omit<Product, 'id'>>) =>
    api.put<{ data: Product }>(`/api/products/${id}`, patch),
  remove: (id: string) => api.delete<{ ok: boolean }>(`/api/products/${id}`),
}


export const authAPI = {
  login: (credentials: { email: string; password: string }) =>
    api.post<AuthResponse>('/api/auth/login', credentials),
  register: (credentials: { email: string; password: string }) =>
    api.post<AuthResponse>('/api/auth/register', credentials),
};

export const orderAPI = {
  getAll: () => api.get<{ data: Order[] }>('/api/orders'),
  checkout: (items: { id: string; name: string; price: number; qty: number }[]) =>
    api.post<CheckoutResponse>('/api/checkout/session', { items }),
};

