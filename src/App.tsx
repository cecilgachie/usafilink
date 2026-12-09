import { RouterProvider } from 'react-router-dom'
import { Providers } from '@/app/providers'
import { router } from '@/app/router'
import { envError } from '@/lib/env'
import { SetupScreen } from '@/components/shared/SetupScreen'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'

export default function App() {
  if (envError) return <SetupScreen missing={envError} />
  return (
    <ErrorBoundary>
      <Providers>
        <RouterProvider router={router} />
      </Providers>
    </ErrorBoundary>
  )
}