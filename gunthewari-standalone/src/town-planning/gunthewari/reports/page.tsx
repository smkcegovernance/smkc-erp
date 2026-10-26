'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import { GunthewariBreadcrumb, StatusBadge } from '../components/GwCommon'
import { getGunthewariService, type GunthewariReportRow } from '../services'

const service = getGunthewariService()

export default function GunthewariReportsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [rows, setRows] = useState<GunthewariReportRow[]>([])
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [wardFilter, setWardFilter] = useState('ALL')
  const [villageFilter, setVillageFilter] = useState('ALL')
  const [search, setSearch] = useState('')

  useEffect(() => {
    service.getReportRows().then(setRows)
  }, [])

  const wards = useMemo(() => ['ALL', ...Array.from(new Set(rows.map((r) => r.ward)))], [rows])
  const villages = useMemo(() => ['ALL', ...Array.from(new Set(rows.map((r) => r.village)))], [rows])
  const statuses = useMemo(() => ['ALL', ...Array.from(new Set(rows.map((r) => r.status)))], [rows])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rows.filter((row) => {
      if (statusFilter !== 'ALL' && row.status !== statusFilter) return false
      if (wardFilter !== 'ALL' && row.ward !== wardFilter) return false
      if (villageFilter !== 'ALL' && row.village !== villageFilter) return false
      if (!q) return true
      return [row.applicationNo, row.applicantName, row.surveyOrGat, row.pendingWith].join(' ').toLowerCase().includes(q)
    })
  }, [rows, search, statusFilter, wardFilter, villageFilter])

  function exportCsv() {
    const headers = ['Application No', 'Applicant', 'Ward', 'Village', 'Survey/Gat', 'Status', 'Pending With', 'Days', 'Architect Amount', 'Engineer Amount', 'TP Amount', 'ADTP Demand', 'Paid Amount', 'Certificate No']
    const table = filtered.map((r) => [
      r.applicationNo,
      r.applicantName,
      r.ward,
      r.village,
      r.surveyOrGat,
      r.status,
      r.pendingWith,
      String(r.daysPending),
      String(r.architectTotal),
      String(r.engineerTotal),
      String(r.tpTotal),
      String(r.adtpTotal),
      String(r.paidAmount),
      r.certificateNo,
    ])

    const csv = [headers, ...table]
      .map((line) => line.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\r\n')

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gunthewari_reports_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const sumArchitect = filtered.reduce((acc, row) => acc + row.architectTotal, 0)
  const sumEngineer = filtered.reduce((acc, row) => acc + row.engineerTotal, 0)
  const sumTp = filtered.reduce((acc, row) => acc + row.tpTotal, 0)
  const sumAdtp = filtered.reduce((acc, row) => acc + row.adtpTotal, 0)

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey="town-planning" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} />
      <main className="erp-main">
        <GunthewariBreadcrumb current="Reports & Registers" />

        <div className="dash-dept-header" style={{ marginBottom: 12 }}>
          <button type="button" className="dept-sidebar-toggle-btn" onClick={() => setSidebarOpen((v) => !v)}>
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
          </button>
          <div className="dash-dept-info">
            <h1 className="dash-dept-title">Gunthewari Reports / MIS</h1>
            <p className="dash-dept-desc">Application register, stage-wise pending, ward/village/survey breakdown, amount progression, payment and certificate register.</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => window.print()}><i className="bi bi-printer me-1" />Print</button>
            <button type="button" className="btn btn-outline-success btn-sm" onClick={exportCsv}><i className="bi bi-file-earmark-spreadsheet me-1" />Export CSV</button>
          </div>
        </div>

        <div className="dash-filters no-print">
          <div className="dash-filter-group">
            <label className="dash-filter-label">Status</label>
            <select className="dash-filter-input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
          </div>
          <div className="dash-filter-group">
            <label className="dash-filter-label">Ward</label>
            <select className="dash-filter-input" value={wardFilter} onChange={(e) => setWardFilter(e.target.value)}>
              {wards.map((ward) => <option key={ward} value={ward}>{ward}</option>)}
            </select>
          </div>
          <div className="dash-filter-group">
            <label className="dash-filter-label">Village</label>
            <select className="dash-filter-input" value={villageFilter} onChange={(e) => setVillageFilter(e.target.value)}>
              {villages.map((village) => <option key={village} value={village}>{village}</option>)}
            </select>
          </div>
          <div className="dash-filter-group dash-filter-search" style={{ minWidth: 220 }}>
            <label className="dash-filter-label">Search</label>
            <div className="dash-filter-search-wrap">
              <i className="bi bi-search dash-filter-search-icon" />
              <input className="dash-filter-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Application, applicant, survey..." />
            </div>
          </div>
        </div>

        <div className="dash-stats-grid" style={{ marginBottom: 12 }}>
          {[{ label: 'Architect Preliminary Total', value: sumArchitect }, { label: 'Engineer Verified Total', value: sumEngineer }, { label: 'TP Recommended Total', value: sumTp }, { label: 'ADTP Approved Demand Total', value: sumAdtp }].map((kpi) => (
            <div key={kpi.label} className="dash-stat-card">
              <div className="dash-stat-body">
                <div className="dash-stat-label">{kpi.label}</div>
                <div className="dash-stat-value">Rs. {kpi.value.toLocaleString('en-IN')}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="erp-card">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Application</th>
                  <th>Applicant</th>
                  <th>Ward</th>
                  <th>Village</th>
                  <th>Survey/Gat</th>
                  <th>Status</th>
                  <th>Pending With</th>
                  <th>Aging</th>
                  <th>Architect</th>
                  <th>Engineer</th>
                  <th>TP</th>
                  <th>ADTP</th>
                  <th>Payment</th>
                  <th>Certificate</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.applicationNo}>
                    <td><Link href={`/town-planning/gunthewari/case/${encodeURIComponent(row.applicationNo)}`}>{row.applicationNo}</Link></td>
                    <td>{row.applicantName}</td>
                    <td>{row.ward}</td>
                    <td>{row.village}</td>
                    <td>{row.surveyOrGat}</td>
                    <td><StatusBadge status={row.status} /></td>
                    <td>{row.pendingWith}</td>
                    <td>{row.daysPending} d</td>
                    <td>{row.architectTotal.toLocaleString('en-IN')}</td>
                    <td>{row.engineerTotal.toLocaleString('en-IN')}</td>
                    <td>{row.tpTotal.toLocaleString('en-IN')}</td>
                    <td>{row.adtpTotal.toLocaleString('en-IN')}</td>
                    <td>{row.paidAmount.toLocaleString('en-IN')}</td>
                    <td>{row.certificateNo || '-'}</td>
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
