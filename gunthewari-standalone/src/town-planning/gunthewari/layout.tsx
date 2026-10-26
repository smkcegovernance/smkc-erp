import { redirect } from 'next/navigation'
import './styles.css'

export default function GunthewariLayout({
  children,
}: {
  children: React.ReactNode
}) {
  if (process.env.NEXT_PUBLIC_ENABLE_GUNTHEWARI_DEMO === 'false') {
    redirect('/town-planning/dashboard')
  }

  return <>{children}</>
}
