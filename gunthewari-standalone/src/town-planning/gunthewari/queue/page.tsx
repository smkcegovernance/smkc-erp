'use client'

import Link from 'next/link'
import { useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import { GunthewariBreadcrumb } from '../components/GwCommon'

const ROLE_DESKS = [
  {
    key: 'draftsman',
    title: 'Draftsman Desk',
    subtitle: 'Document and planning scrutiny',
    href: '/town-planning/gunthewari/role/draftsman',
    icon: 'bi-pencil-square',
    accent: '#0b457c',
  },
  {
    key: 'engineer',
    title: 'Engineer Desk',
    subtitle: 'Site inspection and technical checks',
    href: '/town-planning/gunthewari/role/engineer',
    icon: 'bi-rulers',
    accent: '#117a5d',
  },
  {
    key: 'town-planner',
    title: 'Town Planner Desk',
    subtitle: 'Compliance and planning recommendation',
    href: '/town-planning/gunthewari/role/town-planner',
    icon: 'bi-map-fill',
    accent: '#d97706',
  },
  {
    key: 'adtp',
    title: 'ADTP Desk',
    subtitle: 'Final decision and certificate flow',
    href: '/town-planning/gunthewari/role/adtp',
    icon: 'bi-patch-check-fill',
    accent: '#c63b31',
  },
  {
    key: 'clerk',
    title: 'Clerk Desk',
    subtitle: 'Payment verification and mismatch handling',
    href: '/town-planning/gunthewari/role/clerk',
    icon: 'bi-cash-stack',
    accent: '#059669',
  },
]

export default function GunthewariQueuePage() {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey="town-planning" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} />
      <main className="erp-main">
        <GunthewariBreadcrumb current="Role Desks" />

        <div className="dash-dept-header" style={{ marginBottom: '1rem' }}>
          <button type="button" className="dept-sidebar-toggle-btn" onClick={() => setSidebarOpen((v) => !v)}>
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
          </button>
          <div className="dash-dept-info">
            <h1 className="dash-dept-title">Gunthewari Role Desks</h1>
            <p className="dash-dept-desc">Open a dedicated screen for each officer role.</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
          {ROLE_DESKS.map((desk) => (
            <Link key={desk.key} href={desk.href} className="erp-card" style={{ textDecoration: 'none', borderLeft: `4px solid ${desk.accent}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <i className={`bi ${desk.icon}`} style={{ color: desk.accent, fontSize: '1.4rem' }} />
                <div>
                  <h4 style={{ margin: 0, color: 'var(--color-heading)', fontSize: '1rem' }}>{desk.title}</h4>
                  <p style={{ margin: '0.3rem 0 0', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{desk.subtitle}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
