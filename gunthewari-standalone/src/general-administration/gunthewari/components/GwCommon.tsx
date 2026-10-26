'use client'

import Link from 'next/link'
import type { DemoOfficer, DemoRoleId, GunthewariApplication } from '../services'

export const STATUS_META: Record<string, { label: string; bg: string; color: string }> = {
  SUBMITTED: { label: 'Submitted', bg: '#dbeafe', color: '#1e40af' },
  PENDING_ASSIGNMENT: { label: 'Pending Assignment', bg: '#fef3c7', color: '#92400e' },
  UNDER_DRAFTSMAN_SCRUTINY: { label: 'Under Draftsman Scrutiny', bg: '#e0f2fe', color: '#075985' },
  DOCUMENT_DEFICIENCY_FOUND: { label: 'Document Deficiency Found', bg: '#fee2e2', color: '#991b1b' },
  POTENTIALLY_NOT_REGULARIZABLE: { label: 'Potentially Not Regularizable', bg: '#fee2e2', color: '#7f1d1d' },
  UNDER_ENGINEER_SCRUTINY: { label: 'Under Engineer Scrutiny', bg: '#ecfeff', color: '#155e75' },
  SITE_INSPECTION_PENDING: { label: 'Site Inspection Pending', bg: '#fef9c3', color: '#854d0e' },
  SITE_INSPECTION_COMPLETED: { label: 'Site Inspection Completed', bg: '#dcfce7', color: '#166534' },
  UNDER_TOWN_PLANNER: { label: 'Under Town Planner', bg: '#ede9fe', color: '#5b21b6' },
  UNDER_ADTP: { label: 'Under ADTP', bg: '#dbeafe', color: '#1d4ed8' },
  COMPLIANCE_REQUIRED: { label: 'Compliance Required', bg: '#fee2e2', color: '#9f1239' },
  COMPLIANCE_SUBMITTED: { label: 'Compliance Submitted', bg: '#dcfce7', color: '#166534' },
  INTERNALLY_RETURNED: { label: 'Internally Returned', bg: '#ffedd5', color: '#9a3412' },
  APPROVED_FOR_PAYMENT: { label: 'Approved for Payment', bg: '#dcfce7', color: '#166534' },
  PAYMENT_PENDING: { label: 'Payment Pending', bg: '#fef3c7', color: '#92400e' },
  PAYMENT_VERIFICATION_PENDING: { label: 'Payment Verification Pending', bg: '#fde68a', color: '#92400e' },
  PAYMENT_MISMATCH: { label: 'Payment Mismatch', bg: '#fee2e2', color: '#991b1b' },
  PAYMENT_VERIFIED: { label: 'Payment Verified', bg: '#dcfce7', color: '#166534' },
  PENDING_CERTIFICATE: { label: 'Pending Certificate', bg: '#ede9fe', color: '#5b21b6' },
  CERTIFICATE_ISSUED: { label: 'Certificate Issued', bg: '#cffafe', color: '#155e75' },
  REJECTED: { label: 'Rejected', bg: '#fee2e2', color: '#991b1b' },
  NOT_REGULARIZABLE: { label: 'Not Regularizable', bg: '#fecaca', color: '#7f1d1d' },
  APPLICANT_WITHDRAWN: { label: 'Applicant Withdrawn', bg: '#e5e7eb', color: '#374151' },
  CLOSED_NON_COMPLIANCE: { label: 'Closed Due to Non-Compliance', bg: '#e5e7eb', color: '#374151' },
}

export function StatusBadge({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? { label: status, bg: '#e5e7eb', color: '#374151' }
  return (
    <span style={{ background: meta.bg, color: meta.color, padding: '0.2rem 0.55rem', borderRadius: 999, fontSize: '0.72rem', fontWeight: 700 }}>
      {meta.label}
    </span>
  )
}

export function DemoRoleSwitcher({
  value,
  officers,
  onChange,
}: {
  value: DemoRoleId
  officers: DemoOfficer[]
  onChange: (value: DemoRoleId) => void
}) {
  return (
    <div className="alert alert-warning border-0" style={{ background: '#fff8e1', color: '#7c5f00', marginBottom: '1rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <strong><i className="bi bi-person-gear me-2" />DEMO ROLE SWITCHER</strong>
        <select className="dash-filter-input" value={value} onChange={(e) => onChange(e.target.value as DemoRoleId)}>
          {officers.map((officer) => (
            <option key={officer.demoRoleId} value={officer.demoRoleId}>
              {officer.designation} - {officer.name}
            </option>
          ))}
        </select>
        <span style={{ fontSize: '0.82rem' }}>Simulation mode only. Remove/disable before real integration.</span>
      </div>
    </div>
  )
}

export function GunthewariBreadcrumb({ current }: { current: string }) {
  return (
    <nav className="dash-breadcrumb" aria-label="Breadcrumb">
      <Link href="/" className="dash-breadcrumb-home"><i className="bi bi-house-door-fill" aria-hidden="true" /> Home</Link>
      <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
      <Link href="/general-administration/dashboard" className="dash-breadcrumb-home">General Administration</Link>
      <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
      <Link href="/general-administration/gunthewari" className="dash-breadcrumb-home">Gunthewari</Link>
      <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
      <span className="dash-breadcrumb-current">{current}</span>
    </nav>
  )
}

export function appSurveyOrGat(app: GunthewariApplication): string {
  if (app.surveyNo) return `Survey ${app.surveyNo}`
  if (app.gatNo) return `Gat ${app.gatNo}`
  return '-'
}
