import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { ProviderLayout } from '@/layouts/ProviderLayout'
import { AdminLayout } from '@/layouts/AdminLayout'
import { ComingSoon } from '@/features/provider/components/ComingSoon'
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
const ProviderListPage = lazy(() => import('@/features/customer/pages/ProviderListPage'))
const ProviderDetailPage = lazy(() => import('@/features/customer/pages/ProviderDetailPage'))
const BookingFormPage = lazy(() => import('@/features/customer/pages/BookingFormPage'))
const BookingConfirmationPage = lazy(() => import('@/features/customer/pages/BookingConfirmationPage'))
const BookingListPage = lazy(() => import('@/features/customer/pages/BookingListPage'))
const BookingDetailPage = lazy(() => import('@/features/customer/pages/BookingDetailPage'))
const CirclePage = lazy(() => import('@/features/customer/pages/CirclePage'))
const PreferencesPage = lazy(() => import('@/features/customer/pages/PreferencesPage'))
const ProviderDashboard = lazy(() => import('@/features/provider/pages/ProviderDashboard'))
const ProviderOnboarding = lazy(() => import('@/features/provider/pages/ProviderOnboarding'))
const ProviderProfile = lazy(() => import('@/features/provider/pages/ProviderProfile'))
const ProviderServices = lazy(() => import('@/features/provider/pages/ProviderServices'))
const ProviderAvailability = lazy(() => import('@/features/provider/pages/ProviderAvailability'))
const ProviderBookings = lazy(() => import('@/features/provider/pages/ProviderBookings'))
const ProviderEarnings = lazy(() => import('@/features/provider/pages/ProviderEarnings'))
const AdminDashboard = lazy(() => import('@/features/admin/pages/AdminDashboard'))
const ProviderVerification = lazy(() => import('@/features/admin/pages/ProviderVerification'))
const ProviderReview = lazy(() => import('@/features/admin/pages/ProviderReview'))
const ManageCustomers = lazy(() => import('@/features/admin/pages/ManageCustomers'))
const ManageServices = lazy(() => import('@/features/admin/pages/ManageServices'))
const ManageBookings = lazy(() => import('@/features/admin/pages/ManageBookings'))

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
      { index: true, element: <RoleRedirect /> },
      {
        element: <AppShell />,
        children: [
          {
            element: <RequireRole roles={['customer']} />,
            children: [
              { path: 'customer', element: lazyEl(<CustomerHomePage />) },
              { path: 'customer/services/:slug', element: lazyEl(<ProviderListPage />) },
              { path: 'customer/providers/:id', element: lazyEl(<ProviderDetailPage />) },
              { path: 'customer/book/:providerId', element: lazyEl(<BookingFormPage />) },
              { path: 'customer/bookings', element: lazyEl(<BookingListPage />) },
              { path: 'customer/bookings/:id', element: lazyEl(<BookingDetailPage />) },
              { path: 'customer/bookings/:id/confirmed', element: lazyEl(<BookingConfirmationPage />) },
              { path: 'customer/circle', element: lazyEl(<CirclePage />) },
              { path: 'customer/preferences', element: lazyEl(<PreferencesPage />) },
            ],
          },
        ],
      },
      {
        element: <RequireRole roles={['admin']} />,
        children: [
          {
            path: 'admin',
            element: <AdminLayout />,
            children: [
              { index: true, element: lazyEl(<AdminDashboard />) },
              { path: 'providers', element: lazyEl(<ProviderVerification />) },
              { path: 'providers/:id', element: lazyEl(<ProviderReview />) },
              { path: 'bookings', element: lazyEl(<ManageBookings />) },
              { path: 'customers', element: lazyEl(<ManageCustomers />) },
              { path: 'services', element: lazyEl(<ManageServices />) },
            ],
          },
        ],
      },
      {
        element: <RequireRole roles={['provider']} />,
        children: [
          {
            path: 'provider',
            element: <ProviderLayout />,
            children: [
              { index: true, element: lazyEl(<ProviderDashboard />) },
              { path: 'onboarding', element: lazyEl(<ProviderOnboarding />) },
              { path: 'profile', element: lazyEl(<ProviderProfile />) },
              { path: 'services', element: lazyEl(<ProviderServices />) },
              { path: 'availability', element: lazyEl(<ProviderAvailability />) },
              { path: 'requests', element: lazyEl(<ProviderBookings view="requests" />) },
              { path: 'bookings', element: lazyEl(<ProviderBookings view="bookings" />) },
              { path: 'earnings', element: lazyEl(<ProviderEarnings />) },

              { path: 'reviews', element: <ComingSoon title="Reviews" body="Ratings and feedback from your customers will appear here once bookings are live." /> },
              { path: 'notifications', element: <ComingSoon title="Notifications" body="You will see booking requests, reminders and updates from our team here." /> },
              { path: 'settings', element: <ComingSoon title="Settings" body="Account and notification preferences will be available here." /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])