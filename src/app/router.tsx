import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { FullPageSpinner } from '@/components/shared/FullPageSpinner'
import { Suspended } from '@/components/shared/Suspended'
import { GuestOnly, RequireAuth, RequireRole } from '@/features/auth/components/guards'
import { useAuthStore } from '@/features/auth/authStore'
import { roleHome } from '@/features/auth/roleHome'

const HomePage = lazy(() => import('@/features/services/HomePage'))
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'))
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('@/features/auth/pages/ResetPasswordPage'))
const CustomerHomePage = lazy(() => import('@/features/customer/CustomerHomePage'))
const ProviderHomePage = lazy(() => import('@/features/provider-dashboard/ProviderHomePage'))
const AdminHomePage = lazy(() => import('@/features/admin/AdminHomePage'))

function RoleRedirect() {
  const profile = useAuthStore((s) => s.profile)
  if (!profile) return <FullPageSpinner />
  return <Navigate to={roleHome[profile.role]} replace />
}

const lazyEl = (el: React.ReactNode) => <Suspense fallback={<FullPageSpinner />}>{el}</Suspense>

export const router = createBrowserRouter([
  { path: '/', element: lazyEl(<HomePage />) },
  { path: '/suspended', element: <Suspended /> },
  { path: '/reset-password', element: lazyEl(<ResetPasswordPage />) },
  {
    element: <GuestOnly />,
    children: [
      { path: '/login', element: lazyEl(<LoginPage />) },
      { path: '/register', element: lazyEl(<RegisterPage />) },
      { path: '/forgot-password', element: lazyEl(<ForgotPasswordPage />) },
    ],
  },
  {
    path: '/app',
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: <RoleRedirect /> },
          { element: <RequireRole roles={['customer']} />, children: [{ path: 'customer', element: lazyEl(<CustomerHomePage />) }] },
          { element: <RequireRole roles={['provider']} />, children: [{ path: 'provider', element: lazyEl(<ProviderHomePage />) }] },
          { element: <RequireRole roles={['admin']} />, children: [{ path: 'admin', element: lazyEl(<AdminHomePage />) }] },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
