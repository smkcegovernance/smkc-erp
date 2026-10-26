'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import { useLanguage } from '@/app/lib/i18n/LanguageContext'

type DesignationRow = {
  serialNo: number
  ruleDepartment: string
  designation: string
  gradeService: string
  appointmentMethod: string
}

export default function DesignationsPage() {
  const { lang, T } = useLanguage()
  const mr = lang === 'mr'
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [search, setSearch] = useState('')

  const rows = useMemo<DesignationRow[]>(() => {
    const q = search.trim().toLowerCase()
    if (!q) return []
    return []
  }, [search])

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey="central-establishment-cell" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((o) => !o)} />
      <main className="erp-main">
        <nav className="dash-breadcrumb" aria-label="Breadcrumb">
          <Link href="/" className="dash-breadcrumb-home"><i className="bi bi-house-door-fill" aria-hidden="true" /> {T.nav.home}</Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <Link href="/central-establishment-cell/dashboard" className="dash-breadcrumb-home">{mr ? 'मध्यवर्ती आस्थापना कक्ष' : 'Central Establishment Cell'}</Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <span className="dash-breadcrumb-current">{mr ? 'पदनाम / कॅडर' : 'Designations / Cadre'}</span>
        </nav>

        <div className="dash-dept-header">
          <button type="button" className="dept-sidebar-toggle-btn" onClick={() => setSidebarOpen((o) => !o)} aria-label={sidebarOpen ? T.nav.closeSidebar : T.nav.openSidebar}>
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
          </button>
          <div className="dash-dept-info">
            <h1 className="dash-dept-title">{mr ? 'सेवा नियम पदनाम' : 'Service Rule Designations'}</h1>
            <p className="dash-dept-desc">{mr ? 'सध्याच्या LIVE PMS/EMS डेटामधून पदनाम मास्टर उपलब्ध नाही. डेटा उपलब्ध झाल्यावर हे दृश्य स्वतःच भरेल.' : 'The live PMS/EMS data source does not publish a designation master yet. This section will populate automatically when the backend exposes it.'}</p>
          </div>
        </div>

        <div className="dash-filters" role="search" aria-label="Designation search">
          <div className="dash-filter-group dash-filter-search" style={{ flex: 1, minWidth: 280 }}>
            <label htmlFor="desig-search" className="dash-filter-label">{mr ? 'शोधा' : 'Search'}</label>
            <div className="dash-filter-search-wrap">
              <i className="bi bi-search dash-filter-search-icon" aria-hidden="true" />
              <input id="desig-search" className="dash-filter-input" placeholder={mr ? 'क्रमांक, पदनाम, विभाग...' : 'Serial, designation, department...'} value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="alert alert-warning border-0 shadow-sm" role="alert">
          {mr ? 'LIVE पदनाम डेटा आत्ता उपलब्ध नाही. हे दृश्य फक्त रिअल डेटा येताच भरेल.' : 'Live designation data is not currently available. This screen will only show real backend data once the master is exposed.'}
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center">
            <strong>{mr ? 'पदनाम नोंदी' : 'Designation Records'}</strong>
            <span className="badge text-bg-light">{rows.length}</span>
          </div>
          <div className="card-body">
            <div className="alert alert-light border mb-0" role="status">
              {mr ? 'सध्याच्या LIVE डेटामधून पदनाम नोंदी उपलब्ध नाहीत.' : 'No designation rows are available from the current live data source.'}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}