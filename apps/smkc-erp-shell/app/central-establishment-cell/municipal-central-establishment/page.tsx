'use client'

import Link from 'next/link'
import { useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import { useLanguage } from '@/app/lib/i18n/LanguageContext'

export default function MunicipalCentralEstablishmentPage() {
  const { lang, T } = useLanguage()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const mr = lang === 'mr'

  const stats = [
    { label: mr ? 'एकूण कर्मचारी' : 'Total Employees', value: '2,108', icon: 'bi-people-fill', tone: 'primary' },
    { label: mr ? 'कायम' : 'Permanent', value: '1,219', icon: 'bi-person-check-fill', tone: 'success' },
    { label: mr ? 'मानधन / ठेकेदार' : 'Contractual/Honorarium', value: '646', icon: 'bi-file-earmark-person-fill', tone: 'warning' },
    { label: mr ? 'बदली' : 'Substitute', value: '162', icon: 'bi-arrow-repeat', tone: 'secondary' },
    { label: mr ? 'विभाग' : 'Departments', value: '45', icon: 'bi-building-fill', tone: 'info' },
    { label: mr ? 'अधिकारी पदे' : 'Official Designations', value: '148', icon: 'bi-diagram-3-fill', tone: 'dark' },
  ]

  const quickActions = [
    { label: mr ? 'कर्मचारी सूची' : 'Employee Directory', href: '/central-establishment-cell/employee-directory', icon: 'bi-person-lines-fill' },
    { label: mr ? 'अधिकारी व पदानुक्रम' : 'Officers & Hierarchy', href: '/central-establishment-cell/officer-hierarchy', icon: 'bi-diagram-3-fill' },
    { label: mr ? 'विभाग' : 'Departments', href: '/central-establishment-cell/department-strength', icon: 'bi-bank2' },
    { label: mr ? 'पदनाम / कॅडर' : 'Designations / Cadre', href: '/central-establishment-cell/designations', icon: 'bi-list-ol' },
    { label: mr ? 'पोस्टिंग व अतिरिक्त काम' : 'Postings & Charges', href: '/central-establishment-cell/postings', icon: 'bi-briefcase-fill' },
    { label: mr ? 'ऑर्डर रजिस्टर' : 'Order Register', href: '/central-establishment-cell/order-register', icon: 'bi-journal-text' },
  ]

  const workflowCards = [
    { title: mr ? 'कर्मचारी व्यवस्थापन' : 'Employee Management', text: mr ? 'पद, विभाग, व्यावसायिक श्रेणी, पोस्टिंग आणि अतिरिक्त कार्यांची दृश्यता.' : 'Track appointment, posting, role, additional charge, and integration status.' },
    { title: mr ? 'अधिकारी पदानुक्रम' : 'Officer Hierarchy', text: mr ? 'प्रमुख अधिकारी, नियंत्रण अधिकारी, विभाग प्रमुख आणि कार्यालय प्रमुख यांचा संरचना.' : 'Map controlling officers, heads, office leads and reporting structure.' },
    { title: mr ? 'विभाग मॅनपॉवर' : 'Department Manpower', text: mr ? 'अनियुक्त, प्रलंबित, स्वीकृत आणि कार्यरत कर्मचारी संख्या.' : 'View sanctioned strength, current working strength and staffing gaps.' },
    { title: mr ? 'ऑर्गनायझेशन चार्ट' : 'Organization Chart', text: mr ? 'संकल्पित आणि सध्याच्या कार्यरत संरचनेचे दृश्य चार्ट.' : 'Compare sanctioned and current operational hierarchy.' },
  ]

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey="central-establishment-cell" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((o) => !o)} />

      <main className="erp-main">
        <nav className="dash-breadcrumb" aria-label="Breadcrumb">
          <Link href="/" className="dash-breadcrumb-home">
            <i className="bi bi-house-door-fill" aria-hidden="true" /> {T.nav.home}
          </Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <span className="dash-breadcrumb-current">
            {mr ? 'मध्यवर्ती आस्थापना कक्ष' : 'Central Establishment Cell'}
          </span>
        </nav>

        <div className="erp-page-header">
          <div className="erp-page-header-text">
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="dept-sidebar-toggle-btn"
                onClick={() => setSidebarOpen((o) => !o)}
                aria-label={sidebarOpen ? T.nav.closeSidebar : T.nav.openSidebar}
              >
                <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
              </button>
              <h1 className="erp-page-title mb-0">
                {mr ? 'मध्यवर्ती आस्थापना कक्ष' : 'Central Establishment Cell'}
              </h1>
            </div>
            <p className="erp-page-subtitle mb-0">
              {mr ? 'कर्मचारी व्यवस्थापन प्रणाली (EMS) UI/UX पहिला टप्पा' : 'Employee Management System (EMS) – Phase 1 UI/UX foundation'}
            </p>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-secondary-subtle text-secondary border border-secondary-subtle">
              {mr ? 'मॉड्यूल' : 'Module'}
            </span>
          </div>
        </div>

        <div className="row g-3 mb-4">
          {stats.map((stat) => (
            <div className="col-xl-2 col-lg-3 col-md-4 col-sm-6" key={stat.label}>
              <div className="card h-100 border-0 shadow-sm">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className={`badge bg-${stat.tone} bg-opacity-10 text-${stat.tone}`}>
                      <i className={`bi ${stat.icon}`} aria-hidden="true" />
                    </span>
                  </div>
                  <div className="fw-bold fs-4">{stat.value}</div>
                  <div className="small text-secondary">{stat.label}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white border-0 py-3">
            <strong>{mr ? 'त्वरित कृती' : 'Quick Actions'}</strong>
          </div>
          <div className="card-body">
            <div className="row g-3">
              {quickActions.map((action) => (
                <div className="col-lg-4 col-md-6" key={action.label}>
                  <Link href={action.href} className="btn btn-outline-primary w-100 text-start d-flex align-items-center gap-2 justify-content-between">
                    <span>
                      <i className={`bi ${action.icon}`} aria-hidden="true" />
                      <span className="ms-2">{action.label}</span>
                    </span>
                    <i className="bi bi-arrow-right-short" aria-hidden="true" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="row g-3">
          {workflowCards.map((card) => (
            <div className="col-lg-6" key={card.title}>
              <div className="card h-100 border-0 shadow-sm">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h3 className="h5 mb-0">{card.title}</h3>
                    <i className="bi bi-chevron-right text-muted" aria-hidden="true" />
                  </div>
                  <p className="text-secondary mb-0">{card.text}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
