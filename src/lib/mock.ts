import { Product, Order } from './api';

export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Smartphone Samsung Galaxy A54',
    description: 'Smartphone canggih dengan kamera 50MP, RAM 8GB, dan storage 128GB. Cocok untuk multitasking dan fotografi.',
    price: 4500000,
    image: 'https://images.pexels.com/photos/404280/pexels-photo-404280.jpeg?auto=compress&cs=tinysrgb&w=500',
  },
  {
    id: '2',
    name: 'Laptop ASUS VivoBook 14',
    description: 'Laptop ringan dengan processor Intel Core i5, RAM 8GB, SSD 512GB. Ideal untuk produktivitas sehari-hari.',
    price: 7200000,
    image: 'https://images.pexels.com/photos/18105/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=500',
  },
  {
    id: '3',
    name: 'Headphone Sony WH-1000XM4',
    description: 'Headphone premium dengan noise cancelling terbaik, kualitas suara Hi-Res, dan baterai 30 jam.',
    price: 3800000,
    image: 'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=500',
  },
  {
    id: '4',
    name: 'Smartwatch Apple Watch SE',
    description: 'Smartwatch dengan fitur health monitoring, GPS, water resistant, dan ekosistem Apple yang terintegrasi.',
    price: 3200000,
    image: 'https://images.pexels.com/photos/393047/pexels-photo-393047.jpeg?auto=compress&cs=tinysrgb&w=500',
  },
  {
    id: '5',
    name: 'Kamera Mirrorless Fujifilm X-T30',
    description: 'Kamera mirrorless dengan sensor APS-C 26MP, video 4K, dan desain retro yang elegan.',
    price: 12500000,
    image: 'https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg?auto=compress&cs=tinysrgb&w=500',
  },
  {
    id: '6',
    name: 'Tablet iPad Air 5',
    description: 'Tablet premium dengan chip M1, layar Liquid Retina 10.9", dan support untuk Apple Pencil.',
    price: 8900000,
    image: 'https://images.pexels.com/photos/1334597/pexels-photo-1334597.jpeg?auto=compress&cs=tinysrgb&w=500',
  },
];

export const mockOrders: Order[] = [
  {
    id: '1',
    status: 'PAID',
    total: 4500000,
    createdAt: '2024-01-15T10:30:00Z',
  },
  {
    id: '2',
    status: 'PENDING',
    total: 7200000,
    createdAt: '2024-01-20T14:45:00Z',
  },
  {
    id: '3',
    status: 'PAID',
    total: 3800000,
    createdAt: '2024-01-25T09:15:00Z',
  },
];

// Helper to simulate API delay
export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock API functions
export const mockAPI = {
  products: {
    getAll: async (): Promise<{ data: Product[] }> => {
      await delay(1000);
      return { data: mockProducts };
    },
    getById: async (id: string): Promise<{ data: Product }> => {
      await delay(800);
      const product = mockProducts.find(p => p.id.toString() === id);
      if (!product) throw new Error('Product not found');
      return { data: product };
    },
    create: async (product: Omit<Product, 'id'>): Promise<{ data: Product }> => {
      await delay(1000);
      const newProduct = { ...product, id: Date.now().toString() };
      mockProducts.push(newProduct);
      return { data: newProduct };
    },
  },
  orders: {
    getAll: async (): Promise<{ data: Order[] }> => {
      await delay(800);
      return { data: mockOrders };
    },
  },
};