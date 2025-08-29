import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Package, Edit, Trash2, X } from 'lucide-react'
import { productAPI } from '../../lib/api'
import { mockAPI } from '../../lib/mock'
import { ProductCardSkeleton } from '../../components/Skeleton'
import { useApp } from '../../lib/store'

type Product = {
  id: string
  name: string
  description?: string
  price: number
  image?: string
}

const formatRupiah = (amount: number): string =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount)

interface ProductFormData {
  name: string
  description: string
  price: string
  image: string
}

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate()
  const { user } = useApp()
  const queryClient = useQueryClient()

  // Guard admin
  useEffect(() => {
    if (!user) navigate('/login')
    else if (user.role !== 'ADMIN') navigate('/')
  }, [user, navigate])

  // State
  const [showCreate, setShowCreate] = useState(false)
  const [createData, setCreateData] = useState<ProductFormData>({ name: '', description: '', price: '', image: '' })

  const [editing, setEditing] = useState<Product | null>(null)
  const [editData, setEditData] = useState<ProductFormData>({ name: '', description: '', price: '', image: '' })

  // Fetch products → kembalikan Product[]
  const { data: products = [], isLoading, isError, error } = useQuery({
    queryKey: ['admin-products'],
    queryFn: async (): Promise<Product[]> => {
      const useMock = import.meta.env.VITE_USE_MOCK === '1'
      if (useMock) {
        const res = await mockAPI.products.getAll()
        return res.data
      } else {
        const res = await productAPI.getAll()
        return res.data.data
      }
    },
    staleTime: 60_000,
  })

  // Stats
  const totalProduk = products.length
  const avgPrice = useMemo(
    () => (totalProduk ? Math.round(products.reduce((s, p) => s + (p.price || 0), 0) / totalProduk) : 0),
    [products, totalProduk]
  )

  // ====== Mutations ======
  const mCreate = useMutation({
    mutationFn: async (payload: { name: string; description: string; price: number; image: string }) => {
      if (import.meta.env.VITE_USE_MOCK === '1') return mockAPI.products.create(payload)
      return productAPI.create(payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
      setShowCreate(false)
      setCreateData({ name: '', description: '', price: '', image: '' })
    },
  })

  const mUpdate = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Omit<Product, 'id'>> }) => {
      if (import.meta.env.VITE_USE_MOCK === '1') {
        // mock update
        return mockAPI.products.update(id, patch as any)
      }
      return productAPI.update(id, patch)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
      setEditing(null)
    },
  })

  const mDelete = useMutation({
    mutationFn: async (id: string) => {
      if (import.meta.env.VITE_USE_MOCK === '1') return mockAPI.products.remove(id)
      return productAPI.remove(id)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })

  // ====== Handlers ======
  const onCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const price = Number(createData.price.replace(/[^0-9]/g, ''))
    if (!createData.name.trim()) return alert('Nama wajib')
    if (!price) return alert('Harga tidak valid')
    mCreate.mutate({
      name: createData.name.trim(),
      description: createData.description.trim(),
      price,
      image: createData.image.trim(),
    })
  }

  const onEditOpen = (p: Product) => {
    setEditing(p)
    setEditData({
      name: p.name || '',
      description: p.description || '',
      price: String(p.price || ''),
      image: p.image || '',
    })
  }

  const onEditSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    const price = Number(editData.price.replace(/[^0-9]/g, ''))
    const patch: Partial<Omit<Product, 'id'>> = {
      name: editData.name.trim(),
      description: editData.description.trim(),
      image: editData.image.trim(),
    }
    if (price) patch.price = price
    mUpdate.mutate({ id: editing.id, patch })
  }

  const onDelete = (id: string) => {
    if (confirm('Hapus produk ini?')) {
      mDelete.mutate(id)
    }
  }

  // ====== Render ======
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <Package className="w-8 h-8 text-primary-600" />
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          </div>
          <button className="btn-primary flex items-center gap-2" onClick={() => setShowCreate(true)}>
            <Plus className="w-4 h-4" />
            <span>Tambah Produk</span>
          </button>
        </div>

        {/* Modal Create */}
        {showCreate && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Tambah Produk Baru</h2>
                <button onClick={() => setShowCreate(false)} className="p-1 rounded hover:bg-gray-100">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={onCreateSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nama Produk</label>
                  <input className="input-field" value={createData.name} onChange={(e) => setCreateData({ ...createData, name: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Harga</label>
                  <input className="input-field" inputMode="numeric" value={createData.price} onChange={(e) => setCreateData({ ...createData, price: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">URL Gambar</label>
                  <input className="input-field" value={createData.image} onChange={(e) => setCreateData({ ...createData, image: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Deskripsi</label>
                  <textarea className="input-field resize-none" rows={3} value={createData.description} onChange={(e) => setCreateData({ ...createData, description: e.target.value })} />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={mCreate.isPending} className="btn-primary flex-1 justify-center disabled:opacity-50">
                    {mCreate.isPending ? 'Menyimpan...' : 'Simpan'}
                  </button>
                  <button type="button" className="btn-secondary flex-1 justify-center" onClick={() => setShowCreate(false)}>
                    Batal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Edit */}
        {editing && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Edit Produk</h2>
                <button onClick={() => setEditing(null)} className="p-1 rounded hover:bg-gray-100">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={onEditSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nama Produk</label>
                  <input className="input-field" value={editData.name} onChange={(e) => setEditData({ ...editData, name: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Harga</label>
                  <input className="input-field" inputMode="numeric" value={editData.price} onChange={(e) => setEditData({ ...editData, price: e.target.value })} />
                  <p className="text-xs text-gray-500 mt-1">Kosongkan jika tidak mengubah harga.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">URL Gambar</label>
                  <input className="input-field" value={editData.image} onChange={(e) => setEditData({ ...editData, image: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Deskripsi</label>
                  <textarea className="input-field resize-none" rows={3} value={editData.description} onChange={(e) => setEditData({ ...editData, description: e.target.value })} />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={mUpdate.isPending} className="btn-primary flex-1 justify-center disabled:opacity-50">
                    {mUpdate.isPending ? 'Menyimpan...' : 'Simpan Perubahan'}
                  </button>
                  <button type="button" className="btn-secondary flex-1 justify-center" onClick={() => setEditing(null)}>
                    Batal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-primary-100 text-primary-600 mr-4">
                <Package className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Produk</p>
                <p className="text-2xl font-bold text-gray-900">{totalProduk}</p>
              </div>
            </div>
          </div>
          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
                <Package className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Produk Aktif</p>
                <p className="text-2xl font-bold text-gray-900">{totalProduk}</p>
              </div>
            </div>
          </div>
          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-yellow-100 text-yellow-600 mr-4">
                <Package className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Rata-rata Harga</p>
                <p className="text-2xl font-bold text-gray-900">{formatRupiah(avgPrice)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="card">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Daftar Produk</h3>
          </div>

          <div className="overflow-x-auto">
            {isLoading && (
              <div className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {[...Array(3)].map((_, idx) => <ProductCardSkeleton key={idx} />)}
                </div>
              </div>
            )}

            {isError && !isLoading && (
              <div className="p-6 text-center">
                <p className="text-red-600">{error instanceof Error ? error.message : 'Gagal memuat produk'}</p>
              </div>
            )}

            {!isLoading && !isError && products.length === 0 && (
              <div className="p-12 text-center">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-700 mb-2">Belum Ada Produk</h3>
                <p className="text-gray-500 text-sm">Tambahkan produk pertama untuk mulai mengelola toko Anda</p>
              </div>
            )}

            {!isLoading && !isError && products.length > 0 && (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produk</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Harga</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deskripsi</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            {p.image ? (
                              <img className="h-10 w-10 rounded-lg object-cover" src={p.image} alt={p.name} />
                            ) : (
                              <div className="h-10 w-10 rounded-lg bg-gray-200 flex items-center justify-center">
                                <Package className="w-5 h-5 text-gray-400" />
                              </div>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{p.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{formatRupiah(p.price)}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-500 max-w-xs truncate">{p.description || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end gap-2">
                          <button className="text-primary-600 hover:text-primary-900" title="Edit" onClick={() => onEditOpen(p)}>
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            className="text-red-600 hover:text-red-900"
                            title="Hapus"
                            onClick={() => onDelete(p.id)}
                            disabled={mDelete.isPending}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
