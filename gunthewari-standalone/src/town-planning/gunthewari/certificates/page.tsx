'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import { GunthewariBreadcrumb, StatusBadge } from '../components/GwCommon'
import { getGunthewariService, type GunthewariApplication } from '../services'

const service = getGunthewariService()

export default function GunthewariCertificateQueuePage() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [rows, setRows] = useState<GunthewariApplication[]>([])

  useEffect(() => {
    service.listApplications().then(setRows)
  }, [])

  const certRows = useMemo(() => rows.filter((r) => ['PENDING_CERTIFICATE', 'CERTIFICATE_ISSUED', 'PAYMENT_VERIFIED'].includes(r.status)), [rows])

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey="town-planning" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} />
      <main className="erp-main">
        <GunthewariBreadcrumb current="Certificate Queue" />

        <div className="dash-dept-header" style={{ marginBottom: 12 }}>
          <button type="button" className="dept-sidebar-toggle-btn" onClick={() => setSidebarOpen((v) => !v)}>
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
          </button>
          <div className="dash-dept-info">
            <h1 className="dash-dept-title">Certificate Preview and Register</h1>
            <p className="dash-dept-desc">ADTP certificate queue after payment verification, with printable certificate preview in case workspace.</p>
          </div>
        </div>

        <div className="erp-card">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Application</th>
                  <th>Applicant</th>
                  <th>Approved Area (sq.m.)</th>
                  <th>Certificate No.</th>
                  <th>Issue Date</th>
                  <th>Issuing Authority</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {certRows.map((row) => (
                  <tr key={row.applicationNo}>
                    <td>{row.applicationNo}</td>
                    <td>{row.applicantName}</td>
                    <td>{row.builtUpAreaSqm}</td>
                    <td>{row.certificate?.certificateNo || '-'}</td>
                    <td>{row.certificate?.issueDate || '-'}</td>
                    <td>{row.certificate?.issuingAuthority || '-'}</td>
                    <td><StatusBadge status={row.status} /></td>
                    <td><Link href={`/town-planning/gunthewari/case/${encodeURIComponent(row.applicationNo)}`} className="btn btn-outline-primary btn-sm">Open Case</Link></td>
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
