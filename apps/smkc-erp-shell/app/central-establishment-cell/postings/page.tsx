'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import { useLanguage } from '@/app/lib/i18n/LanguageContext'

type PostingRow = {
  txId: string
  employeeId: string
  employeeName: string
  actionType: string
  fromDepartment: string
  toDepartment: string
  effectiveDate: string
  orderNo: string
  status: string
}

export default function PostingsPage() {
  const { lang, T } = useLanguage()
  const mr = lang === 'mr'
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [rows, setRows] = useState<PostingRow[]>([])

  useEffect(() => {
    let active = true

    const load = async () => {
      try {
        const res = await fetch(`/api/central-establishment-cell/postings?q=${encodeURIComponent(search)}&pageSize=50`, { cache: 'no-store' })
        const payload = await res.json().catch(() => ({ success: false, data: [] }))
        if (!active) return

        const data = Array.isArray(payload?.data) ? payload.data : []
        setRows(data.map((row: any) => ({
          txId: row?.txId ?? row?.referenceNo ?? row?.referenceNo ?? row?.ReferenceNo ?? '',
          employeeId: row?.employeeId ?? row?.EmployeeId ?? '',
          employeeName: row?.employeeName ?? row?.EmployeeName ?? 'Employee',
          actionType: row?.actionType ?? row?.ActionType ?? 'Transfer',
          fromDepartment: row?.fromDepartment ?? row?.FromDepartment ?? '',
          toDepartment: row?.toDepartment ?? row?.ToDepartment ?? '',
          effectiveDate: row?.effectiveDate ?? row?.EffectiveDate ?? '',
          orderNo: row?.orderNo ?? row?.OrderNo ?? '',
          status: row?.status ?? row?.Status ?? 'Recorded',
        })))
      } catch {
        setRows([])
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [search])

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((row) =>
      [row.txId, row.employeeId, row.employeeName, row.actionType, row.fromDepartment, row.toDepartment, row.orderNo, row.status]
        .join(' ')
        .toLowerCase()
        .includes(q)
    )
  }, [rows, search])

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey="central-establishment-cell" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((o) => !o)} />
      <main className="erp-main">
        <nav className="dash-breadcrumb" aria-label="Breadcrumb">
          <Link href="/" className="dash-breadcrumb-home"><i className="bi bi-house-door-fill" aria-hidden="true" /> {T.nav.home}</Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <Link href="/central-establishment-cell/dashboard" className="dash-breadcrumb-home">{mr ? 'मध्यवर्ती आस्थापना कक्ष' : 'Central Establishment Cell'}</Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <span className="dash-breadcrumb-current">{mr ? 'पोस्टिंग व अतिरिक्त जबाबदारी' : 'Postings & Additional Charges'}</span>
        </nav>

        <div className="dash-dept-header">
          <button type="button" className="dept-sidebar-toggle-btn" onClick={() => setSidebarOpen((o) => !o)} aria-label={sidebarOpen ? T.nav.closeSidebar : T.nav.openSidebar}>
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
          </button>
          <div className="dash-dept-info">
            <h1 className="dash-dept-title">{mr ? 'पोस्टिंग / बदली / चार्ज व्यवहार' : 'Posting / Transfer / Charge Transactions'}</h1>
            <p className="dash-dept-desc">{mr ? 'ताज्या EMS नोंदींवर आधारित वास्तविक पोस्टिंग आणि अतिरिक्त जबाबदारी माहिती.' : 'Live posting and charge records pulled from the EMS audit log.'}</p>
          </div>
        </div>

        <div className="dash-filters" role="search" aria-label="Posting search">
          <div className="dash-filter-group dash-filter-search" style={{ flex: 1, minWidth: 280 }}>
            <label htmlFor="posting-search" className="dash-filter-label">{mr ? 'शोधा' : 'Search'}</label>
            <div className="dash-filter-search-wrap">
              <i className="bi bi-search dash-filter-search-icon" aria-hidden="true" />
              <input id="posting-search" className="dash-filter-input" placeholder={mr ? 'कर्मचारी, ऑर्डर, विभाग...' : 'Employee, order, department...'} value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center">
            <strong>{mr ? 'व्यवहार नोंदी' : 'Transaction Records'}</strong>
            <span className="badge text-bg-light">{filteredRows.length} {mr ? 'नोंदी' : 'records'}</span>
          </div>
          <div className="card-body">
            {loading ? (
              <div className="text-center py-4">
                <div className="spinner-border text-primary" role="status" aria-label="Loading posting records" />
              </div>
            ) : filteredRows.length === 0 ? (
              <div className="alert alert-light border mb-0" role="status">
                {mr ? 'कोणतीही live पोस्टिंग नोंदी उपलब्ध नाहीत.' : 'No live posting records are available yet.'}
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Tx ID</th>
                      <th>{mr ? 'कर्मचारी' : 'Employee'}</th>
                      <th>{mr ? 'क्रिया' : 'Action'}</th>
                      <th>{mr ? 'मूळ विभाग' : 'From Department'}</th>
                      <th>{mr ? 'लक्ष्य विभाग' : 'To Department'}</th>
                      <th>{mr ? 'प्रभावी तारीख' : 'Effective Date'}</th>
                      <th>{mr ? 'ऑर्डर' : 'Order'}</th>
                      <th>{mr ? 'स्थिती' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((row) => (
                      <tr key={`${row.txId}-${row.orderNo || row.employeeId}`}>
                        <td>{row.txId}</td>
                        <td>{row.employeeName} <div className="small text-muted">{row.employeeId}</div></td>
                        <td>{row.actionType}</td>
                        <td>{row.fromDepartment || '—'}</td>
                        <td>{row.toDepartment || '—'}</td>
                        <td>{row.effectiveDate || '—'}</td>
                        <td>{row.orderNo || '—'}</td>
                        <td>
                          <span className={`badge ${row.status === 'Active' ? 'text-bg-success' : row.status === 'Pending Approval' ? 'text-bg-warning' : 'text-bg-secondary'}`}>
                            {row.status || 'Recorded'}
                          </span>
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
