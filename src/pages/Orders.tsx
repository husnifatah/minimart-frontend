import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { orderAPI, Order } from '../lib/api'
import { Link } from 'react-router-dom'

const formatRupiah = (v: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(v)

export default function Orders() {
  const { data: orders = [], isLoading, isError, error } = useQuery({
    queryKey: ['orders'],
    queryFn: async (): Promise<Order[]> => {
      const res = await orderAPI.getAll()
      return res.data.data // unwrap ke array
    },
  })

  if (isLoading) return <div className="p-4">Memuat pesanan...</div>
  if (isError) return <div className="p-4 text-red-600">Gagal memuat pesanan: {String((error as any)?.message || '')}</div>

  if (!orders.length) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Pesanan Saya</h1>
        <div className="bg-gray-50 border rounded-lg p-6 text-center">
          Belum ada pesanan. <Link to="/" className="text-primary-600 underline">Belanja sekarang</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Pesanan Saya</h1>

      <div className="space-y-4">
        {orders.map((o) => (
          <div key={o.id} className="border rounded-lg bg-white p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="font-semibold">Order #{o.id.slice(0, 8)}</div>
              <div
                className={
                  'text-xs px-2 py-1 rounded ' +
                  (o.status === 'PAID'
                    ? 'bg-green-100 text-green-700'
                    : o.status === 'PENDING'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-red-100 text-red-700')
                }
              >
                {o.status}
              </div>
            </div>

            <div className="divide-y">
              {o.items?.map((it) => (
                <div key={it.id} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-100 rounded overflow-hidden">
                      {it.product?.image ? (
                        <img src={it.product.image} alt={it.product.name} className="w-full h-full object-cover" />
                      ) : null}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{it.product?.name ?? '-'}</div>
                      <div className="text-xs text-gray-500">
                        {formatRupiah(it.price)} × {it.qty}
                      </div>
                    </div>
                  </div>
                  <div className="text-sm font-semibold">
                    {formatRupiah(it.price * it.qty)}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-3 mt-2 border-t">
              <div className="text-sm text-gray-500">{new Date(o.createdAt || '').toLocaleString('id-ID')}</div>
              <div className="text-lg font-bold">{formatRupiah(o.total)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
