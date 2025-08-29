import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { setAuth } from './api'

// Samakan dengan backend
export type Role = 'USER' | 'ADMIN'

export interface User {
  id: string | number
  email: string
  role: Role
  token: string
}

export interface CartItem {
  id: string | number
  name: string
  price: number
  qty: number
  image?: string
}

interface Store {
  user: User | null
  setUser: (user: User | null) => void

  cart: CartItem[]
  addToCart: (item: Omit<CartItem, 'qty'> & { qty?: number }) => void
  removeFromCart: (id: string | number) => void
  updateCartItemQty: (id: string | number, qty: number) => void
  clearCart: () => void

  cartTotal: () => number
  cartItemCount: () => number
}

export const useApp = create<Store>()(
  persist(
    (set, get) => ({
      user: null,
      setUser: (user) => {
        // Jika user berubah (login/logout), reset keranjang.
        // Ini mencegah keranjang user A terbawa ke user B.
        const currentUser = get().user
        if (currentUser?.id !== user?.id) {
          set({ cart: [] })
        }
        set({ user })
        setAuth(user?.token || null)
      },

      cart: [],
      addToCart: (newItem) => {
        const qty = newItem.qty ?? 1
        const current = get().cart
        const i = current.findIndex((it) => it.id === newItem.id)
        if (i >= 0) {
          const copy = [...current]
          copy[i] = { ...copy[i], qty: copy[i].qty + qty }
          set({ cart: copy })
        } else {
          set({ cart: [...current, { ...newItem, qty }] })
        }
      },
      removeFromCart: (id) => set({ cart: get().cart.filter((it) => it.id !== id) }),
      updateCartItemQty: (id, qty) => {
        if (qty <= 0) return set({ cart: get().cart.filter((it) => it.id !== id) })
        set({ cart: get().cart.map((it) => (it.id === id ? { ...it, qty } : it)) })
      },
      clearCart: () => set({ cart: [] }),

      cartTotal: () => get().cart.reduce((t, it) => t + it.price * it.qty, 0),
      cartItemCount: () => get().cart.reduce((c, it) => c + it.qty, 0),
    }),
    {
      name: 'minimart-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ user: s.user, cart: s.cart }),
      // Penting: set token SETELAH rehydrate, supaya request awal tidak 401
      onRehydrateStorage: () => (state) => {
        const token = state?.user?.token
        if (token) setAuth(token)
      },
    }
  )
)

// (Tidak perlu init manual di bawah; sudah ditangani onRehydrateStorage)