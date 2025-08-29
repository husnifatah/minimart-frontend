import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Plus } from 'lucide-react';
import { productAPI } from '../lib/api';
import { mockAPI } from '../lib/mock';
import { useApp } from '../lib/store';
import { ProductDetailSkeleton } from '../components/Skeleton';

const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
};

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const addToCart = useApp(state => state.addToCart);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      if (!id) throw new Error('Product ID is required');
      
      const useMock = import.meta.env.VITE_USE_MOCK === '1';
      
      if (useMock) {
        return mockAPI.products.getById(id);
      }
      
      try {
        return await productAPI.getById(id);
      } catch (err) {
        console.warn('API failed, falling back to mock data:', err);
        return mockAPI.products.getById(id);
      }
    },
    enabled: !!id,
  });

  const product = data?.data;

  const handleAddToCart = () => {
    if (!product) return;
    
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    });
  };

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (isError || !product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
            <h3 className="text-lg font-medium text-red-800 mb-2">
              Produk Tidak Ditemukan
            </h3>
            <p className="text-red-600 text-sm mb-4">
              {error instanceof Error ? error.message : 'Produk yang Anda cari tidak tersedia'}
            </p>
            <Link to="/" className="btn-primary">
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Back Button */}
        <Link 
          to="/" 
          className="inline-flex items-center space-x-2 text-gray-600 hover:text-primary-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Product Image */}
          <div>
            <div className="aspect-w-1 aspect-h-1 w-full overflow-hidden rounded-xl bg-gray-200 h-96">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center bg-gray-100">
                  <span className="text-gray-400">No Image</span>
                </div>
              )}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {product.name}
              </h1>
              <p className="text-2xl font-semibold text-primary-600 mt-2">
                {formatRupiah(product.price)}
              </p>
            </div>

            {product.description && (
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Deskripsi
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}

            {/* Add to Cart Button */}
            <div className="space-y-4">
              <button
                onClick={handleAddToCart}
                className="w-full flex items-center justify-center space-x-2 px-8 py-4 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
              >
                <Plus className="w-5 h-5" />
                <span>Tambah ke Keranjang</span>
              </button>
              
              <p className="text-sm text-gray-500 text-center">
                Gratis ongkir untuk pembelian di atas Rp 500.000
              </p>
            </div>

            {/* Product Features */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Keunggulan Produk
              </h3>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>✓ Garansi resmi 1 tahun</li>
                <li>✓ Kualitas terjamin</li>
                <li>✓ Customer service 24/7</li>
                <li>✓ Kembalian 30 hari jika tidak puas</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;