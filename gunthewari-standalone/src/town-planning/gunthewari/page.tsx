'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import { GunthewariBreadcrumb, DemoRoleSwitcher, StatusBadge, appSurveyOrGat } from './components/GwCommon'
import { getGunthewariService, type DemoOfficer, type DemoRoleId, type GunthewariApplication } from './services'

const service = getGunthewariService()

export default function GunthewariHomePage() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [officers, setOfficers] = useState<DemoOfficer[]>([])
  const [role, setRole] = useState<DemoRoleId>('draftsman-1')
  const [apps, setApps] = useState<GunthewariApplication[]>([])
  const [dashboardCards, setDashboardCards] = useState<Array<{ label: string; value: number; icon: string; tone: string }>>([])

  async function load() {
    const [fetchedRole, fetchedOfficers, fetchedApps, dashboard] = await Promise.all([
      service.getDemoRole(),
      service.getOfficers(),
      service.listApplications(),
      service.getDashboard(role),
    ])
    setRole(fetchedRole)
    setOfficers(fetchedOfficers)
    setApps(fetchedApps)
    setDashboardCards(dashboard.cards)
  }

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    service.getDashboard(role).then((d) => setDashboardCards(d.cards))
  }, [role])

  async function handleRoleChange(nextRole: DemoRoleId) {
    await service.setDemoRole(nextRole)
    setRole(nextRole)
  }

  async function handleReset() {
    await service.resetDemoData()
    await load()
  }

  const toneBg: Record<string, string> = {
    primary: '#dbeafe',
    success: '#dcfce7',
    warning: '#fef3c7',
    danger: '#fee2e2',
    info: '#e0f2fe',
  }

  const toneColor: Record<string, string> = {
    primary: '#1d4ed8',
    success: '#166534',
    warning: '#92400e',
    danger: '#991b1b',
    info: '#075985',
  }

  const demoCases = useMemo(() => apps.filter((a) => Boolean(a.demoCaseTag)).slice(0, 5), [apps])
  const recent = useMemo(() => [...apps].sort((a, b) => b.applicationDate.localeCompare(a.applicationDate)).slice(0, 8), [apps])
  const roleShortcuts: Record<DemoRoleId, Array<{ href: string; label: string; tone: string; icon: string }>> = {
    'assignment-user': [
      { href: '/town-planning/gunthewari/role/draftsman', label: 'Draftsman Scrutiny Queue', tone: 'primary', icon: 'bi-list-check' },
      { href: '/town-planning/gunthewari/public/track', label: 'Applicant Tracking', tone: 'outline-secondary', icon: 'bi-search' },
    ],
    'draftsman-1': [
      { href: '/town-planning/gunthewari/queue', label: 'Draftsman Scrutiny Queue', tone: 'primary', icon: 'bi-list-check' },
      { href: '/town-planning/gunthewari/reports', label: 'Scrutiny Register', tone: 'outline-dark', icon: 'bi-table' },
    ],
    'draftsman-2': [
      { href: '/town-planning/gunthewari/queue', label: 'Draftsman Scrutiny Queue', tone: 'primary', icon: 'bi-list-check' },
      { href: '/town-planning/gunthewari/reports', label: 'Scrutiny Register', tone: 'outline-dark', icon: 'bi-table' },
    ],
    'engineer-1': [
      { href: '/town-planning/gunthewari/queue', label: 'Engineer Inspection Queue', tone: 'primary', icon: 'bi-tools' },
      { href: '/town-planning/gunthewari/reports', label: 'Inspection Register', tone: 'outline-dark', icon: 'bi-clipboard-data' },
    ],
    'engineer-2': [
      { href: '/town-planning/gunthewari/queue', label: 'Engineer Inspection Queue', tone: 'primary', icon: 'bi-tools' },
      { href: '/town-planning/gunthewari/reports', label: 'Inspection Register', tone: 'outline-dark', icon: 'bi-clipboard-data' },
    ],
    'town-planner': [
      { href: '/town-planning/gunthewari/queue', label: 'Town Planner Inbox', tone: 'primary', icon: 'bi-diagram-3-fill' },
      { href: '/town-planning/gunthewari/reports', label: 'Recommendation Register', tone: 'outline-dark', icon: 'bi-file-earmark-text-fill' },
    ],
    adtp: [
      { href: '/town-planning/gunthewari/queue', label: 'ADTP Decision Queue', tone: 'primary', icon: 'bi-clipboard2-check-fill' },
      { href: '/town-planning/gunthewari/certificates', label: 'Certificate Queue', tone: 'outline-success', icon: 'bi-award' },
    ],
    clerk: [
      { href: '/town-planning/gunthewari/payment', label: 'Payment Verification Queue', tone: 'primary', icon: 'bi-cash-coin' },
      { href: '/town-planning/gunthewari/reports', label: 'Payment Register', tone: 'outline-dark', icon: 'bi-receipt' },
    ],
  }

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey="town-planning" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} />
      <main className="erp-main">
        <GunthewariBreadcrumb current="Demo Dashboard" />

        <div className="dash-dept-header" style={{ marginBottom: '1rem' }}>
          <button type="button" className="dept-sidebar-toggle-btn" onClick={() => setSidebarOpen((v) => !v)}>
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
          </button>
          <div className="dash-dept-info">
            <h1 className="dash-dept-title">Gunthewari BPMS Simulation</h1>
            <p className="dash-dept-desc">Role-wise BPM inbox simulation for Town Planning. This module is isolated from production ERP transactions.</p>
          </div>
          <button className="btn btn-outline-secondary btn-sm" type="button" onClick={handleReset}>
            <i className="bi bi-arrow-counterclockwise me-1" />Reset Demo Data
          </button>
        </div>

        <DemoRoleSwitcher value={role} officers={officers} onChange={handleRoleChange} />

        <div className="dash-stats-grid">
          {dashboardCards.map((card) => (
            <div key={card.label} className="dash-stat-card" style={{ background: toneBg[card.tone] ?? '#f8fafc' }}>
              <div className="dash-stat-icon-wrap" style={{ background: '#fff' }}>
                <i className={`bi ${card.icon}`} style={{ color: toneColor[card.tone] ?? '#0f172a' }} />
              </div>
              <div className="dash-stat-body">
                <div className="dash-stat-value">{card.value}</div>
                <div className="dash-stat-label" style={{ color: toneColor[card.tone] ?? '#334155' }}>{card.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: '1.2rem' }}>
          {roleShortcuts[role].map((item) => (
            <Link key={item.href + item.label} href={item.href} className={`btn btn-${item.tone} btn-sm`}>
              <i className={`bi ${item.icon} me-1`} />{item.label}
            </Link>
          ))}
          <Link href="/town-planning/gunthewari/public" className="btn btn-outline-secondary btn-sm"><i className="bi bi-person-plus-fill me-1" />Public Intake Demo</Link>
        </div>

        <div className="erp-card" style={{ marginBottom: '1rem' }}>
          <h6 style={{ marginBottom: 10 }}>Five Demonstration Cases</h6>
          <div className="table-responsive">
            <table className="table table-sm align-middle mb-0">
              <thead>
                <tr>
                  <th>Case</th>
                  <th>Application No.</th>
                  <th>Applicant</th>
                  <th>Status</th>
                  <th>Open</th>
                </tr>
              </thead>
              <tbody>
                {demoCases.map((item) => (
                  <tr key={item.applicationNo}>
                    <td>{item.demoCaseTag}</td>
                    <td>{item.applicationNo}</td>
                    <td>{item.applicantName}</td>
                    <td><StatusBadge status={item.status} /></td>
                    <td><Link href={`/town-planning/gunthewari/case/${encodeURIComponent(item.applicationNo)}`} className="btn btn-outline-primary btn-sm">Open Case</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="erp-card">
          <h6 style={{ marginBottom: 10 }}>Recent Applications</h6>
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Application No.</th>
                  <th>Applicant</th>
                  <th>Ward</th>
                  <th>Village</th>
                  <th>Survey/Gat</th>
                  <th>Status</th>
                  <th>Pending With</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((item) => (
                  <tr key={item.applicationNo}>
                    <td>{item.applicationNo}</td>
                    <td>{item.applicantName}</td>
                    <td>{item.ward}</td>
                    <td>{item.village}</td>
                    <td>{appSurveyOrGat(item)}</td>
                    <td><StatusBadge status={item.status} /></td>
                    <td>{item.pendingWithOfficer}</td>
                    <td><Link href={`/town-planning/gunthewari/case/${encodeURIComponent(item.applicationNo)}`} className="btn btn-outline-secondary btn-sm">View Workspace</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}
