import { Card } from '@/components/ui/Card'

export function ComingSoon({ title, body }: { title: string; body: string }) {
  return (
    <section>
      <h1 className="text-3xl font-bold">{title}</h1>
      <Card className="mt-6 max-w-2xl">
        <span className="rounded-full bg-sage-100 px-3 py-1 text-xs font-semibold text-sage-700">Coming soon</span>
        <p className="mt-4 text-sage-700">{body}</p>
      </Card>
    </section>
  )
}