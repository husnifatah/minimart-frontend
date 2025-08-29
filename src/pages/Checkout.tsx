import React, { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { CreditCard, AlertTriangle } from 'lucide-react'
import { useApp } from '../lib/store'
import { orderAPI, api } from '../lib/api'

declare global {
  interface Window {
    snap?: {
      pay: (
        token: string,
        opts: {
          onSuccess?: (res: any) => void
          onPending?: (res: any) => void
          onError?: (res: any) => void
          onClose?: () => void
        }
      ) => void
    }
  }
}

// Muat Snap JS sandbox secara dinamis
async function ensureSnapLoaded(): Promise<void> {
  if (window.snap) return
  const key = import.meta.env.VITE_MIDTRANS_CLIENT_KEY as string
  if (!key) throw new Error('VITE_MIDTRANS_CLIENT_KEY belum di-set di .env frontend')

  await new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[src*="snap/snap.js"]')
    if (existing && window.snap) return resolve()

    const s = document.createElement('script')
    s.src = 'https://app.sandbox.midtrans.com/snap/snap.js'
    s.setAttribute('data-client-key', key)
    s.onload = () => resolve()
    s.onerror = () => reject(new Error('Gagal memuat Snap JS'))
    document.body.appendChild(s)
  })
}

const formatRupiah = (v: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(v)

const Checkout: React.FC = () => {
  const navigate = useNavigate()
  const { cart, cartTotal, clearCart, user } = useApp()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Redirect jika cart kosong
  useEffect(() => {
    if (cart.length === 0) navigate('/cart')
  }, [cart.length, navigate])

  // Redirect jika belum login
  useEffect(() => {
    if (!user) navigate('/login')
  }, [user, navigate])

  const handlePayment = async () => {
    setLoading(true)
    setError(null)

    try {
      await ensureSnapLoaded()

      const items = cart.map((it) => ({
        id: String(it.id),
        name: it.name,
        price: it.price,
        qty: it.qty,
      }))

      // Ambil orderId & snapToken dari backend
      const resp = await orderAPI.checkout(items)
      const { orderId, snapToken } = resp.data.data
      if (!snapToken) throw new Error('Gagal mendapatkan token pembayaran dari server.')

      window.snap!.pay(snapToken, {
        onSuccess: async () => {
          // Sinkron status ke Midtrans → update DB, tanpa nunggu webhook
          try { await api.post(`/api/orders/${orderId}/sync`) } catch {}
          clearCart()
          setLoading(false)
          navigate('/orders')
        },
        onPending: async () => {
          try { await api.post(`/api/orders/${orderId}/sync`) } catch {}
          setLoading(false)
          navigate('/orders')
        },
        onError: (e: any) => {
          console.error('Snap error', e)
          setError('Pembayaran gagal. Silakan coba lagi.')
          setLoading(false)
        },
        onClose: () => {
          setLoading(false)
        },
      })
    } catch (e: any) {
      console.error('Checkout failed:', e)
      setError(e?.message || 'Terjadi kesalahan saat checkout.')
      setLoading(false)
    }
  }

  if (cart.length === 0) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Ringkasan Pesanan */}
          <div className="lg:col-span-2">
            <div className="card p-6 mb-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Ringkasan Pesanan</h2>

              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={String(item.id)} className="flex justify-between items-start">
                    <div className="flex gap-4">
                      <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-100">
                            <span className="text-xs text-gray-400">No Image</span>
                          </div>
                        )}
                      </div>
                      <div>
                        <h3 className="text-sm font-medium text-gray-900">{item.name}</h3>
                        <p className="text-sm text-gray-600">
                          {formatRupiah(item.price)} × {item.qty}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-medium text-gray-900">
                      {formatRupiah(item.price * item.qty)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Metode Pembayaran */}
            <div className="card p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Metode Pembayaran</h2>

              <div className="border border-primary-200 rounded-lg p-4 bg-primary-50">
                <div className="flex items-center space-x-3">
                  <CreditCard className="w-5 h-5 text-primary-600" />
                  <div>
                    <p className="text-sm font-medium text-primary-900">Midtrans Payment Gateway</p>
                    <p className="text-xs text-primary-700">Kartu Kredit, Bank Transfer, E-Wallet</p>
                  </div>
                </div>
              </div>

              {error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* Notice Sandbox */}
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-yellow-800">
                    <p className="font-medium mb-1">Sandbox</p>
                    <p>Transaksi ini menggunakan Midtrans Sandbox untuk keperluan demo.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Ringkasan Pembayaran */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Total Pembayaran</h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="text-gray-900">{formatRupiah(cartTotal())}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Ongkir</span>
                  <span className="text-green-600">Gratis</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="text-base font-medium text-gray-900">Total</span>
                    <span className="text-lg font-bold text-primary-600">
                      {formatRupiah(cartTotal())}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={handlePayment}
                disabled={loading}
                className="w-full btn-primary justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Memproses...</span>
                  </div>
                ) : (
                  'Bayar Sekarang'
                )}
              </button>

              <p className="text-xs text-gray-500 text-center mt-4">
                Dengan melakukan pembayaran, Anda menyetujui syarat dan ketentuan yang berlaku
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checkout