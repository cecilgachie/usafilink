import { Card } from '@/components/ui/Card'
import { useApplication } from '../hooks/useProvider'
import { ProfileForm } from '../components/ProfileForm'
import { ZonesPicker } from '../components/ZonesPicker'
import { DocumentsUploader } from '../components/DocumentsUploader'
import { StatusBadge } from '../components/StatusBadge'

export default function ProviderProfile() {
  const { data: app } = useApplication()
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold">My Profile</h1>
        {app && <StatusBadge status={app.status} />}
      </div>
      {app?.reviewNote && (app.status === 'rejected' || app.status === 'suspended') && (
        <p className="rounded-lg bg-danger/10 px-4 py-3 text-sm"><strong>Message from our team:</strong> {app.reviewNote}</p>
      )}
      <Card><h2 className="mb-5 text-xl font-bold">About you</h2><ProfileForm /></Card>
      <Card><h2 className="mb-5 text-xl font-bold">Service areas</h2><ZonesPicker /></Card>
      <Card><h2 className="mb-5 text-xl font-bold">Verification documents</h2><DocumentsUploader /></Card>
    </div>
  )
}