'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import { useLanguage } from '@/app/lib/i18n/LanguageContext'
import type { EmployeeDirectoryRow } from '../employeeActionShared'

export default function EmployeeDirectoryPage() {
  const { lang, T } = useLanguage()
  const mr = lang === 'mr'
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [search, setSearch] = useState('')
  const [employees, setEmployees] = useState<EmployeeDirectoryRow[]>([])

  useEffect(() => {
    let active = true

    const load = async () => {
      try {
        const url = search.trim()
          ? `/api/central-establishment-cell/employee-directory?q=${encodeURIComponent(search.trim())}`
          : '/api/central-establishment-cell/employee-directory'
        const res = await fetch(url, { cache: 'no-store' })
        const payload = await res.json()
        if (!active) return

        const rows = Array.isArray(payload?.data) ? payload.data : []
        setEmployees(rows)
      } catch {
        setEmployees([])
      }
    }

    load()
    return () => {
      active = false
    }
  }, [search])

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return employees
    return employees.filter((row) =>
      [row.employeeId, row.name, row.employmentType, row.parentDepartment, row.currentDepartment, row.designation]
        .join(' ')
        .toLowerCase()
        .includes(q)
    )
  }, [search, employees])

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey="central-establishment-cell" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((o) => !o)} />
      <main className="erp-main">
        <nav className="dash-breadcrumb" aria-label="Breadcrumb">
          <Link href="/" className="dash-breadcrumb-home"><i className="bi bi-house-door-fill" aria-hidden="true" /> {T.nav.home}</Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <Link href="/central-establishment-cell/dashboard" className="dash-breadcrumb-home">{mr ? 'मध्यवर्ती आस्थापना कक्ष' : 'Central Establishment Cell'}</Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <span className="dash-breadcrumb-current">{mr ? 'कर्मचारी सूची' : 'Employee Directory'}</span>
        </nav>

        <div className="dash-dept-header">
          <button type="button" className="dept-sidebar-toggle-btn" onClick={() => setSidebarOpen((o) => !o)} aria-label={sidebarOpen ? T.nav.closeSidebar : T.nav.openSidebar}>
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
          </button>
          <div className="dash-dept-info">
            <h1 className="dash-dept-title">{mr ? 'कर्मचारी मास्टर निर्देशिका' : 'Employee Master Directory'}</h1>
            <p className="dash-dept-desc">{mr ? 'येथे प्रत्येक कर्मचाऱ्याचे तपशील पाहा. बदल/असाईनमेंट साठी कर्मचारी तपशील पान उघडा.' : 'Use this directory to open each employee profile. Assignment changes are handled in the dedicated details page.'}</p>
          </div>
        </div>

        <div className="alert alert-info border-0 shadow-sm" role="alert">
          <strong>{mr ? 'डिरेक्टरी मोड' : 'Directory Mode'}:</strong> {mr ? 'ही स्क्रीन साधी ठेवली आहे. View Details वर क्लिक करून पूर्ण सेवा इतिहास आणि बदल फॉर्म वापरा.' : 'This screen is intentionally simple. Click View Details for full history and assignment forms.'}
        </div>

        <div className="dash-filters" role="search" aria-label="Employee search">
          <div className="dash-filter-group dash-filter-search" style={{ flex: 1, minWidth: 280 }}>
            <label htmlFor="emp-search" className="dash-filter-label">{mr ? 'शोधा' : 'Search'}</label>
            <div className="dash-filter-search-wrap">
              <i className="bi bi-search dash-filter-search-icon" aria-hidden="true" />
              <input id="emp-search" className="dash-filter-input" placeholder={mr ? 'नाव, आयडी, विभाग...' : 'Name, ID, department...'} value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center">
            <strong>{mr ? 'कर्मचारी नोंदी' : 'Employee Records'}</strong>
            <span className="badge text-bg-light">{rows.length} {mr ? 'नोंदी' : 'records'}</span>
          </div>
          <div className="card-body">
            {rows.length === 0 ? (
              <div className="alert alert-light border mb-0" role="status">
                {mr ? 'सध्याच्या PMS/EMS डेटामधून कुठलीही कर्मचारी नोंद प्राप्त झालेली नाही.' : 'No employee records were returned from the live PMS/EMS data source.'}
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>{mr ? 'नाव' : 'Name'}</th>
                      <th>{mr ? 'रोजगार प्रकार' : 'Employment Type'}</th>
                      <th>{mr ? 'मूळ विभाग' : 'Parent Department'}</th>
                      <th>{mr ? 'सध्याचा विभाग' : 'Current Department'}</th>
                      <th>{mr ? 'पदनाम' : 'Designation'}</th>
                      <th>{mr ? 'अतिरिक्त जबाबदारी' : 'Additional Charge'}</th>
                      <th>{mr ? 'स्थिती' : 'Status'}</th>
                      <th>{mr ? 'फंक्शन्स' : 'Functions'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.employeeId}>
                        <td>{row.employeeId}</td>
                        <td>{row.name}</td>
                        <td>{row.employmentType}</td>
                        <td>{row.parentDepartment}</td>
                        <td>{row.currentDepartment}</td>
                        <td>{row.designation}</td>
                        <td>{row.additionalCharge ?? '-'}</td>
                        <td><span className="badge text-bg-success">{row.status}</span></td>
                        <td>
                          <div className="d-flex gap-2 flex-wrap">
                            <Link href={`/central-establishment-cell/employee-directory/${encodeURIComponent(row.employeeId)}`} className="btn btn-sm btn-outline-primary">
                              <i className="bi bi-person-vcard me-1" aria-hidden="true" />
                              {mr ? 'तपशील पहा' : 'View Details'}
                            </Link>
                            <Link href={`/central-establishment-cell/employee-directory/${encodeURIComponent(row.employeeId)}`} className="btn btn-sm btn-outline-secondary">
                              <i className="bi bi-arrow-repeat me-1" aria-hidden="true" />
                              {mr ? 'Action Center' : 'Action Center'}
                            </Link>
                          </div>
                        </td>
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
