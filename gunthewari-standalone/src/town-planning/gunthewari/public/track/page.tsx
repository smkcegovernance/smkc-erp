'use client'

import Link from 'next/link'
import { useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import ErpPopup from '@/app/components/ErpPopup'
import { DEMO_OTP, getGunthewariService, OFFICERS, type GunthewariApplication } from '../../services'
import { GunthewariBreadcrumb, StatusBadge } from '../../components/GwCommon'

const service = getGunthewariService()

export default function GunthewariPublicTrackingPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [applicationNo, setApplicationNo] = useState('GW/2026/0002')
  const [mobile, setMobile] = useState('9812000001')
  const [otp, setOtp] = useState('')
  const [verified, setVerified] = useState(false)
  const [record, setRecord] = useState<GunthewariApplication | null>(null)
  const [complianceText, setComplianceText] = useState('Uploaded corrected ownership document and signed drawing copy.')
  const [complianceDoc1, setComplianceDoc1] = useState('ownership_compliance_upload.pdf')
  const [complianceDoc2, setComplianceDoc2] = useState('signed_plan_compliance_upload.pdf')
  const [popup, setPopup] = useState<{ tone: 'success' | 'error' | 'warning'; title: string; description: string } | null>(null)

  async function searchApplication() {
    if (!verified) {
      setPopup({ tone: 'warning', title: 'OTP Required', description: 'Please verify OTP first.' })
      return
    }

    const app = await service.getApplication(applicationNo.trim())
    if (!app || app.mobileNumber !== mobile.trim()) {
      setRecord(null)
      setPopup({ tone: 'error', title: 'Record Not Found', description: 'Application No. and mobile combination does not match demo records.' })
      return
    }

    setRecord(app)
  }

  async function submitCompliance() {
    if (!record) return
    if (!complianceText.trim()) {
      setPopup({ tone: 'warning', title: 'Compliance Text Required', description: 'Please enter compliance summary.' })
      return
    }

    const updated = await service.performAction({
      applicationNo: record.applicationNo,
      action: 'SUBMIT_COMPLIANCE',
      actorId: OFFICERS[0].id,
      remark: 'Applicant submitted compliance through demo tracking portal.',
      status: 'COMPLIANCE_SUBMITTED',
      stage: 'Compliance Review',
      pendingWithRole: 'TOWN_PLANNER',
      forwardedToOfficer: OFFICERS[5].name,
      complianceUpdate: {
        submittedBy: record.applicantName,
        writtenCompliance: complianceText,
        documents: [
          { name: 'Compliance Document 1', fileName: complianceDoc1 },
          { name: 'Compliance Document 2', fileName: complianceDoc2 },
        ],
      },
    })

    setRecord(updated)
    setPopup({ tone: 'success', title: 'Compliance Submitted', description: 'Compliance round added and sent to Town Planner review queue.' })
  }

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey="town-planning" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} />
      <main className="erp-main">
        <GunthewariBreadcrumb current="Public Track / Compliance Portal" />

        <div className="dash-dept-header" style={{ marginBottom: 12 }}>
          <button type="button" className="dept-sidebar-toggle-btn" onClick={() => setSidebarOpen((v) => !v)}>
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
          </button>
          <div className="dash-dept-info">
            <h1 className="dash-dept-title">Track Application / Deficiency / Demand / Certificate</h1>
            <p className="dash-dept-desc">Simulation of citizen tracking using Application No. + mobile OTP.</p>
          </div>
          <Link href="/town-planning/gunthewari/public" className="btn btn-outline-secondary btn-sm">New Application</Link>
        </div>

        <div className="alert alert-info border-0" style={{ background: '#e0f2fe', color: '#075985' }}>
          Use demo OTP: <strong>{DEMO_OTP}</strong>
        </div>

        <div className="erp-card" style={{ marginBottom: 12 }}>
          <div className="row g-3 align-items-end">
            <div className="col-md-4"><label className="form-label">Application No.</label><input className="form-control" value={applicationNo} onChange={(e) => setApplicationNo(e.target.value)} /></div>
            <div className="col-md-3"><label className="form-label">Mobile Number</label><input className="form-control" value={mobile} onChange={(e) => setMobile(e.target.value)} /></div>
            <div className="col-md-2"><label className="form-label">OTP</label><input className="form-control" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} /></div>
            <div className="col-md-3" style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-outline-primary btn-sm" onClick={() => setVerified(otp === DEMO_OTP)}>Verify OTP</button>
              <button type="button" className="btn btn-primary btn-sm" onClick={searchApplication}>Track</button>
            </div>
          </div>
          <div style={{ marginTop: 10 }}>{verified ? <span className="badge text-bg-success">OTP Verified</span> : <span className="badge text-bg-warning">OTP Not Verified</span>}</div>
        </div>

        {record && (
          <>
            <div className="erp-card" style={{ marginBottom: 12 }}>
              <h6>Application Status</h6>
              <p><strong>{record.applicationNo}</strong> | {record.applicantName} | <StatusBadge status={record.status} /></p>
              <p><strong>Current Stage:</strong> {record.currentStage}</p>
              <p><strong>Deficiency Rounds:</strong> {record.deficiencies.length} | <strong>Compliance Rounds:</strong> {record.compliances.length}</p>
            </div>

            <div className="erp-card" style={{ marginBottom: 12 }}>
              <h6>Payment Demand</h6>
              {record.adtpApprovedAmount ? (
                <div>
                  <p><strong>Demand No:</strong> {record.payment?.demandNo || `DMD/2026/${record.applicationNo.split('/').pop()}`}</p>
                  <p><strong>Approved Amount:</strong> Rs. {record.adtpApprovedAmount.total.toLocaleString('en-IN')}</p>
                  <button type="button" className="btn btn-outline-secondary btn-sm">
                    <i className="bi bi-download me-1" />Download Demand (Demo)
                  </button>
                </div>
              ) : <p>Demand is not generated yet.</p>}
            </div>

            <div className="erp-card" style={{ marginBottom: 12 }}>
              <h6>Deficiency / Compliance</h6>
              {record.deficiencies.length === 0 ? <p>No deficiency issued.</p> : (
                <ul>
                  {record.deficiencies.map((d) => (
                    <li key={d.round}>Round {d.round} | {d.issuedAt.slice(0, 10)} | {d.items.join('; ')} | Status: {d.status}</li>
                  ))}
                </ul>
              )}

              {record.status === 'COMPLIANCE_REQUIRED' && (
                <div className="border rounded p-3">
                  <h6>Upload Compliance</h6>
                  <div className="mb-2"><label className="form-label">Written Compliance</label><textarea className="form-control" rows={2} value={complianceText} onChange={(e) => setComplianceText(e.target.value)} /></div>
                  <div className="row g-2">
                    <div className="col-md-6"><label className="form-label">Compliance Document 1</label><input className="form-control" value={complianceDoc1} onChange={(e) => setComplianceDoc1(e.target.value)} /></div>
                    <div className="col-md-6"><label className="form-label">Compliance Document 2</label><input className="form-control" value={complianceDoc2} onChange={(e) => setComplianceDoc2(e.target.value)} /></div>
                  </div>
                  <button type="button" className="btn btn-primary btn-sm mt-3" onClick={submitCompliance}>Submit Compliance</button>
                </div>
              )}
            </div>

            <div className="erp-card">
              <h6>Final Certificate</h6>
              {record.certificate ? (
                <div>
                  <p><strong>Certificate No:</strong> {record.certificate.certificateNo}</p>
                  <p><strong>Issue Date:</strong> {record.certificate.issueDate}</p>
                  <button type="button" className="btn btn-outline-success btn-sm"><i className="bi bi-download me-1" />Download Certificate (Demo)</button>
                </div>
              ) : <p>Certificate not issued yet.</p>}
            </div>
          </>
        )}

        {popup && <ErpPopup tone={popup.tone} title={popup.title} description={popup.description} onClose={() => setPopup(null)} />}
      </main>
    </div>
  )
}
