import { redirect } from 'next/navigation'

export default function BillMappingTrackingRedirectPage() {
  redirect('/accounts/bmt/dashboard')
}
