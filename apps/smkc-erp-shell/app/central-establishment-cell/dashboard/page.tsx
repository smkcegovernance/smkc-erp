'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import { useLanguage } from '@/app/lib/i18n/LanguageContext'

type StrengthRow = {
  department: string
  sanctioned: number
  filled: number
  working: number
  permanent: number
  contractual: number
  substitute: number
  other: number
}

const defaultSummary = {
  totalEmployees: 0,
  permanentEmployees: 0,
  contractualEmployees: 0,
  substituteEmployees: 0,
  otherEmployees: 0,
  activeDepartments: 0,
  operationalUnits: 0,
  officialDesignations: 0,
}

const asNumber = (value: unknown, fallback: number) => {
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : fallback
}

const readNumber = (obj: Record<string, unknown>, keys: string[], fallback: number) => {
  for (const key of keys) {
    const value = obj[key]
    const numeric = Number(value)
    if (Number.isFinite(numeric)) return numeric
  }
  return fallback
}

const readString = (obj: Record<string, unknown>, keys: string[], fallback = '') => {
  for (const key of keys) {
    const value = obj[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
  }
  return fallback
}

export default function CentralEstablishmentCellDashboard() {
  const { T, lang } = useLanguage()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [search, setSearch] = useState('')
  const [summary, setSummary] = useState(defaultSummary)
  const [departmentRows, setDepartmentRows] = useState<StrengthRow[]>([])

  useEffect(() => {
    let active = true

    const load = async () => {
      try {
        const [summaryRes, strengthRes] = await Promise.all([
          fetch('/api/central-establishment-cell/dashboard', { cache: 'no-store' }),
          fetch('/api/central-establishment-cell/department-strength', { cache: 'no-store' }),
        ])

        const summaryPayload = await summaryRes.json().catch(() => null)
        const strengthPayload = await strengthRes.json().catch(() => null)
        if (!active) return

        const next = (summaryPayload?.data ?? summaryPayload ?? {}) as Record<string, unknown>
        setSummary({
          totalEmployees: readNumber(next, ['totalEmployees', 'TotalEmployees'], defaultSummary.totalEmployees),
          permanentEmployees: readNumber(next, ['permanentEmployees', 'PermanentEmployees'], defaultSummary.permanentEmployees),
          contractualEmployees: readNumber(next, ['contractualEmployees', 'ContractualEmployees'], defaultSummary.contractualEmployees),
          substituteEmployees: readNumber(next, ['substituteEmployees', 'SubstituteEmployees'], defaultSummary.substituteEmployees),
          otherEmployees: readNumber(next, ['otherEmployees', 'OtherEmployees'], defaultSummary.otherEmployees),
          activeDepartments: readNumber(next, ['activeDepartments', 'ActiveDepartments'], defaultSummary.activeDepartments),
          operationalUnits: readNumber(next, ['operationalUnits', 'OperationalUnits'], defaultSummary.operationalUnits),
          officialDesignations: readNumber(next, ['officialDesignations', 'OfficialDesignations'], defaultSummary.officialDesignations),
        })

        const rawRows = Array.isArray(strengthPayload?.data)
          ? strengthPayload.data
          : Array.isArray(strengthPayload)
            ? strengthPayload
            : []

        const mappedRows: StrengthRow[] = rawRows
          .map((row: unknown) => {
            const obj = row && typeof row === 'object' ? (row as Record<string, unknown>) : {}
            const sanctioned = readNumber(obj, ['sanctioned', 'Sanctioned'], 0)
            const filled = readNumber(obj, ['filled', 'Filled'], 0)
            const working = readNumber(obj, ['working', 'Working'], filled)

            return {
              department: readString(obj, ['department', 'Department'], 'Unassigned Department'),
              sanctioned,
              filled,
              working,
              permanent: readNumber(obj, ['permanent', 'Permanent'], 0),
              contractual: readNumber(obj, ['contractual', 'Contractual'], 0),
              substitute: readNumber(obj, ['substitute', 'Substitute'], 0),
              other: readNumber(obj, ['other', 'Other'], 0),
            }
          })
          .filter((row: StrengthRow) => !!row.department)

        setDepartmentRows(mappedRows)
      } catch {
        setSummary(defaultSummary)
        setDepartmentRows([])
      }
    }

    load()
    return () => {
      active = false
    }
  }, [])

  const filteredDepartments = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return departmentRows
    return departmentRows.filter((row) => row.department.toLowerCase().includes(query))
  }, [search, departmentRows])

  const mr = lang === 'mr'
  const totalEmployees = asNumber(summary.totalEmployees, defaultSummary.totalEmployees)
  const permanentEmployees = asNumber(summary.permanentEmployees, defaultSummary.permanentEmployees)
  const contractualEmployees = asNumber(summary.contractualEmployees, defaultSummary.contractualEmployees)
  const substituteEmployees = asNumber(summary.substituteEmployees, defaultSummary.substituteEmployees)
  const otherEmployees = asNumber(summary.otherEmployees, defaultSummary.otherEmployees)

  const mixTotal = Math.max(totalEmployees, permanentEmployees + contractualEmployees + substituteEmployees + otherEmployees)
  const percentOf = (count: number) => (mixTotal > 0 ? (count / mixTotal) * 100 : 0)

  const employmentMix = [
    { label: 'Permanent Employee', count: permanentEmployees, percent: percentOf(permanentEmployees), color: '#0d6efd' },
    { label: 'Contractual / Honorarium', count: contractualEmployees, percent: percentOf(contractualEmployees), color: '#198754' },
    { label: 'Substitute Employee', count: substituteEmployees, percent: percentOf(substituteEmployees), color: '#ff9f1c' },
    { label: 'Other Categories', count: otherEmployees, percent: percentOf(otherEmployees), color: '#6f42c1' },
  ]

  const stats = [
    { label: 'Total Employees', value: totalEmployees.toLocaleString('en-IN'), icon: 'bi-people-fill', color: '#0d6efd', note: 'Across baseline workforce' },
    { label: 'Permanent', value: permanentEmployees.toLocaleString('en-IN'), icon: 'bi-person-check-fill', color: '#198754', note: 'Regular sanctioned posts' },
    { label: 'Contractual / Honorarium', value: contractualEmployees.toLocaleString('en-IN'), icon: 'bi-person-workspace', color: '#f59e0b', note: 'Temporary staffing' },
    { label: 'Substitute', value: substituteEmployees.toLocaleString('en-IN'), icon: 'bi-arrow-repeat', color: '#6c757d', note: 'Leave and deputation coverage' },
    { label: 'Planning Departments', value: asNumber(summary.activeDepartments, defaultSummary.activeDepartments).toLocaleString('en-IN'), icon: 'bi-building-fill', color: '#6f42c1', note: 'Planning baseline count' },
    { label: 'Operational Units', value: asNumber(summary.operationalUnits, defaultSummary.operationalUnits).toLocaleString('en-IN'), icon: 'bi-diagram-2-fill', color: '#0a58ca', note: 'Order 549/2026 units' },
    { label: 'Official Designations', value: asNumber(summary.officialDesignations, defaultSummary.officialDesignations).toLocaleString('en-IN'), icon: 'bi-diagram-3-fill', color: '#0dcaf0', note: 'Role positions mapped' },
  ]

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey="central-establishment-cell" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} />

      <main className="erp-main">
        <nav className="dash-breadcrumb" aria-label="Breadcrumb">
          <Link href="/" className="dash-breadcrumb-home">
            <i className="bi bi-house-door-fill" aria-hidden="true" /> {T.nav.home}
          </Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <span className="dash-breadcrumb-current">{mr ? 'मध्यवर्ती आस्थापना कक्ष' : 'Central Establishment Cell'}</span>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <span className="dash-breadcrumb-current">{T.nav.dashboard}</span>
        </nav>

        <div className="dash-dept-header">
          <button
            type="button"
            className="dept-sidebar-toggle-btn"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
            aria-expanded={sidebarOpen}
          >
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} aria-hidden="true" />
          </button>
          <div className="dash-dept-icon" style={{ background: 'rgba(13, 110, 253, 0.1)', color: '#0d6efd' }} aria-hidden="true">
            <i className="bi bi-diagram-3-fill" />
          </div>
          <div className="dash-dept-info">
            <h1 className="dash-dept-title">{mr ? 'मध्यवर्ती आस्थापना कक्ष' : 'Central Establishment Cell'}</h1>
            <p className="dash-dept-desc">{mr ? 'विभागनिहाय मंजूर पदे, भरलेली पदे, कार्यरत कर्मचारी व रिक्त पदे (मॅनपॉवर फोकस).' : 'Manpower dashboard with sanctioned, filled, working and vacancy figures by department.'}</p>
          </div>
          <div className="dash-role-badge" aria-label="Role badge">
            <i className="bi bi-person-badge-fill" aria-hidden="true" />
            <span>OPERATOR</span>
          </div>
        </div>

        <div className="dash-filters" role="search" aria-label="Dashboard filters">
          <div className="dash-filter-group dash-filter-search" style={{ flex: 1, minWidth: 240 }}>
            <label htmlFor="dept-search" className="dash-filter-label">Department Search</label>
            <div className="dash-filter-search-wrap">
              <i className="bi bi-search dash-filter-search-icon" aria-hidden="true" />
              <input
                id="dept-search"
                type="search"
                className="dash-filter-input"
                placeholder="Search manpower department..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="dash-filter-actions">
            <button type="button" className="dash-filter-btn-apply">
              <i className="bi bi-funnel-fill" aria-hidden="true" /> Apply
            </button>
            <button type="button" className="dash-filter-btn-reset" onClick={() => setSearch('')}>
              <i className="bi bi-x-circle" aria-hidden="true" /> Reset
            </button>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2 mb-3">
          <span className="badge rounded-pill px-3 py-2 text-bg-primary-subtle text-primary" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
            <i className="bi bi-people-fill me-2" aria-hidden="true" /> Workforce: {totalEmployees.toLocaleString('en-IN')}
          </span>
          <span className="badge rounded-pill px-3 py-2 text-bg-success-subtle text-success" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
            <i className="bi bi-person-check-fill me-2" aria-hidden="true" /> Permanent: {permanentEmployees.toLocaleString('en-IN')}
          </span>
          <span className="badge rounded-pill px-3 py-2 text-bg-warning-subtle text-warning" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
            <i className="bi bi-person-workspace me-2" aria-hidden="true" /> Contractual: {contractualEmployees.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="dash-stats-grid" aria-label="Establishment key metrics">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="dash-stat-card"
              style={{
                minHeight: 148,
                border: '1px solid rgba(15, 23, 42, 0.05)',
                boxShadow: '0 10px 22px rgba(15, 23, 42, 0.05)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                cursor: 'default',
              }}
            >
              <div className="dash-stat-icon-wrap" style={{ background: `${stat.color}18`, color: stat.color }} aria-hidden="true">
                <i className={`bi ${stat.icon}`} />
              </div>
              <div className="dash-stat-body">
                <span className="dash-stat-value">{stat.value}</span>
                <span className="dash-stat-label">{stat.label}</span>
                <span className="dash-stat-trend neutral" style={{ marginTop: 4 }}>{stat.note}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="row g-3 mb-4">
          <div className="col-xl-8">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center">
                <h2 className="h5 mb-0" style={{ color: '#2c3e50' }}>Department-wise Manpower Snapshot</h2>
                <span className="badge text-bg-light text-secondary">{filteredDepartments.length} departments</span>
              </div>
              <div className="card-body pt-0">
                {filteredDepartments.length === 0 ? (
                  <div className="alert alert-light border mb-0" role="status">
                    Live department manpower data is currently unavailable.
                  </div>
                ) : (
                  <div className="row g-3">
                    {filteredDepartments.map((row) => (
                      <div className="col-md-6 col-xl-4" key={row.department}>
                        <div
                          className="card h-100 border-0"
                          style={{
                            background: '#ffffff',
                            boxShadow: '0 8px 18px rgba(15, 23, 42, 0.06)',
                            borderLeft: '3px solid #0d6efd',
                            borderRadius: 12,
                            minHeight: 168,
                            transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                          }}
                        >
                          <div className="card-body py-3">
                            <div className="fw-bold text-dark mb-2" style={{ fontSize: '0.92rem', lineHeight: 1.25, minHeight: '2.2rem' }}>{row.department}</div>
                            <div className="d-flex flex-wrap gap-2 mb-2">
                              <span className="badge rounded-pill text-bg-primary-subtle text-primary">Sanctioned {row.sanctioned}</span>
                              <span className="badge rounded-pill text-bg-success-subtle text-success">Filled {row.filled}</span>
                              <span className="badge rounded-pill text-bg-info-subtle text-info">Working {row.working}</span>
                            </div>
                            <div className="small text-secondary mb-1">Vacant: <strong className="text-dark">{Math.max(row.sanctioned - row.filled, 0)}</strong></div>
                            <div className="small text-secondary">Perm {row.permanent} | Contract {row.contractual} | Substitute {row.substitute} | Other {row.other}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-xl-4">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-header bg-white border-0 py-3">
                <h2 className="h5 mb-0" style={{ color: '#2c3e50' }}>Workforce Baseline Mix</h2>
              </div>
              <div className="card-body">
                {employmentMix.map((item) => (
                  <div key={item.label} className="mb-3" style={{ padding: '0.75rem 0.8rem', borderRadius: 12, background: 'rgba(13, 110, 253, 0.03)' }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="small fw-semibold text-secondary">{item.label}</span>
                      <span className="small fw-bold text-dark">{item.percent.toFixed(1)}%</span>
                    </div>
                    <div className="progress" style={{ height: 10, borderRadius: 999, background: '#e9edf5' }}>
                      <div
                        className="progress-bar"
                        role="progressbar"
                        style={{ width: `${item.percent}%`, background: `linear-gradient(90deg, ${item.color}, #73a6ff)` }}
                        aria-valuenow={item.percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      />
                    </div>
                    <div className="text-end small text-muted mt-1">{item.count} employees</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white border-0 py-3">
            <h2 className="h5 mb-0" style={{ color: '#2c3e50' }}>Quick Measures</h2>
          </div>
          <div className="card-body">
            <div className="d-flex flex-wrap gap-2">
              <Link href="/central-establishment-cell/employee-directory" className="btn btn-outline-primary btn-sm">
                <i className="bi bi-people-fill me-2" aria-hidden="true" /> Employee Directory
              </Link>
              <Link href="/central-establishment-cell/officer-hierarchy" className="btn btn-outline-secondary btn-sm">
                <i className="bi bi-diagram-3-fill me-2" aria-hidden="true" /> Officer Hierarchy
              </Link>
              <Link href="/central-establishment-cell/department-strength" className="btn btn-outline-secondary btn-sm">
                <i className="bi bi-building-fill me-2" aria-hidden="true" /> Department Strength
              </Link>
              <Link href="/central-establishment-cell/postings" className="btn btn-outline-secondary btn-sm">
                <i className="bi bi-briefcase-fill me-2" aria-hidden="true" /> Postings &amp; Charges
              </Link>
              <Link href="/central-establishment-cell/designations" className="btn btn-outline-secondary btn-sm">
                <i className="bi bi-diagram-3-fill me-2" aria-hidden="true" /> Designations / Cadre
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
