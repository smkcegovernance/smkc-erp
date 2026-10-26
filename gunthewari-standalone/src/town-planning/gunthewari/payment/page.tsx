'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import { GunthewariBreadcrumb, StatusBadge } from '../components/GwCommon'
import { getGunthewariService, type GunthewariApplication } from '../services'

const service = getGunthewariService()

export default function GunthewariPaymentQueuePage() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [rows, setRows] = useState<GunthewariApplication[]>([])

  useEffect(() => {
    service.listApplications().then(setRows)
  }, [])

  const paymentRows = useMemo(() => rows.filter((r) => ['APPROVED_FOR_PAYMENT', 'PAYMENT_PENDING', 'PAYMENT_VERIFICATION_PENDING', 'PAYMENT_MISMATCH', 'PAYMENT_VERIFIED'].includes(r.status)), [rows])

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey="town-planning" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} />
      <main className="erp-main">
        <GunthewariBreadcrumb current="Payment Verification Queue" />
        <div className="dash-dept-header" style={{ marginBottom: 12 }}>
          <button type="button" className="dept-sidebar-toggle-btn" onClick={() => setSidebarOpen((v) => !v)}>
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
          </button>
          <div className="dash-dept-info">
            <h1 className="dash-dept-title">Offline Payment and Challan Verification Queue</h1>
            <p className="dash-dept-desc">Clerk can verify or mismatch. Approved demand values stay read-only.</p>
          </div>
          <Link href="/town-planning/gunthewari/queue" className="btn btn-outline-secondary btn-sm">Back to Queue</Link>
        </div>

        <div className="erp-card">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead>
                <tr>
                  <th>Application</th>
                  <th>Demand No.</th>
                  <th>Applicant</th>
                  <th>Approved Amount</th>
                  <th>Challan No.</th>
                  <th>Paid Amount</th>
                  <th>Receipt No.</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {paymentRows.map((row) => (
                  <tr key={row.applicationNo}>
                    <td>{row.applicationNo}</td>
                    <td>{row.payment?.demandNo || `DMD/2026/${row.applicationNo.split('/').pop()}`}</td>
                    <td>{row.applicantName}</td>
                    <td>{row.adtpApprovedAmount?.total.toLocaleString('en-IN') || '-'}</td>
                    <td>{row.payment?.challanNo || '-'}</td>
                    <td>{row.payment?.paidAmount?.toLocaleString('en-IN') || '-'}</td>
                    <td>{row.payment?.receiptNo || '-'}</td>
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
