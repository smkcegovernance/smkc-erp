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
  const activeOfficers = officers.filter((officer) => officer.demoRoleId !== 'assignment-user' && officer.demoRoleId !== 'draftsman-2' && officer.demoRoleId !== 'engineer-2')
  const safeValue = value === 'assignment-user' || value === 'draftsman-2' ? 'draftsman-1' : value === 'engineer-2' ? 'engineer-1' : value

  return (
    <div className="gw-role-switcher-card">
      <div className="gw-role-switcher-row">
        <strong className="gw-role-switcher-title"><i className="bi bi-person-gear me-2" />Role Workspace View</strong>
        <select className="dash-filter-input" value={safeValue} onChange={(e) => onChange(e.target.value as DemoRoleId)}>
          {activeOfficers.map((officer) => (
            <option key={officer.demoRoleId} value={officer.demoRoleId}>
              {officer.designation} - {officer.name}
            </option>
          ))}
        </select>
        <span className="gw-role-switcher-note">Shows role-wise inbox and actions in BPMS-style simulation mode.</span>
      </div>
    </div>
  )
}

export function GunthewariBreadcrumb({ current }: { current: string }) {
  return (
    <nav className="dash-breadcrumb" aria-label="Breadcrumb">
      <Link href="/" className="dash-breadcrumb-home"><i className="bi bi-house-door-fill" aria-hidden="true" /> Home</Link>
      <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
      <Link href="/town-planning/dashboard" className="dash-breadcrumb-home">Town Planning</Link>
      <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
      <Link href="/town-planning/gunthewari" className="dash-breadcrumb-home">Gunthewari</Link>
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
