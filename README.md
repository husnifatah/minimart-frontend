# MiniMart - Simple E-commerce Frontend

MiniMart adalah aplikasi e-commerce modern yang dibangun dengan React, TypeScript, dan Tailwind CSS. Aplikasi ini dirancang untuk memberikan pengalaman berbelanja yang mulus dengan fitur-fitur lengkap untuk pengguna dan admin.

## 🚀 Value Proposition

**MiniMart** menyediakan solusi e-commerce yang sederhana namun powerful dengan:

- **User Experience Terbaik**: Interface yang clean, modern, dan responsive
- **Teknologi Modern**: Stack terbaru dengan TypeScript untuk type safety
- **Performance Optimal**: Fast loading dengan proper state management
- **Scalable Architecture**: Modular code structure yang mudah di-maintain

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand (global state) + TanStack Query (server state)
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Icons**: Lucide React

## ✨ Fitur Utama

### Untuk Pengguna
- **🏠 Home**: Browse produk dengan grid layout yang responsive
- **🔍 Product Detail**: Informasi lengkap produk dengan gambar dan deskripsi
- **🛒 Shopping Cart**: Kelola item dengan quantity control
- **💳 Checkout**: Proses pembayaran terintegrasi dengan Midtrans
- **📦 Order History**: Tracking pesanan dengan status real-time
- **🔐 Authentication**: Login/Register yang secure

### Untuk Admin
- **📊 Dashboard**: Overview analytics dan statistik
- **➕ Product Management**: CRUD operations untuk produk
- **👥 Role-based Access**: Akses terbatas untuk admin

### Fitur Teknis
- **📱 Responsive Design**: Optimal di semua device
- **⚡ Loading States**: Skeleton loading untuk UX yang smooth
- **🚨 Error Handling**: Proper error states dengan fallback
- **💾 Persistent State**: Cart dan user session tersimpan
- **🔄 Mock Fallback**: Demo mode ketika API tidak tersedia

## 🏗️ Arsitektur

```
src/
├── components/          # Reusable UI components
├── pages/              # Route components
├── lib/                # Utilities, API, store
├── styles/             # Global styles
└── main.tsx           # App entry point
```

### State Management
- **Zustand**: Global state (user auth, shopping cart)
- **TanStack Query**: Server state dengan caching dan background sync
- **Local Storage**: Persistence untuk cart dan auth

### API Integration
- **Axios**: HTTP client dengan interceptors
- **Mock Fallback**: Seamless fallback untuk demo
- **Error Boundaries**: Graceful error handling

## 🚦 Flow Demo

1. **Landing Page** → Browse produk di homepage
2. **Add to Cart** → Pilih produk dan tambah ke keranjang
3. **Cart Review** → Review item dan adjust quantity
4. **Authentication** → Login/register untuk checkout
5. **Checkout** → Proses pembayaran dengan Midtrans
6. **Order Tracking** → Lihat status pesanan

## 🔧 Setup & Installation

### Prerequisites
- Node.js 18+
- npm/bun/yarn

### Installation
```bash
# Clone repository
git clone <repository-url>
cd minimart-frontend

# Install dependencies
bun install

# Setup environment
cp .env.example .env

# Start development server
bun run dev
```

### Environment Configuration

```env
VITE_API_URL=http://localhost:3001
VITE_USE_MOCK=0
```

**Environment Options:**
- `VITE_API_URL`: Backend API endpoint
- `VITE_USE_MOCK=1`: Force mock mode untuk demo

## 🎯 Demo Accounts

**User Account:**
- Email: `user@minimart.com`
- Password: `password123`

**Admin Account:**
- Email: `admin@minimart.com`
- Password: `admin123`

## 🔐 Keamanan

### Frontend Security Measures
- **Input Validation**: Client-side validation untuk semua forms
- **XSS Protection**: Proper data sanitization
- **CSRF Prevention**: Token-based authentication
- **Secure Headers**: Authorization header handling

### Authentication Flow
1. User login → Receive JWT token
2. Token stored in Zustand (memory) + localStorage
3. Axios interceptor auto-attach token
4. 401 response → Auto redirect to login

## 📝 API Contract

### Authentication
```typescript
POST /api/auth/login
POST /api/auth/register
// Response: { data: { token: string, user: User } }
```

### Products
```typescript
GET /api/products
GET /api/products/:id
POST /api/products (admin only)
// Response: { data: Product[] | Product }
```

### Orders
```typescript
GET /api/orders (authenticated)
POST /api/checkout/session (authenticated)
// Response: { data: Order[] | { orderId, snapToken } }
```

## 🎨 Design System

### Color Palette
- **Primary**: Blue (#3B82F6)
- **Secondary**: Gray tones
- **Success**: Green (#10B981)
- **Warning**: Yellow (#F59E0B)
- **Error**: Red (#EF4444)

### Typography
- **Font**: Inter (system fonts fallback)
- **Scale**: Tailwind typography scale
- **Line Height**: 150% body, 120% headings

### Spacing
- **System**: 8px base grid
- **Components**: Consistent padding/margin
- **Layout**: Responsive breakpoints

## 📱 Responsive Design

### Breakpoints
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

### Mobile-First Approach
- Grid adapts: 1 → 2 → 3 → 4 columns
- Navigation collapses to hamburger
- Touch-friendly tap targets
- Optimized images and loading

## 🧪 Testing & Quality

### Development Tools
- **TypeScript**: Static type checking
- **ESLint**: Code linting
- **Prettier**: Code formatting (if configured)

### Performance
- **Vite**: Fast HMR and building
- **Code Splitting**: Lazy loading
- **Image Optimization**: Responsive images
- **Caching**: TanStack Query cache strategy

## 🚀 Production Deployment

### Build Process
```bash
# Build for production
bun run build

# Preview build
bun run preview
```

### Deployment Checklist
- [ ] Environment variables configured
- [ ] API endpoints updated
- [ ] Midtrans keys configured
- [ ] Error monitoring setup
- [ ] Analytics tracking

## 📈 Future Enhancements

### Phase 2 Features
- **Product Search & Filter**
- **Wishlist Functionality**
- **Product Reviews & Ratings**
- **Advanced Admin Analytics**
- **Multi-language Support**
- **PWA Features**

### Technical Improvements
- **Unit & Integration Tests**
- **E2E Testing with Playwright**
- **Performance Monitoring**
- **Advanced Caching Strategy**
- **Micro-frontend Architecture**

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**MiniMart** - Simple, Modern, Powerful E-commerce Solution 🛍️