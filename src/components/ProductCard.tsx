import React from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Product } from '../lib/api'
import { useApp } from '../lib/store'

interface ProductCardProps {
  product: Product
}

const formatRupiah = (amount: number): string =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount)

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const addToCart = useApp((s) => s.addToCart)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      // qty opsional; default 1 di store
    })
  }

  return (
    <div className="card group">
      <Link to={`/product/${product.id}`} className="block">
        {/* Image */}
        <div className="w-full h-48 overflow-hidden bg-gray-200">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-200"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center bg-gray-100">
              <span className="text-gray-400 text-sm">No Image</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-primary-600 transition-colors">
            {product.name}
          </h3>

          {product.description && (
            <p className="mt-1 text-sm text-gray-500 line-clamp-2">{product.description}</p>
          )}

          <div className="mt-3 flex items-center justify-between">
            <p className="text-lg font-semibold text-gray-900">{formatRupiah(product.price)}</p>

            <button
              onClick={handleAddToCart}
              className="flex items-center space-x-1 px-3 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
              aria-label={`Tambah ${product.name} ke keranjang`}
            >
              <Plus className="w-4 h-4" />
              <span>Tambah</span>
            </button>
          </div>
        </div>
      </Link>
    </div>
  )
}

export default ProductCard
