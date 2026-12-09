import { APP_NAME } from '@/lib/constants'

export function SetupScreen({ missing }: { missing: string }) {
  return (
    <div className="grid min-h-screen place-items-center bg-ivory px-5">
      <div className="w-full max-w-xl rounded-xl border border-sage-300 bg-white p-8">
        <h1 className="text-2xl font-bold">{APP_NAME} needs its settings</h1>
        <p className="mt-3 text-sage-700">These values are missing or invalid: <strong>{missing}</strong></p>
        <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm">
          <li>In the project folder, copy <code className="rounded bg-sage-100 px-1">.env.example</code> to <code className="rounded bg-sage-100 px-1">.env</code>.</li>
          <li>In Supabase open Project Settings, then API. Paste the Project URL and the anon public key into <code className="rounded bg-sage-100 px-1">.env</code>.</li>
          <li>Stop the dev server and run <code className="rounded bg-sage-100 px-1">npm run dev</code> again (Vite only reads .env at startup).</li>
        </ol>
      </div>
    </div>
  )
}