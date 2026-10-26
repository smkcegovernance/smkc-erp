'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import { useLanguage } from '@/app/lib/i18n/LanguageContext'

const CONTROLLING_OFFICERS = [
  { designation: 'अतिरिक्त आयुक्त - 1', officer: 'श्री. राहुल रोकडे' },
  { designation: 'उप आयुक्त - सामान्य प्रशासन विभाग (मुख्यालय)', officer: 'श्रीमती अश्विनी पाटील' },
  { designation: 'उप आयुक्त - महापालिका कर (मालमत्ता कर व इतर) विभाग', officer: 'श्रीमती अश्विनी पाटील' },
  { designation: 'उप आयुक्त - मालमत्ता व्यवस्थापन विभाग', officer: 'श्री. पराग कोडगुले' },
  { designation: 'उप आयुक्त - घनकचरा व्यवस्थापन विभाग (संकलन/वाहतुक/प्रक्रिया)', officer: 'श्रीमती स्मृती पाटील' },
  { designation: 'उप आयुक्त', officer: 'श्रीमती विद्या पाटील' },
]

export default function OfficerHierarchyPage() {
  const { lang, T } = useLanguage()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [search, setSearch] = useState('')
  const [hierarchyRows, setHierarchyRows] = useState<Array<{ unitNo: number; department: string; role: string; designation: string; status: string; officer: string; contact: string }>>([])
  const mr = lang === 'mr'

  useEffect(() => {
    let active = true

    const load = async () => {
      try {
        const res = await fetch('/api/central-establishment-cell/officer-hierarchy', { cache: 'no-store' })
        const payload = await res.json()
        if (!active) return

        const rows = Array.isArray(payload?.data) ? payload.data : []
        setHierarchyRows(rows)
      } catch {
        setHierarchyRows([])
      }
    }

    load()
    return () => {
      active = false
    }
  }, [])

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return hierarchyRows
    return hierarchyRows.filter((row) =>
      [
        String(row.unitNo),
        row.department,
        row.role,
        row.designation,
        row.status,
        row.officer,
        row.contact,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q)
    )
  }, [search, hierarchyRows])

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
          <span className="dash-breadcrumb-current">{mr ? 'अधिकारी पदानुक्रम' : 'Officer Hierarchy'}</span>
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
            <h1 className="dash-dept-title">{mr ? 'अधिकारी व पदानुक्रम' : 'Officer & Hierarchy'}</h1>
            <p className="dash-dept-desc">
              {mr
                ? 'सध्याच्या PMS/EMS डेटा नुसार विभाग प्रमुख, कार्यालय प्रमुख आणि शाखा प्रमुख माहिती.'
                : 'Live hierarchy data from the PMS/EMS source with designation and contact details.'}
            </p>
          </div>
        </div>

        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white border-0 py-3">
            <strong>{mr ? 'नियंत्रण अधिकारी' : 'Controlling Officers'}</strong>
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead>
                  <tr>
                    <th style={{ minWidth: 280 }}>{mr ? 'पदनाम' : 'Designation'}</th>
                    <th>{mr ? 'अधिकारी' : 'Officer'}</th>
                  </tr>
                </thead>
                <tbody>
                  {CONTROLLING_OFFICERS.map((row) => (
                    <tr key={`${row.designation}-${row.officer}`}>
                      <td>{row.designation}</td>
                      <td>{row.officer}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="dash-filters" role="search" aria-label="Officer hierarchy search">
          <div className="dash-filter-group dash-filter-search" style={{ flex: 1, minWidth: 280 }}>
            <label htmlFor="officer-hierarchy-search" className="dash-filter-label">
              {mr ? 'शोधा' : 'Search'}
            </label>
            <div className="dash-filter-search-wrap">
              <i className="bi bi-search dash-filter-search-icon" aria-hidden="true" />
              <input
                id="officer-hierarchy-search"
                className="dash-filter-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={mr ? 'विभाग, अधिकारी, पदनाम...' : 'Department, officer, designation...'}
              />
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center">
            <strong>{mr ? 'विभाग/कार्यालय पदानुक्रम' : 'Department/Office Hierarchy'}</strong>
            <span className="badge text-bg-light">{filteredRows.length} {mr ? 'नोंदी' : 'records'}</span>
          </div>
          <div className="card-body">
            {filteredRows.length === 0 ? (
              <div className="alert alert-light border mb-0" role="status">
                {mr ? 'सध्याच्या PMS/EMS डेटामधून पदानुक्रम माहिती उपलब्ध नाही.' : 'No hierarchy data is available from the live PMS/EMS source.'}
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>{mr ? 'युनिट' : 'Unit'}</th>
                      <th>{mr ? 'विभाग / कार्यालय' : 'Department / Office'}</th>
                      <th>{mr ? 'भूमिका' : 'Role'}</th>
                      <th>{mr ? 'पदनाम' : 'Designation'}</th>
                      <th>{mr ? 'स्थिती' : 'Status'}</th>
                      <th>{mr ? 'अधिकारी' : 'Officer'}</th>
                      <th>{mr ? 'संपर्क' : 'Contact'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((row, index) => (
                      <tr key={`${row.unitNo}-${row.department}-${row.officer}-${index}`}>
                        <td>{row.unitNo}</td>
                        <td>{row.department}</td>
                        <td>{row.role}</td>
                        <td>{row.designation}</td>
                        <td>{row.status}</td>
                        <td>{row.officer}</td>
                        <td>{row.contact}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
