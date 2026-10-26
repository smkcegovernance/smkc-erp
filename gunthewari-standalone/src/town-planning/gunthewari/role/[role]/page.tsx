'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import { useLanguage } from '@/app/lib/i18n/LanguageContext'
import { GunthewariBreadcrumb, StatusBadge, appSurveyOrGat } from '../../components/GwCommon'
import { getGunthewariService, type DemoRoleId, type GunthewariApplication } from '../../services'

const service = getGunthewariService()
const PAGE_SIZE = 10

type RoleRoute = 'draftsman' | 'engineer' | 'town-planner' | 'adtp' | 'clerk'

type RoleConfig = {
  routeRole: RoleRoute
  demoRole: DemoRoleId
  title: string
  titleMr: string
  subtitle: string
  subtitleMr: string
  icon: string
  accent: string
  accentSoft: string
  actions: string[]
  statuses: string[]
}

const ROLE_CONFIGS: Record<RoleRoute, RoleConfig> = {
  draftsman: {
    routeRole: 'draftsman',
    demoRole: 'draftsman-1',
    title: 'Draftsman Desk',
    titleMr: 'ड्राफ्ट्समन डेस्क',
    subtitle: 'Document and planning scrutiny workspace.',
    subtitleMr: 'कागदपत्र आणि नियोजन तपासणीसाठी कार्यक्षेत्र.',
    icon: 'bi-pencil-square',
    accent: '#0b457c',
    accentSoft: '#edf4ff',
    actions: ['Forward to Engineer', 'Issue Deficiency', 'Mark Potential NR'],
    statuses: ['UNDER_DRAFTSMAN_SCRUTINY', 'DOCUMENT_DEFICIENCY_FOUND', 'POTENTIALLY_NOT_REGULARIZABLE'],
  },
  engineer: {
    routeRole: 'engineer',
    demoRole: 'engineer-1',
    title: 'Engineer Desk',
    titleMr: 'अभियंता डेस्क',
    subtitle: 'Site inspection and technical verification queue.',
    subtitleMr: 'स्थळ पाहणी आणि तांत्रिक पडताळणीसाठी रांग.',
    icon: 'bi-rulers',
    accent: '#117a5d',
    accentSoft: '#e8f8f2',
    actions: ['Verify Site Inspection'],
    statuses: ['UNDER_ENGINEER_SCRUTINY', 'SITE_INSPECTION_PENDING', 'SITE_INSPECTION_COMPLETED', 'INTERNALLY_RETURNED'],
  },
  'town-planner': {
    routeRole: 'town-planner',
    demoRole: 'town-planner',
    title: 'Town Planner Desk',
    titleMr: 'टाऊन प्लॅनर डेस्क',
    subtitle: 'Planning compliance and recommendation review.',
    subtitleMr: 'नियोजन अनुरूपता आणि शिफारस तपासणी.',
    icon: 'bi-map-fill',
    accent: '#d97706',
    accentSoft: '#fff4e6',
    actions: ['Recommend Approval', 'Request Compliance Changes', 'Return Internally'],
    statuses: ['UNDER_TOWN_PLANNER', 'COMPLIANCE_SUBMITTED', 'COMPLIANCE_REQUIRED', 'INTERNALLY_RETURNED'],
  },
  adtp: {
    routeRole: 'adtp',
    demoRole: 'adtp',
    title: 'ADTP Desk',
    titleMr: 'एडीटीपी डेस्क',
    subtitle: 'Final decision and certificate routing queue.',
    subtitleMr: 'अंतिम निर्णय आणि प्रमाणपत्र प्रक्रियेची रांग.',
    icon: 'bi-patch-check-fill',
    accent: '#c63b31',
    accentSoft: '#ffefee',
    actions: ['Approve for Payment', 'Reject Case', 'Mark Not Regularizable', 'Generate Certificate'],
    statuses: ['UNDER_ADTP', 'APPROVED_FOR_PAYMENT', 'PENDING_CERTIFICATE', 'REJECTED', 'NOT_REGULARIZABLE'],
  },
  clerk: {
    routeRole: 'clerk',
    demoRole: 'clerk',
    title: 'Clerk Desk',
    titleMr: 'लिपिक डेस्क',
    subtitle: 'Payment verification and mismatch handling queue.',
    subtitleMr: 'देयक पडताळणी आणि विसंगती हाताळणी रांग.',
    icon: 'bi-cash-stack',
    accent: '#059669',
    accentSoft: '#e8fbf5',
    actions: ['Verify Payment', 'Report Payment Mismatch'],
    statuses: ['PAYMENT_VERIFICATION_PENDING', 'PAYMENT_MISMATCH', 'PAYMENT_VERIFIED'],
  },
}

const ROLE_NAV: Array<{ key: RoleRoute; label: string; icon: string }> = [
  { key: 'draftsman', label: 'Draftsman', icon: 'bi-pencil-square' },
  { key: 'engineer', label: 'Engineer', icon: 'bi-rulers' },
  { key: 'town-planner', label: 'Town Planner', icon: 'bi-map-fill' },
  { key: 'adtp', label: 'ADTP', icon: 'bi-patch-check-fill' },
  { key: 'clerk', label: 'Clerk', icon: 'bi-cash-stack' },
]

function toRoleRoute(value: string | string[] | undefined): RoleRoute {
  if (typeof value !== 'string') return 'draftsman'
  if (value in ROLE_CONFIGS) return value as RoleRoute
  return 'draftsman'
}

function formatStatus(status: string): string {
  return status
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export default function GunthewariRoleDeskPage() {
  const { lang } = useLanguage()
  const params = useParams()
  const routeRole = toRoleRoute(params?.role)
  const config = ROLE_CONFIGS[routeRole]

  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [rows, setRows] = useState<GunthewariApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const activeRows = useMemo(() => rows.filter((row) => row.status !== 'SUBMITTED' && row.status !== 'PENDING_ASSIGNMENT'), [rows])

  useEffect(() => {
    let mounted = true
    async function load() {
      setLoading(true)
      await service.setDemoRole(config.demoRole)
      const apps = await service.listApplications()
      if (!mounted) return
      setRows(apps)
      setLoading(false)
    }
    load()
    return () => { mounted = false }
  }, [config.demoRole])

  const roleScoped = useMemo(() => {
    return activeRows.filter((row) => config.statuses.includes(row.status))
  }, [activeRows, config.statuses])

  const statusGroups = useMemo(() => {
    const groups: Record<string, GunthewariApplication[]> = {}
    roleScoped.forEach((row) => {
      if (!groups[row.status]) groups[row.status] = []
      groups[row.status].push(row)
    })
    return groups
  }, [roleScoped])

  const statuses = useMemo(() => ['ALL', ...Array.from(new Set(roleScoped.map((r) => r.status)))], [roleScoped])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return roleScoped.filter((row) => {
      if (statusFilter !== 'ALL' && row.status !== statusFilter) return false
      if (!query) return true
      return [row.applicationNo, row.applicantName, row.mobileNumber, row.ward, row.village, row.pendingWithOfficer]
        .join(' ')
        .toLowerCase()
        .includes(query)
    })
  }, [roleScoped, search, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const nextCase = roleScoped[0]
  const title = lang === 'mr' ? config.titleMr : config.title
  const subtitle = lang === 'mr' ? config.subtitleMr : config.subtitle

  const L = {
    openNextCase: lang === 'mr' ? 'पुढील केस उघडा' : 'Open Next Case',
    noPendingCase: lang === 'mr' ? 'प्रलंबित केस नाही' : 'No Pending Case',
    allRoleDesks: lang === 'mr' ? 'सर्व भूमिका डेस्क' : 'All Role Desks',
    totalCases: lang === 'mr' ? 'एकूण प्रकरणे' : 'Total Cases',
    urgentCases: lang === 'mr' ? 'तातडीची (7+ दिवस)' : 'Urgent (7+ Days)',
    avgPending: lang === 'mr' ? 'सरासरी प्रलंबित दिवस' : 'Average Pending Days',
    roleActions: lang === 'mr' ? 'भूमिका कृती' : 'Role Actions',
    loading: lang === 'mr' ? 'भूमिका डेस्क लोड होत आहे...' : 'Loading role desk...',
    noCases: lang === 'mr' ? 'या भूमिकेसाठी सध्या प्रकरणे नाहीत' : 'No cases in this role right now',
    noCasesDesc: lang === 'mr' ? 'प्रकरणे या डेस्कवर आल्यावर येथे दिसतील.' : 'Once applications reach this desk, they will appear here automatically.',
    status: lang === 'mr' ? 'स्थिती' : 'Status',
    search: lang === 'mr' ? 'शोध' : 'Search',
    searchPh: lang === 'mr' ? 'अर्ज, अर्जदार, वार्ड, गाव...' : 'Application, applicant, ward, village...',
    reset: lang === 'mr' ? 'रीसेट' : 'Reset',
    cases: lang === 'mr' ? 'प्रकरणे' : 'cases',
    viewAllQueue: lang === 'mr' ? 'संपूर्ण रांग पहा' : 'View All Queue',
    action: lang === 'mr' ? 'कृती' : 'Action',
    openWorkspace: lang === 'mr' ? 'वर्कस्पेस उघडा' : 'Open Workspace',
    noFilteredRows: lang === 'mr' ? 'निवडलेल्या फिल्टरसाठी नोंदी नाहीत.' : 'No records found for selected filter.',
  }

  const urgentCount = roleScoped.filter((r) => r.daysPending >= 7).length
  const avgDays = roleScoped.length > 0
    ? Math.round(roleScoped.reduce((sum, r) => sum + r.daysPending, 0) / roleScoped.length)
    : 0

  useEffect(() => { setPage(1) }, [statusFilter, search, routeRole])

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey="town-planning" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} />
      <main className="erp-main">
        <GunthewariBreadcrumb current={title} />

        <div className={`gw-role-theme gw-role-theme-${routeRole}`}>

        <div className="dash-dept-header" style={{ marginBottom: '1rem' }}>
          <button type="button" className="dept-sidebar-toggle-btn" onClick={() => setSidebarOpen((v) => !v)}>
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
          </button>
          <div className="dash-dept-info">
            <h1 className="dash-dept-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <i className={`bi ${config.icon}`} style={{ color: config.accent }} />
              {title}
            </h1>
            <p className="dash-dept-desc">{subtitle}</p>
          </div>
        </div>

        <section className="gw-role-hero" style={{ borderColor: `${config.accent}55`, background: `linear-gradient(135deg, ${config.accentSoft}, #ffffff)` }}>
          <div className="gw-role-hero-main">
            <div className="gw-role-icon-wrap" style={{ backgroundColor: config.accent }}>
              <i className={`bi ${config.icon}`} />
            </div>
            <div>
              <h2 className="gw-role-title">{title}</h2>
              <p className="gw-role-subtitle">{subtitle}</p>
            </div>
          </div>
          <div className="gw-role-hero-actions">
            {nextCase ? (
              <Link href={`/town-planning/gunthewari/case/${encodeURIComponent(nextCase.applicationNo)}`} className="btn btn-primary btn-sm">
                {L.openNextCase}
              </Link>
            ) : (
              <button type="button" className="btn btn-outline-secondary btn-sm" disabled>{L.noPendingCase}</button>
            )}
            <Link href="/town-planning/gunthewari/queue" className="btn btn-outline-secondary btn-sm">{L.allRoleDesks}</Link>
          </div>
        </section>

        <section className="gw-role-switch" aria-label="Role switch">
          {ROLE_NAV.map((item) => {
            const isActive = item.key === routeRole
            return (
              <Link
                key={item.key}
                href={`/town-planning/gunthewari/role/${item.key}`}
                className={`gw-role-switch-chip${isActive ? ' active' : ''}`}
                style={isActive ? { borderColor: config.accent, color: config.accent, backgroundColor: config.accentSoft } : undefined}
              >
                <i className={`bi ${item.icon}`} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </section>

        <div className="gw-role-kpi-grid">
          <div className="erp-card gw-role-kpi" style={{ borderTopColor: config.accent }}>
            <small>{L.totalCases}</small>
            <div className="gw-role-kpi-value">{roleScoped.length}</div>
          </div>
          <div className="erp-card gw-role-kpi" style={{ borderTopColor: config.accent }}>
            <small>{L.urgentCases}</small>
            <div className="gw-role-kpi-value">{urgentCount}</div>
          </div>
          <div className="erp-card gw-role-kpi" style={{ borderTopColor: config.accent }}>
            <small>{L.avgPending}</small>
            <div className="gw-role-kpi-value">{avgDays}</div>
          </div>
        </div>

        <div className="erp-card gw-role-action-card" style={{ marginBottom: '1rem', borderColor: `${config.accent}44` }}>
          <h5>{L.roleActions}</h5>
          <div className="gw-role-action-list">
            {config.actions.map((action) => (
              <span key={action} className="gw-role-action-pill" style={{ background: `${config.accent}14`, color: config.accent, borderColor: `${config.accent}55` }}>
                <i className="bi bi-check2-circle" />
                {action}
              </span>
            ))}
          </div>
        </div>

        {loading && (
          <div className="erp-card gw-role-empty">
            <div className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
            <span>{L.loading}</span>
          </div>
        )}

        {!loading && (
          <>
            {roleScoped.length === 0 && (
              <div className="erp-card gw-role-empty" style={{ marginBottom: '1rem' }}>
                <i className={`bi ${config.icon}`} style={{ color: config.accent }} />
                <div>
                  <strong>{L.noCases}</strong>
                  <p>{L.noCasesDesc}</p>
                </div>
              </div>
            )}

            <div className="gw-role-columns">
              {config.statuses.map((status) => {
                const cases = statusGroups[status] ?? []
                return (
                <div key={status} className="erp-card gw-role-column" style={{ borderTopColor: config.accent }}>
                  <h5>{formatStatus(status)} ({cases.length})</h5>
                  <div className="gw-role-case-list">
                    {cases.map((row) => (
                      <Link
                        key={row.applicationNo}
                        href={`/town-planning/gunthewari/case/${encodeURIComponent(row.applicationNo)}`}
                        className="gw-role-case-link"
                      >
                        <article className="gw-role-case" style={{ borderColor: `${config.accent}2e` }}>
                          <div className="gw-role-case-top">
                            <strong>{row.applicationNo}</strong>
                            <small>{row.daysPending}d</small>
                          </div>
                          <p>{row.applicantName}</p>
                          <div className="gw-role-case-meta">Ward {row.ward} • {row.village}</div>
                        </article>
                      </Link>
                    ))}
                    {cases.length === 0 && <p className="gw-role-column-empty">No cases.</p>}
                  </div>
                </div>
              )})}
            </div>

            <div className="dash-filters gw-role-filter-wrap">
              <div className="dash-filter-group">
                <label className="dash-filter-label">{L.status}</label>
                <select className="dash-filter-input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  {statuses.map((status) => (
                    <option key={status} value={status}>{status === 'ALL' ? (lang === 'mr' ? 'सर्व' : 'All') : formatStatus(status)}</option>
                  ))}
                </select>
              </div>
              <div className="dash-filter-group dash-filter-search" style={{ minWidth: 240 }}>
                <label className="dash-filter-label">{L.search}</label>
                <div className="dash-filter-search-wrap">
                  <i className="bi bi-search dash-filter-search-icon" />
                  <input
                    className="dash-filter-input"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={L.searchPh}
                  />
                </div>
              </div>
              <div className="dash-filter-actions">
                <button type="button" className="dash-filter-btn-reset" onClick={() => { setSearch(''); setStatusFilter('ALL') }}>
                  {L.reset}
                </button>
              </div>
            </div>

            <div className="erp-card gw-role-table-card" style={{ marginTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <strong>{filtered.length} {L.cases}</strong>
                <Link href="/town-planning/gunthewari/queue" className="btn btn-outline-secondary btn-sm">
                  {L.viewAllQueue}
                </Link>
              </div>
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead>
                    <tr>
                      <th>Application No.</th>
                      <th>Applicant</th>
                      <th>Ward</th>
                      <th>Village</th>
                      <th>Survey/Gat</th>
                      <th>Status</th>
                      <th>Pending With</th>
                      <th>Days</th>
                      <th>{L.action}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map((row) => (
                      <tr key={row.applicationNo}>
                        <td>{row.applicationNo}</td>
                        <td>{row.applicantName}</td>
                        <td>{row.ward}</td>
                        <td>{row.village}</td>
                        <td>{appSurveyOrGat(row)}</td>
                        <td><StatusBadge status={row.status} /></td>
                        <td>{row.pendingWithOfficer}</td>
                        <td>{row.daysPending}</td>
                        <td>
                          <Link href={`/town-planning/gunthewari/case/${encodeURIComponent(row.applicationNo)}`} className="btn btn-outline-primary btn-sm">
                            {L.openWorkspace}
                          </Link>
                        </td>
                      </tr>
                    ))}
                    {paged.length === 0 && (
                      <tr>
                        <td colSpan={9} className="text-center text-muted" style={{ padding: '1.25rem' }}>
                          {L.noFilteredRows}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button className="btn btn-outline-secondary btn-sm" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Prev</button>
                <span style={{ alignSelf: 'center', fontSize: '0.82rem' }}>Page {page} / {totalPages}</span>
                <button className="btn btn-outline-secondary btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>Next</button>
              </div>
            </div>
          </>
        )}
        </div>
      </main>
    </div>
  )
}
