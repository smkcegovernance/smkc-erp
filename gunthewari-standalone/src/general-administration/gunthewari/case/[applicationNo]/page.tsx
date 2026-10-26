import { redirect } from 'next/navigation'

export default async function LegacyCasePage({
  params,
}: {
  params: Promise<{ applicationNo: string }>
}) {
  const { applicationNo } = await params
  redirect(`/town-planning/gunthewari/case/${encodeURIComponent(applicationNo)}`)
}
