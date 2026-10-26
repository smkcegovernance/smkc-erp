'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import { useLanguage } from '@/app/lib/i18n/LanguageContext'

type OrderRow = {
  orderNo: string
  orderDate: string
  subject: string
  issuingAuthority: string
  linkedActions: number
  source: string
}

export default function OrderRegisterPage() {
  const { lang, T } = useLanguage()
  const mr = lang === 'mr'
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [rows, setRows] = useState<OrderRow[]>([])

  useEffect(() => {
    let active = true

    const load = async () => {
      try {
        const res = await fetch(`/api/central-establishment-cell/order-register?q=${encodeURIComponent(search)}&pageSize=50`, { cache: 'no-store' })
        const payload = await res.json().catch(() => ({ success: false, data: [] }))
        if (!active) return

        const data = Array.isArray(payload?.data) ? payload.data : []
        setRows(data.map((row: any) => ({
          orderNo: row?.orderNo ?? row?.OrderNo ?? '',
          orderDate: row?.orderDate ?? row?.OrderDate ?? '',
          subject: row?.subject ?? row?.Subject ?? 'EMS Action',
          issuingAuthority: row?.issuingAuthority ?? row?.IssuingAuthority ?? 'Central Establishment Cell',
          linkedActions: Number(row?.linkedActions ?? row?.LinkedActions ?? 0),
          source: row?.source ?? row?.Source ?? 'Official',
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
      [row.orderNo, row.orderDate, row.subject, row.issuingAuthority, row.source].join(' ').toLowerCase().includes(q)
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
          <span className="dash-breadcrumb-current">{mr ? 'ऑर्डर रजिस्टर' : 'Order Register'}</span>
        </nav>

        <div className="dash-dept-header">
          <button type="button" className="dept-sidebar-toggle-btn" onClick={() => setSidebarOpen((o) => !o)} aria-label={sidebarOpen ? T.nav.closeSidebar : T.nav.openSidebar}>
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
          </button>
          <div className="dash-dept-info">
            <h1 className="dash-dept-title">{mr ? 'आदेश नोंदणी व संदर्भ' : 'Order Register & References'}</h1>
            <p className="dash-dept-desc">{mr ? 'EMS ऑर्डर नोंदणीमधील वास्तविक आदेश व संदर्भ.' : 'Official order reference entries pulled directly from the EMS audit records.'}</p>
          </div>
        </div>

        <div className="dash-filters" role="search" aria-label="Order search">
          <div className="dash-filter-group dash-filter-search" style={{ flex: 1, minWidth: 280 }}>
            <label htmlFor="order-search" className="dash-filter-label">{mr ? 'शोधा' : 'Search'}</label>
            <div className="dash-filter-search-wrap">
              <i className="bi bi-search dash-filter-search-icon" aria-hidden="true" />
              <input id="order-search" className="dash-filter-input" placeholder={mr ? 'ऑर्डर क्र., विषय, प्राधिकरण...' : 'Order no, subject, authority...'} value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center">
            <strong>{mr ? 'ऑर्डर नोंदी' : 'Order Entries'}</strong>
            <span className="badge text-bg-light">{filteredRows.length} {mr ? 'नोंदी' : 'records'}</span>
          </div>
          <div className="card-body">
            {loading ? (
              <div className="text-center py-4">
                <div className="spinner-border text-primary" role="status" aria-label="Loading order register" />
              </div>
            ) : filteredRows.length === 0 ? (
              <div className="alert alert-light border mb-0" role="status">
                {mr ? 'कोणतीही live ऑर्डर नोंदी उपलब्ध नाहीत.' : 'No live order register entries are available yet.'}
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>{mr ? 'ऑर्डर क्र.' : 'Order No.'}</th>
                      <th>{mr ? 'तारीख' : 'Date'}</th>
                      <th>{mr ? 'विषय' : 'Subject'}</th>
                      <th>{mr ? 'जारी करणारे प्राधिकरण' : 'Issuing Authority'}</th>
                      <th>{mr ? 'लिंक्ड कृती' : 'Linked Actions'}</th>
                      <th>{mr ? 'स्रोत' : 'Source'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((row) => (
                      <tr key={row.orderNo}>
                        <td>{row.orderNo}</td>
                        <td>{row.orderDate || '—'}</td>
                        <td>{row.subject}</td>
                        <td>{row.issuingAuthority}</td>
                        <td>{row.linkedActions}</td>
                        <td>
                          <span className={`badge ${row.source === 'Official' ? 'text-bg-success' : 'text-bg-secondary'}`}>
                            {row.source}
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
