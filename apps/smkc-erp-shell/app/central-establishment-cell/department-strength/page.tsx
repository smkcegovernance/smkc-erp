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

export default function DepartmentStrengthPage() {
  const { lang, T } = useLanguage()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [search, setSearch] = useState('')
  const [strengthRows, setStrengthRows] = useState<StrengthRow[]>([])
  const mr = lang === 'mr'

  useEffect(() => {
    let active = true

    const load = async () => {
      try {
        const res = await fetch('/api/central-establishment-cell/department-strength', { cache: 'no-store' })
        const payload = await res.json()
        if (!active) return

        const rows = Array.isArray(payload?.data) ? payload.data : []
        setStrengthRows(rows)
      } catch {
        setStrengthRows([])
      }
    }

    load()
    return () => {
      active = false
    }
  }, [])

  const totalSanctioned = useMemo(() => strengthRows.reduce((sum, row) => sum + Number(row.sanctioned || 0), 0), [strengthRows])
  const totalFilled = useMemo(() => strengthRows.reduce((sum, row) => sum + Number(row.filled || 0), 0), [strengthRows])
  const totalWorking = useMemo(() => strengthRows.reduce((sum, row) => sum + Number(row.working || 0), 0), [strengthRows])

  const filteredUnits = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return strengthRows
    return strengthRows.filter((row) => row.department.toLowerCase().includes(q))
  }, [search, strengthRows])

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey="central-establishment-cell" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((o) => !o)} />

      <main className="erp-main">
        <nav className="dash-breadcrumb" aria-label="Breadcrumb">
          <Link href="/" className="dash-breadcrumb-home">
            <i className="bi bi-house-door-fill" aria-hidden="true" /> {T.nav.home}
          </Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <Link href="/central-establishment-cell/dashboard" className="dash-breadcrumb-home">
            {mr ? 'मध्यवर्ती आस्थापना कक्ष' : 'Central Establishment Cell'}
          </Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <span className="dash-breadcrumb-current">{mr ? 'विभाग संरचना' : 'Department Strength'}</span>
        </nav>

        <div className="dash-dept-header">
          <button
            type="button"
            className="dept-sidebar-toggle-btn"
            onClick={() => setSidebarOpen((o) => !o)}
            aria-label={sidebarOpen ? T.nav.closeSidebar : T.nav.openSidebar}
          >
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
          </button>

          <div className="dash-dept-info">
            <h1 className="dash-dept-title">{mr ? 'विभाग सामर्थ्य' : 'Department Strength'}</h1>
            <p className="dash-dept-desc">
              {mr ? 'सध्याच्या PMS/EMS डेटामधून विभागनिहाय पदे आणि भरती माहिती.' : 'Live department staffing data from the PMS/EMS source.'}
            </p>
          </div>
        </div>

        <div className="dash-stats-grid" style={{ marginBottom: '1.25rem' }}>
          <div className="dash-stat-card">
            <div className="dash-stat-body">
              <span className="dash-stat-value">{strengthRows.length}</span>
              <span className="dash-stat-label">{mr ? 'विभाग' : 'Departments'}</span>
            </div>
          </div>
          <div className="dash-stat-card">
            <div className="dash-stat-body">
              <span className="dash-stat-value">{totalSanctioned}</span>
              <span className="dash-stat-label">{mr ? 'मंजूर पदे' : 'Sanctioned Posts'}</span>
            </div>
          </div>
          <div className="dash-stat-card">
            <div className="dash-stat-body">
              <span className="dash-stat-value">{totalWorking}</span>
              <span className="dash-stat-label">{mr ? 'कार्यरत' : 'Working'}</span>
            </div>
          </div>
        </div>

        <div className="dash-filters" role="search" aria-label="Department strength search">
          <div className="dash-filter-group dash-filter-search" style={{ flex: 1, minWidth: 280 }}>
            <label htmlFor="dept-hierarchy-search" className="dash-filter-label">
              {mr ? 'शोधा' : 'Search'}
            </label>
            <div className="dash-filter-search-wrap">
              <i className="bi bi-search dash-filter-search-icon" aria-hidden="true" />
              <input
                id="dept-hierarchy-search"
                className="dash-filter-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={mr ? 'विभाग नाव...' : 'Department name...'}
              />
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center">
            <strong>{mr ? 'विभाग सामर्थ्य सारांश' : 'Department Strength Summary'}</strong>
            <span className="badge text-bg-light">{filteredUnits.length} {mr ? 'विभाग' : 'departments'}</span>
          </div>
          <div className="card-body">
            {filteredUnits.length === 0 ? (
              <div className="alert alert-light border mb-0" role="status">
                {mr ? 'सध्याच्या PMS/EMS डेटामधून विभाग सामर्थ्य डेटा उपलब्ध नाही.' : 'No department strength data is available from the live PMS/EMS source.'}
              </div>
            ) : (
              <div className="row g-3">
                {filteredUnits.map((row, index) => (
                  <div className="col-xl-4 col-md-6" key={`${row.department}-${index}`}>
                    <article className="card h-100 border-0" style={{ boxShadow: '0 8px 18px rgba(15, 23, 42, 0.06)', borderLeft: '3px solid #0d6efd', borderRadius: 12 }}>
                      <div className="card-body">
                        <div className="d-flex justify-content-between align-items-start mb-2">
                          <span className="badge rounded-pill text-bg-primary">{mr ? 'विभाग' : 'Dept'}</span>
                          <span className="badge rounded-pill text-bg-light">{row.filled} {mr ? 'भरलेले' : 'filled'}</span>
                        </div>
                        <h2 className="h6 mb-2" style={{ minHeight: '2.2rem' }}>{row.department}</h2>
                        <div className="small text-secondary mb-1">{mr ? 'मंजूर पदे' : 'Sanctioned'}: <strong className="text-dark">{row.sanctioned}</strong></div>
                        <div className="small text-secondary mb-1">{mr ? 'कार्यरत' : 'Working'}: <strong className="text-dark">{row.working}</strong></div>
                        <div className="small text-secondary mb-1">{mr ? 'रिक्त' : 'Vacant'}: <strong className="text-dark">{Math.max(row.sanctioned - row.filled, 0)}</strong></div>
                        <div className="small text-secondary">{mr ? 'स्थायी / संविदा / इतर' : 'Permanent / Contractual / Other'}: <strong className="text-dark">{row.permanent} / {row.contractual} / {row.other}</strong></div>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
