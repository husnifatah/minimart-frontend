import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { productAPI, Product } from '../lib/api'
import { mockAPI } from '../lib/mock'
import ProductCard from '../components/ProductCard'
import { ProductCardSkeleton } from '../components/Skeleton'

const Home: React.FC = () => {
  const { data: products = [], isLoading, isError, error } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const useMock = import.meta.env.VITE_USE_MOCK === '1'
      if (useMock) {
        const res = await mockAPI.products.getAll()
        return res.data // ← array mock
      }
      // unwrap axios: { data: { data: Product[] } } → Product[]
      const res = await productAPI.getAll()
      return res.data.data
    },
  })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Selamat Datang di MiniMart</h1>
          <p className="text-xl md:text-2xl text-primary-100 max-w-2xl mx-auto">
            Temukan produk terbaik dengan harga terjangkau
          </p>
        </div>
      </div>

      {/* Products Section */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Produk Terbaru</h2>
          <span className="text-sm text-gray-500">{products.length} produk tersedia</span>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        )}

        {/* Error */}
        {isError && !isLoading && (
          <div className="text-center py-12">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
              <h3 className="text-lg font-medium text-red-800 mb-2">Gagal Memuat Produk</h3>
              <p className="text-red-600 text-sm mb-4">
                {error instanceof Error ? error.message : 'Terjadi kesalahan saat memuat data'}
              </p>
              <button onClick={() => window.location.reload()} className="btn-primary">Coba Lagi</button>
            </div>
          </div>
        )}

        {/* Empty */}
        {!isLoading && !isError && products.length === 0 && (
          <div className="text-center py-12">
            <div className="bg-gray-100 rounded-lg p-8 max-w-md mx-auto">
              <h3 className="text-lg font-medium text-gray-700 mb-2">Belum Ada Produk</h3>
              <p className="text-gray-500 text-sm">Produk sedang dalam proses penambahan. Silakan cek kembali nanti.</p>
            </div>
          </div>
        )}

        {/* Grid */}
        {!isLoading && !isError && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((p: Product) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Home