import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, User } from 'lucide-react'
import { authAPI, setAuth } from '../lib/api'
import { useApp } from '../lib/store'

const Login: React.FC = () => {
  const navigate = useNavigate()
  const setUser = useApp((s) => s.setUser)

  const [formData, setFormData] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      const response = await authAPI.login(formData)
      const { token, user } = response.data.data

      // normalisasi role dari backend (USER | ADMIN)
      const role = user.role === 'ADMIN' ? 'ADMIN' : 'USER'
      setAuth(token)
      setUser({ ...user, role, token })
      navigate('/')
    } catch (err: unknown) {
      console.error('Login failed:', err)

      // Opsional: mock login hanya jika kamu aktifkan VITE_USE_MOCK=1
      if (import.meta.env.VITE_USE_MOCK === '1' && formData.email && formData.password) {
        const isAdmin = /admin/i.test(formData.email)
        const mockUser = {
          id: 'mock-1',
          email: formData.email,
          role: isAdmin ? ('ADMIN' as const) : ('USER' as const),
          token: 'mock-jwt-' + Date.now(),
        }
        setAuth(mockUser.token)
        setUser(mockUser)
        navigate('/')
      } else {
        setError('Email atau password salah.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((p) => ({ ...p, [name]: value }))
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <User className="mx-auto h-12 w-12 text-primary-600" />
          <h2 className="mt-6 text-3xl font-bold text-gray-900">Masuk ke MiniMart</h2>
          <p className="mt-2 text-sm text-gray-600">
            Atau{' '}
            <Link to="/register" className="font-medium text-primary-600 hover:text-primary-500">
              buat akun baru
            </Link>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="input-field"
                placeholder="masukkan email Anda"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="input-field pr-10"
                  placeholder="masukkan password Anda"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? <EyeOff className="h-5 w-5 text-gray-400" /> : <Eye className="h-5 w-5 text-gray-400" />}
                </button>
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary justify-center py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Memproses...</span>
                </div>
              ) : (
                'Masuk'
              )}
            </button>
          </div>

          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm font-medium text-blue-800 mb-2">Akun Demo:</p>
            <div className="text-xs text-blue-700 space-y-1">
              <div><strong>User:</strong> user@test.com / secret123</div>
              <div><strong>Admin:</strong> admin@minimart.local / admin123</div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Login