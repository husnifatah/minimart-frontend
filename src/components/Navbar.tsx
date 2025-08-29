import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, User, LogOut, Settings, Store } from 'lucide-react'
import { useApp } from '../lib/store'
import { setAuth } from '../lib/api'

const Navbar: React.FC = () => {
  const navigate = useNavigate()
  const user = useApp((s) => s.user)
  const setUser = useApp((s) => s.setUser)
  const cartCount = useApp((s) => s.cartItemCount())

  const handleLogout = () => {
    setUser(null)
    setAuth(null) // hapus Authorization header
    navigate('/')
  }

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Store className="w-8 h-8 text-primary-600" />
            <span className="text-xl font-bold text-gray-900">MiniMart</span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-600 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors">
              Beranda
            </Link>

            {user && (
              <Link to="/orders" className="text-gray-600 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                Pesanan
              </Link>
            )}

            {user?.role === 'ADMIN' && (
              <Link to="/admin" className="text-gray-600 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center space-x-1">
                <Settings className="w-4 h-4" />
                <span>Admin</span>
              </Link>
            )}
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center space-x-4">
            {/* Cart */}
            <Link to="/cart" className="relative p-2 text-gray-600 hover:text-primary-600 rounded-lg hover:bg-gray-100 transition-colors" aria-label="Keranjang Belanja">
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-medium rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Menu */}
            {user ? (
              <div className="flex items-center space-x-3">
                <span className="text-sm text-gray-600 hidden sm:block">
                  Halo, <span className="font-medium">{user.email}</span>
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 px-3 py-2 text-sm text-gray-600 hover:text-red-600 rounded-lg hover:bg-gray-100 transition-colors"
                  aria-label="Keluar"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:block">Keluar</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link to="/login" className="flex items-center space-x-1 px-3 py-2 text-sm text-gray-600 hover:text-primary-600 rounded-lg hover:bg-gray-100 transition-colors">
                  <User className="w-4 h-4" />
                  <span>Masuk</span>
                </Link>
                <Link to="/register" className="btn-primary text-sm px-4 py-2">
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-gray-200 py-2">
          <div className="flex justify-around">
            <Link to="/" className="text-gray-600 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors">
              Beranda
            </Link>

            {user && (
              <Link to="/orders" className="text-gray-600 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                Pesanan
              </Link>
            )}

            {user?.role === 'ADMIN' && (
              <Link to="/admin" className="text-gray-600 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                Admin
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
