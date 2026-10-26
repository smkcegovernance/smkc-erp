'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import ErpPopup from '@/app/components/ErpPopup'
import { DEMO_OTP, DOCUMENT_MASTER, getGunthewariService } from '../services'
import { GunthewariBreadcrumb } from '../components/GwCommon'

const service = getGunthewariService()

type Step = 1 | 2 | 3 | 4 | 5
type SubmissionLocation = 'Sangli' | 'Kupwad' | 'Miraj'

export default function PublicGunthewariSimulationPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [step, setStep] = useState<Step>(1)
  const [otpSent, setOtpSent] = useState(false)
  const [otpSentAt, setOtpSentAt] = useState<string>('')
  const [otp, setOtp] = useState('')
  const [otpVerified, setOtpVerified] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [successAck, setSuccessAck] = useState<{
    applicationNo: string
    assignedRole: 'DRAFTSMAN'
    assignedOfficer: string
    assignedLocation: SubmissionLocation
  } | null>(null)

  const [form, setForm] = useState({
    applicantName: 'Demo Citizen',
    mobileNumber: '9876501234',
    ward: 'Ward 2',
    village: 'Kupwad' as SubmissionLocation,
    surveyNo: '125',
    gatNo: '',
    plotNo: '42',
    hissaNo: '2',
    propertyAddress: 'Plot 42, Near Market Road, Kupwad',
    landmark: 'Near Market Yard',
    useType: 'Residential' as 'Residential' | 'Commercial' | 'Mixed' | 'Industrial',
    plotAreaSqm: 180,
    builtUpAreaSqm: 122,
    architectName: 'Rohan Kulkarni',
    architectLicenseNo: 'AR-SMKC-2044',
    preliminaryCompoundingFee: 128500,
    preliminaryDevelopmentCharge: 69500,
  })

  const [uploadedDocs, setUploadedDocs] = useState<Record<string, string>>({
    CUTOFF_EVIDENCE: 'cutoff_evidence_demo.pdf',
    OWNERSHIP_DOC: 'ownership_extract_demo.pdf',
    LAND_RECORD_712: 'latest_712_demo.pdf',
    EXISTING_LAYOUT: 'layout_plan_demo.pdf',
    PLAN_DOC: 'construction_plan_demo.pdf',
    GEOTAG_PHOTO: 'site_photo_demo.jpg',
    LOCATION_MAP: 'location_map_demo.pdf',
    ARCH_CERT: 'architect_certificate_demo.pdf',
    ARCH_COMP_SHEET: 'arch_compounding_calc_demo.pdf',
    ARCH_DEV_SHEET: 'arch_development_calc_demo.pdf',
    AFFIDAVIT: 'affidavit_demo.pdf',
  })

  const checklist = useMemo(() => {
    return DOCUMENT_MASTER.map((doc) => {
      const uploaded = Boolean(uploadedDocs[doc.code])
      const status = uploaded ? 'Uploaded' : doc.mandatory ? 'Missing' : 'Not Applicable'
      return {
        ...doc,
        uploaded,
        status,
        fileName: uploadedDocs[doc.code] ?? '',
      }
    })
  }, [uploadedDocs])

  const mandatoryMissing = checklist.filter((d) => d.mandatory && !d.uploaded)
  const total = form.preliminaryCompoundingFee + form.preliminaryDevelopmentCharge

  function nextStep() {
    setStep((s) => Math.min(5, s + 1) as Step)
  }

  function prevStep() {
    setStep((s) => Math.max(1, s - 1) as Step)
  }

  async function handleSubmit() {
    if (!otpVerified || mandatoryMissing.length > 0) return
    setSubmitting(true)

    const response = await service.submitPublicApplication({
      applicantName: form.applicantName,
      mobileNumber: form.mobileNumber,
      ward: form.ward,
      village: form.village,
      surveyNo: form.surveyNo || undefined,
      gatNo: form.gatNo || undefined,
      plotNo: form.plotNo,
      hissaNo: form.hissaNo || undefined,
      propertyAddress: form.propertyAddress,
      landmark: form.landmark,
      useType: form.useType,
      plotAreaSqm: Number(form.plotAreaSqm),
      builtUpAreaSqm: Number(form.builtUpAreaSqm),
      architectName: form.architectName,
      architectLicenseNo: form.architectLicenseNo,
      preliminaryCompoundingFee: Number(form.preliminaryCompoundingFee),
      preliminaryDevelopmentCharge: Number(form.preliminaryDevelopmentCharge),
      uploadedDocs: Object.entries(uploadedDocs)
        .filter(([, fileName]) => Boolean(fileName))
        .map(([code, fileName]) => ({ code, fileName })),
    })

    setSubmitting(false)
    setSuccessAck(response)
  }

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey="town-planning" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} />
      <main className="erp-main">
        <GunthewariBreadcrumb current="Public Application Simulation" />

        <div className="dash-dept-header" style={{ marginBottom: 12 }}>
          <button type="button" className="dept-sidebar-toggle-btn" onClick={() => setSidebarOpen((v) => !v)}>
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
          </button>
          <div className="dash-dept-info">
            <h1 className="dash-dept-title">Public Gunthewari Application Simulation</h1>
            <p className="dash-dept-desc">Instructions -&gt; OTP -&gt; Applicant details -&gt; Property -&gt; Documents -&gt; Preview -&gt; Final submit -&gt; Draftsman auto-assignment by location</p>
          </div>
        </div>

        <div className="alert alert-info border-0" style={{ background: '#e0f2fe', color: '#075985' }}>
          <strong>Demo OTP:</strong> {DEMO_OTP}. No real SMS integration is used in this simulation.
        </div>

        <div className="dash-view-tabs" style={{ marginBottom: 16 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" className={`dash-view-tab ${step === n ? 'active' : ''}`} onClick={() => setStep(n as Step)}>
              Step {n}
            </button>
          ))}
        </div>

        <div className="erp-card" style={{ marginBottom: 12 }}>
          {step === 1 && (
            <div>
              <h6>Step 1: Instructions and OTP Verification</h6>
              <p style={{ fontSize: '0.88rem', color: '#475569' }}>Use this simulation to demonstrate applicant onboarding. No production data is captured.</p>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => {
                    setOtpSent(true)
                    setOtpVerified(false)
                    setOtp('')
                    setOtpSentAt(new Date().toLocaleString('en-IN'))
                  }}
                >
                  <i className="bi bi-send me-1" />Send OTP
                </button>
                <input
                  className="dash-filter-input"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter OTP"
                />
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={!otpSent}
                  onClick={() => setOtpVerified(otp === DEMO_OTP)}
                >
                  Verify OTP
                </button>
                {otpVerified ? <span className="badge text-bg-success">Verified</span> : <span className="badge text-bg-warning">Pending</span>}
              </div>
              <div style={{ marginTop: 10, fontSize: '0.82rem', color: '#475569' }}>
                {otpSent
                  ? `Mock OTP sent to mobile ${form.mobileNumber.slice(0, 2)}******${form.mobileNumber.slice(-2)} at ${otpSentAt}.`
                  : 'Click Send OTP to start mobile verification.'}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h6>Step 2: Applicant and Property Details</h6>
              <div className="row g-3">
                <div className="col-md-4"><label className="form-label">Applicant Name</label><input className="form-control" value={form.applicantName} onChange={(e) => setForm({ ...form, applicantName: e.target.value })} /></div>
                <div className="col-md-4"><label className="form-label">Mobile</label><input className="form-control" value={form.mobileNumber} onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })} /></div>
                <div className="col-md-4"><label className="form-label">Ward</label><input className="form-control" value={form.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })} /></div>
                <div className="col-md-4">
                  <label className="form-label">Location</label>
                  <select className="form-select" value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value as SubmissionLocation })}>
                    <option value="Sangli">Sangli</option>
                    <option value="Kupwad">Kupwad</option>
                    <option value="Miraj">Miraj</option>
                  </select>
                  <div style={{ marginTop: 4, fontSize: '0.78rem', color: '#64748b' }}>
                    Draftsman will be auto-assigned based on this location.
                  </div>
                </div>
                <div className="col-md-4"><label className="form-label">Survey No.</label><input className="form-control" value={form.surveyNo} onChange={(e) => setForm({ ...form, surveyNo: e.target.value })} /></div>
                <div className="col-md-4"><label className="form-label">Gat No.</label><input className="form-control" value={form.gatNo} onChange={(e) => setForm({ ...form, gatNo: e.target.value })} /></div>
                <div className="col-md-3"><label className="form-label">Plot No.</label><input className="form-control" value={form.plotNo} onChange={(e) => setForm({ ...form, plotNo: e.target.value })} /></div>
                <div className="col-md-3"><label className="form-label">Hissa No.</label><input className="form-control" value={form.hissaNo} onChange={(e) => setForm({ ...form, hissaNo: e.target.value })} /></div>
                <div className="col-md-6"><label className="form-label">Property Address</label><input className="form-control" value={form.propertyAddress} onChange={(e) => setForm({ ...form, propertyAddress: e.target.value })} /></div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h6>Step 3: Technical Summary and Preliminary Fees</h6>
              <div className="row g-3">
                <div className="col-md-4"><label className="form-label">Architect/Engineer Name</label><input className="form-control" value={form.architectName} onChange={(e) => setForm({ ...form, architectName: e.target.value })} /></div>
                <div className="col-md-4"><label className="form-label">Licence No.</label><input className="form-control" value={form.architectLicenseNo} onChange={(e) => setForm({ ...form, architectLicenseNo: e.target.value })} /></div>
                <div className="col-md-4">
                  <label className="form-label">Primary Use</label>
                  <select className="form-select" value={form.useType} onChange={(e) => setForm({ ...form, useType: e.target.value as 'Residential' | 'Commercial' | 'Mixed' | 'Industrial' })}>
                    <option>Residential</option>
                    <option>Commercial</option>
                    <option>Mixed</option>
                    <option>Industrial</option>
                  </select>
                </div>
                <div className="col-md-3"><label className="form-label">Plot Area (sqm)</label><input className="form-control" type="number" value={form.plotAreaSqm} onChange={(e) => setForm({ ...form, plotAreaSqm: Number(e.target.value) })} /></div>
                <div className="col-md-3"><label className="form-label">Built-up Area (sqm)</label><input className="form-control" type="number" value={form.builtUpAreaSqm} onChange={(e) => setForm({ ...form, builtUpAreaSqm: Number(e.target.value) })} /></div>
                <div className="col-md-3"><label className="form-label">Preliminary Compounding Fee</label><input className="form-control" type="number" value={form.preliminaryCompoundingFee} onChange={(e) => setForm({ ...form, preliminaryCompoundingFee: Number(e.target.value) })} /></div>
                <div className="col-md-3"><label className="form-label">Preliminary Development Charge</label><input className="form-control" type="number" value={form.preliminaryDevelopmentCharge} onChange={(e) => setForm({ ...form, preliminaryDevelopmentCharge: Number(e.target.value) })} /></div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h6>Step 4: Document Uploads and Submission Completeness Checklist</h6>
              <div className="table-responsive">
                <table className="table table-sm align-middle">
                  <thead>
                    <tr>
                      <th>Document Name</th>
                      <th>Mandatory/Conditional</th>
                      <th>Uploaded</th>
                      <th>Missing</th>
                      <th>Not Applicable</th>
                      <th>File Name (Demo)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {checklist.map((doc) => (
                      <tr key={doc.code}>
                        <td>{doc.name}</td>
                        <td>{doc.mandatory ? 'Mandatory' : `Conditional${doc.conditionalReason ? ` (${doc.conditionalReason})` : ''}`}</td>
                        <td>{doc.status === 'Uploaded' ? 'Yes' : 'No'}</td>
                        <td>{doc.status === 'Missing' ? 'Yes' : 'No'}</td>
                        <td>{doc.status === 'Not Applicable' ? 'Yes' : 'No'}</td>
                        <td>
                          <input
                            className="form-control form-control-sm"
                            value={uploadedDocs[doc.code] ?? ''}
                            onChange={(e) => setUploadedDocs((prev) => ({ ...prev, [doc.code]: e.target.value }))}
                            placeholder="demo_file_name.pdf"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {mandatoryMissing.length > 0 && (
                <div className="alert alert-danger" role="alert">
                  Missing mandatory documents prevent final demo submission.
                </div>
              )}
            </div>
          )}

          {step === 5 && (
            <div>
              <h6>Step 5: Preview, Declaration and Final Submit</h6>
              <p><strong>Applicant:</strong> {form.applicantName} | <strong>Mobile:</strong> {form.mobileNumber}</p>
              <p><strong>Property:</strong> {form.ward}, {form.village}, Plot {form.plotNo}, Survey {form.surveyNo || '-'} / Gat {form.gatNo || '-'}</p>
              <p><strong>Architect Preliminary:</strong> Rs. {form.preliminaryCompoundingFee.toLocaleString('en-IN')} + Rs. {form.preliminaryDevelopmentCharge.toLocaleString('en-IN')} = <strong>Rs. {total.toLocaleString('en-IN')}</strong></p>
              <p><strong>Declaration:</strong> I confirm that this is a simulation submission for departmental demo only.</p>
              <p><strong>Flow Note:</strong> After submit, case will go directly to Draftsman desk (no Assignment desk).</p>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
            <button type="button" className="btn btn-outline-secondary btn-sm" disabled={step === 1} onClick={prevStep}>Back</button>
            {step < 5 && <button type="button" className="btn btn-primary btn-sm" onClick={nextStep}>Next</button>}
            {step === 5 && (
              <button type="button" className="btn btn-success btn-sm" onClick={handleSubmit} disabled={!otpVerified || mandatoryMissing.length > 0 || submitting}>
                {submitting ? <><span className="spinner-border spinner-border-sm me-1" />Submitting...</> : 'Final Submit'}
              </button>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <Link href="/town-planning/gunthewari/queue" className="btn btn-outline-primary btn-sm">
            <i className="bi bi-list-ul me-1" />Open Queue
          </Link>
          <Link href="/town-planning/gunthewari/public/track" className="btn btn-outline-secondary btn-sm">
            <i className="bi bi-search me-1" />Track / Compliance Portal
          </Link>
        </div>

        {successAck && (
          <ErpPopup
            tone="success"
            title="Application Submitted"
            description={`Acknowledgement generated. Application No: ${successAck.applicationNo}. OTP verified and case routed to ${successAck.assignedRole} desk (${successAck.assignedOfficer}) for ${successAck.assignedLocation} location.`}
            actions={[
              { label: 'Open Case Workspace', onClick: () => { window.location.href = `/town-planning/gunthewari/case/${encodeURIComponent(successAck.applicationNo)}` } },
              { label: 'Open Draftsman Desk', onClick: () => { window.location.href = '/town-planning/gunthewari/role/draftsman' }, variant: 'secondary' },
              { label: 'Close', onClick: () => setSuccessAck(null), variant: 'secondary' },
            ]}
            onClose={() => setSuccessAck(null)}
          />
        )}
      </main>
    </div>
  )
}
