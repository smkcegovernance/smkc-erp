'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import ErpPopup from '@/app/components/ErpPopup'
import { useLanguage } from '@/app/lib/i18n/LanguageContext'
import { DemoRoleSwitcher, GunthewariBreadcrumb, StatusBadge, appSurveyOrGat } from '../../components/GwCommon'
import {
  getGunthewariService,
  type DemoOfficer,
  type DemoRoleId,
  type GunthewariApplication,
  type WorkflowActionInput,
} from '../../services'

const service = getGunthewariService()

type CaseTab =
  | 'Summary'
  | 'Documents'
  | 'Document Checklist'
  | 'Planning Scrutiny'
  | 'Engineer / Site Inspection'
  | 'Amount / Demand'
  | 'Deficiency / Compliance'
  | 'Payment'
  | 'Movement History'
  | 'Certificate'

type ThemeRole = 'draftsman' | 'engineer' | 'town-planner' | 'adtp' | 'clerk'

interface RoleProfile {
  label: string
  tabs: CaseTab[]
  actions: string[]
}

const ROLE_PROFILES: Record<DemoRoleId, RoleProfile> = {
  'assignment-user': {
    label: 'Draftsman Scrutiny Desk',
    tabs: ['Summary', 'Documents', 'Document Checklist', 'Planning Scrutiny', 'Deficiency / Compliance', 'Movement History'],
    actions: ['FORWARD_TO_ENGINEER', 'RECOMMEND_DEFICIENCY', 'MARK_POTENTIAL_NR'],
  },
  'draftsman-1': {
    label: 'Draftsman Scrutiny Desk',
    tabs: ['Summary', 'Documents', 'Document Checklist', 'Planning Scrutiny', 'Deficiency / Compliance', 'Movement History'],
    actions: ['FORWARD_TO_ENGINEER', 'RECOMMEND_DEFICIENCY', 'MARK_POTENTIAL_NR'],
  },
  'draftsman-2': {
    label: 'Draftsman Scrutiny Desk',
    tabs: ['Summary', 'Documents', 'Document Checklist', 'Planning Scrutiny', 'Deficiency / Compliance', 'Movement History'],
    actions: ['FORWARD_TO_ENGINEER', 'RECOMMEND_DEFICIENCY', 'MARK_POTENTIAL_NR'],
  },
  'engineer-1': {
    label: 'Engineer Desk',
    tabs: ['Summary', 'Engineer / Site Inspection', 'Amount / Demand', 'Deficiency / Compliance', 'Movement History'],
    actions: ['ENGINEER_VERIFIED'],
  },
  'engineer-2': {
    label: 'Engineer Desk',
    tabs: ['Summary', 'Engineer / Site Inspection', 'Amount / Demand', 'Deficiency / Compliance', 'Movement History'],
    actions: ['ENGINEER_VERIFIED'],
  },
  'town-planner': {
    label: 'Town Planner Desk',
    tabs: ['Summary', 'Planning Scrutiny', 'Amount / Demand', 'Deficiency / Compliance', 'Movement History'],
    actions: ['TP_RECOMMENDED', 'INTERNAL_RETURN'],
  },
  adtp: {
    label: 'ADTP Approval Desk',
    tabs: ['Summary', 'Amount / Demand', 'Payment', 'Movement History', 'Certificate'],
    actions: ['APPROVE_FOR_PAYMENT', 'REJECT_CASE', 'MARK_NOT_REGULARIZABLE', 'GENERATE_CERTIFICATE'],
  },
  clerk: {
    label: 'Payment Verification Desk',
    tabs: ['Summary', 'Payment', 'Movement History'],
    actions: ['PAYMENT_MISMATCH', 'PAYMENT_VERIFIED'],
  },
}

type ActionSpec = {
  key: string
  label: string
  className: string
  needsForward?: boolean
  needsAmount?: boolean
  needsDeficiency?: boolean
  needsPayment?: boolean
  build: (ctx: {
    forwardOfficer: string
    amountComp: number
    amountDev: number
    defItems: string
    paymentForm: {
      challanNo: string
      challanDate: string
      paidAmount: string
      receiptNo: string
      paymentDate: string
      verificationRemarks: string
      paymentProofFile: string
    }
    actorName?: string
  }) => Omit<WorkflowActionInput, 'applicationNo' | 'actorId' | 'remark'>
}

const ACTION_DEFS: Record<string, ActionSpec> = {
  ASSIGN_TO_DRAFTSMAN: {
    key: 'ASSIGN_TO_DRAFTSMAN',
    label: 'Assign to Draftsman',
    className: 'btn btn-outline-primary btn-sm',
    needsForward: true,
    build: ({ forwardOfficer }) => ({
      action: 'ASSIGN_TO_DRAFTSMAN',
      status: 'UNDER_DRAFTSMAN_SCRUTINY',
      stage: 'Draftsman Scrutiny',
      pendingWithRole: 'DRAFTSMAN',
      forwardedToOfficer: forwardOfficer,
    }),
  },
  FORWARD_TO_ENGINEER: {
    key: 'FORWARD_TO_ENGINEER',
    label: 'Forward to Engineer',
    className: 'btn btn-outline-primary btn-sm',
    needsForward: true,
    build: ({ forwardOfficer }) => ({
      action: 'FORWARD_TO_ENGINEER',
      status: 'UNDER_ENGINEER_SCRUTINY',
      stage: 'Engineer Scrutiny',
      pendingWithRole: 'ENGINEER',
      forwardedToOfficer: forwardOfficer,
    }),
  },
  RECOMMEND_DEFICIENCY: {
    key: 'RECOMMEND_DEFICIENCY',
    label: 'Issue Deficiency',
    className: 'btn btn-outline-warning btn-sm',
    needsForward: true,
    needsDeficiency: true,
    build: ({ forwardOfficer, defItems }) => ({
      action: 'RECOMMEND_DEFICIENCY',
      status: 'COMPLIANCE_REQUIRED',
      stage: 'Deficiency Issued',
      pendingWithRole: 'TOWN_PLANNER',
      forwardedToOfficer: forwardOfficer,
      deficiencyItems: defItems.split('\n').map((s) => s.trim()).filter(Boolean),
    }),
  },
  MARK_POTENTIAL_NR: {
    key: 'MARK_POTENTIAL_NR',
    label: 'Mark Potential NR',
    className: 'btn btn-outline-danger btn-sm',
    needsForward: true,
    build: ({ forwardOfficer }) => ({
      action: 'MARK_POTENTIAL_NR',
      status: 'POTENTIALLY_NOT_REGULARIZABLE',
      stage: 'Planning Restriction',
      pendingWithRole: 'TOWN_PLANNER',
      forwardedToOfficer: forwardOfficer,
    }),
  },
  ENGINEER_VERIFIED: {
    key: 'ENGINEER_VERIFIED',
    label: 'Engineer Verified and Forward',
    className: 'btn btn-outline-primary btn-sm',
    needsForward: true,
    needsAmount: true,
    build: ({ forwardOfficer, amountComp, amountDev }) => ({
      action: 'ENGINEER_VERIFIED',
      status: 'UNDER_TOWN_PLANNER',
      stage: 'Town Planner Review',
      pendingWithRole: 'TOWN_PLANNER',
      forwardedToOfficer: forwardOfficer,
      amountUpdate: {
        stage: 'ENGINEER',
        compoundingFee: amountComp,
        developmentCharge: amountDev,
        remark: 'Engineer verified amount',
      },
    }),
  },
  TP_RECOMMENDED: {
    key: 'TP_RECOMMENDED',
    label: 'Recommend to ADTP',
    className: 'btn btn-outline-primary btn-sm',
    needsForward: true,
    needsAmount: true,
    build: ({ forwardOfficer, amountComp, amountDev }) => ({
      action: 'TP_RECOMMENDED',
      status: 'UNDER_ADTP',
      stage: 'ADTP Review',
      pendingWithRole: 'ADTP',
      forwardedToOfficer: forwardOfficer,
      amountUpdate: {
        stage: 'TP',
        compoundingFee: amountComp,
        developmentCharge: amountDev,
        remark: 'TP recommended amount',
      },
    }),
  },
  INTERNAL_RETURN: {
    key: 'INTERNAL_RETURN',
    label: 'Internal Return',
    className: 'btn btn-outline-secondary btn-sm',
    needsForward: true,
    build: ({ forwardOfficer }) => ({
      action: 'INTERNAL_RETURN',
      status: 'INTERNALLY_RETURNED',
      stage: 'Internal Return',
      pendingWithRole: 'DRAFTSMAN',
      forwardedToOfficer: forwardOfficer,
    }),
  },
  APPROVE_FOR_PAYMENT: {
    key: 'APPROVE_FOR_PAYMENT',
    label: 'Approve for Payment',
    className: 'btn btn-success btn-sm',
    needsForward: true,
    needsAmount: true,
    build: ({ forwardOfficer, amountComp, amountDev }) => ({
      action: 'APPROVE_FOR_PAYMENT',
      status: 'PAYMENT_VERIFICATION_PENDING',
      stage: 'Payment Verification',
      pendingWithRole: 'CLERK',
      forwardedToOfficer: forwardOfficer,
      amountUpdate: {
        stage: 'ADTP',
        compoundingFee: amountComp,
        developmentCharge: amountDev,
        remark: 'ADTP approved amount',
      },
    }),
  },
  REJECT_CASE: {
    key: 'REJECT_CASE',
    label: 'Reject Case',
    className: 'btn btn-outline-danger btn-sm',
    needsForward: true,
    build: ({ forwardOfficer }) => ({
      action: 'REJECT_CASE',
      status: 'REJECTED',
      stage: 'Rejected',
      pendingWithRole: 'ADTP',
      forwardedToOfficer: forwardOfficer,
    }),
  },
  MARK_NOT_REGULARIZABLE: {
    key: 'MARK_NOT_REGULARIZABLE',
    label: 'Mark Not Regularizable',
    className: 'btn btn-outline-danger btn-sm',
    needsForward: true,
    build: ({ forwardOfficer }) => ({
      action: 'MARK_NOT_REGULARIZABLE',
      status: 'NOT_REGULARIZABLE',
      stage: 'Not Regularizable',
      pendingWithRole: 'ADTP',
      forwardedToOfficer: forwardOfficer,
    }),
  },
  PAYMENT_MISMATCH: {
    key: 'PAYMENT_MISMATCH',
    label: 'Payment Mismatch',
    className: 'btn btn-outline-primary btn-sm',
    needsForward: true,
    needsPayment: true,
    build: ({ forwardOfficer, paymentForm }) => ({
      action: 'PAYMENT_MISMATCH',
      status: 'PAYMENT_MISMATCH',
      stage: 'Payment Clarification',
      pendingWithRole: 'ADTP',
      forwardedToOfficer: forwardOfficer,
      paymentUpdate: {
        status: 'MISMATCH',
        challanNo: paymentForm.challanNo,
        challanDate: paymentForm.challanDate,
        paidAmount: Number(paymentForm.paidAmount || 0),
        receiptNo: paymentForm.receiptNo,
        paymentDate: paymentForm.paymentDate,
        verificationRemarks: paymentForm.verificationRemarks,
        paymentProofFile: paymentForm.paymentProofFile,
      },
    }),
  },
  PAYMENT_VERIFIED: {
    key: 'PAYMENT_VERIFIED',
    label: 'Payment Verified',
    className: 'btn btn-outline-success btn-sm',
    needsForward: true,
    needsPayment: true,
    build: ({ forwardOfficer, paymentForm }) => ({
      action: 'PAYMENT_VERIFIED',
      status: 'PENDING_CERTIFICATE',
      stage: 'Certificate Queue',
      pendingWithRole: 'ADTP',
      forwardedToOfficer: forwardOfficer,
      paymentUpdate: {
        status: 'VERIFIED',
        challanNo: paymentForm.challanNo,
        challanDate: paymentForm.challanDate,
        paidAmount: Number(paymentForm.paidAmount || 0),
        receiptNo: paymentForm.receiptNo,
        paymentDate: paymentForm.paymentDate,
        verificationRemarks: paymentForm.verificationRemarks,
        paymentProofFile: paymentForm.paymentProofFile,
      },
    }),
  },
  GENERATE_CERTIFICATE: {
    key: 'GENERATE_CERTIFICATE',
    label: 'Generate Certificate',
    className: 'btn btn-success btn-sm',
    build: ({ actorName }) => ({
      action: 'GENERATE_CERTIFICATE',
      status: 'CERTIFICATE_ISSUED',
      stage: 'Certificate Issued',
      pendingWithRole: 'ADTP',
      forwardedToOfficer: actorName,
      additionalCertificateCondition: 'Subject to standard Gunthewari conditions.',
    }),
  },
}

export default function GunthewariCaseWorkspacePage() {
  const { lang } = useLanguage()
  const params = useParams<{ applicationNo: string }>()
  const applicationNo = decodeURIComponent(params.applicationNo)

  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [officers, setOfficers] = useState<DemoOfficer[]>([])
  const [role, setRole] = useState<DemoRoleId>('draftsman-1')
  const [app, setApp] = useState<GunthewariApplication | null>(null)
  const [tab, setTab] = useState<CaseTab>('Summary')
  const [remark, setRemark] = useState('')
  const [forwardOfficer, setForwardOfficer] = useState('')
  const [amountComp, setAmountComp] = useState(0)
  const [amountDev, setAmountDev] = useState(0)
  const [defItems, setDefItems] = useState('')
  const [paymentForm, setPaymentForm] = useState({ challanNo: '', challanDate: '', paidAmount: '', receiptNo: '', paymentDate: '', verificationRemarks: '', paymentProofFile: 'challan_proof_demo.pdf' })
  const [popup, setPopup] = useState<{ tone: 'success' | 'error' | 'warning'; title: string; description: string } | null>(null)

  async function load() {
    const [target, allOfficers, demoRole] = await Promise.all([
      service.getApplication(applicationNo),
      service.getOfficers(),
      service.getDemoRole(),
    ])

    setApp(target)
    setOfficers(allOfficers)
    setRole(demoRole)
    setForwardOfficer(target?.pendingWithOfficer ?? allOfficers[0]?.name ?? '')
    setAmountComp(target?.tpRecommendedAmount?.compoundingFee ?? target?.engineerVerifiedAmount?.compoundingFee ?? target?.architectPreliminaryAmount.compoundingFee ?? 0)
    setAmountDev(target?.tpRecommendedAmount?.developmentCharge ?? target?.engineerVerifiedAmount?.developmentCharge ?? target?.architectPreliminaryAmount.developmentCharge ?? 0)
  }

  useEffect(() => { load() }, [applicationNo])

  async function switchRole(nextRole: DemoRoleId) {
    await service.setDemoRole(nextRole)
    setRole(nextRole)
  }

  const actor = useMemo(() => officers.find((o) => o.demoRoleId === role), [officers, role])
  const roleProfile = ROLE_PROFILES[role]
  const roleActions = roleProfile.actions.map((k) => ACTION_DEFS[k]).filter(Boolean)

  const roleThemeKey: ThemeRole = (role === 'assignment-user' || role.startsWith('draftsman'))
    ? 'draftsman'
    : role.startsWith('engineer')
      ? 'engineer'
      : role

  useEffect(() => {
    if (!roleProfile.tabs.includes(tab)) {
      setTab(roleProfile.tabs[0])
    }
  }, [role, roleProfile, tab])

  if (!app) {
    return (
      <div className="dept-layout">
        <DeptSidebar deptKey="town-planning" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} />
        <main className="erp-main">
          <GunthewariBreadcrumb current="Case Workspace" />
          <div className="alert alert-warning">Application not found.</div>
        </main>
      </div>
    )
  }

  const totalDocs = app.documents.length
  const acceptedDocs = app.documents.filter((d) => d.scrutinyStatus === 'ACCEPTED').length
  const deficientDocs = app.documents.filter((d) => d.scrutinyStatus === 'DEFICIENT').length
  const naDocs = app.documents.filter((d) => d.scrutinyStatus === 'NOT_APPLICABLE').length

  const workflowSteps = [
    { key: 'DRAFTSMAN', en: 'Draftsman', mr: 'ड्राफ्ट्समन' },
    { key: 'ENGINEER', en: 'Engineer', mr: 'अभियंता' },
    { key: 'TP', en: 'Town Planner', mr: 'टाऊन प्लॅनर' },
    { key: 'ADTP', en: 'ADTP', mr: 'एडीटीपी' },
    { key: 'PAYMENT', en: 'Payment', mr: 'देयक' },
    { key: 'CERT', en: 'Certificate', mr: 'प्रमाणपत्र' },
  ]

  const stageByStatus: Record<string, number> = {
    SUBMITTED: 0,
    PENDING_ASSIGNMENT: 0,
    UNDER_DRAFTSMAN_SCRUTINY: 0,
    DOCUMENT_DEFICIENCY_FOUND: 0,
    POTENTIALLY_NOT_REGULARIZABLE: 0,
    UNDER_ENGINEER_SCRUTINY: 1,
    SITE_INSPECTION_PENDING: 1,
    SITE_INSPECTION_COMPLETED: 1,
    UNDER_TOWN_PLANNER: 2,
    COMPLIANCE_REQUIRED: 2,
    COMPLIANCE_SUBMITTED: 2,
    INTERNALLY_RETURNED: 2,
    UNDER_ADTP: 3,
    APPROVED_FOR_PAYMENT: 3,
    PAYMENT_PENDING: 4,
    PAYMENT_VERIFICATION_PENDING: 4,
    PAYMENT_MISMATCH: 4,
    PAYMENT_VERIFIED: 4,
    PENDING_CERTIFICATE: 5,
    CERTIFICATE_ISSUED: 5,
    REJECTED: 3,
    NOT_REGULARIZABLE: 3,
  }

  const stageIndex = stageByStatus[app.status] ?? 0
  const progressPct = Math.round(((stageIndex + 1) / workflowSteps.length) * 100)

  const showForward = roleActions.some((a) => a.needsForward)
  const showAmount = roleActions.some((a) => a.needsAmount)
  const showDeficiency = roleActions.some((a) => a.needsDeficiency)
  const showPayment = roleActions.some((a) => a.needsPayment)

  const paymentMismatch = app.adtpApprovedAmount && Number(paymentForm.paidAmount || 0) !== app.adtpApprovedAmount.total

  const L = {
    caseWorkspace: lang === 'mr' ? 'केस कार्यक्षेत्र' : 'Case Workspace',
    pendingDays: lang === 'mr' ? 'प्रलंबित दिवस' : 'Pending Days',
    currentDesk: lang === 'mr' ? 'सध्याचे डेस्क' : 'Current Desk',
    roleActionOnly: lang === 'mr' ? 'या भूमिकेसाठी फक्त नेमून दिलेल्या कृती उपलब्ध आहेत' : 'Role can only use assigned actions',
    progress: lang === 'mr' ? 'केस प्रगती' : 'Case Progress',
    completion: lang === 'mr' ? 'पूर्णता' : 'Completion',
    actionPanel: lang === 'mr' ? 'भूमिका कृती पॅनेल' : 'Role Action Panel',
    actionGuard: lang === 'mr' ? 'ही भूमिका फक्त खालील कृती करू शकते. इतर कृती अवरोधित आहेत.' : 'This role can only execute the actions shown below. Other actions are blocked.',
    backQueue: lang === 'mr' ? 'रांगेकडे परत' : 'Back to Queue',
    openReports: lang === 'mr' ? 'रिपोर्ट उघडा' : 'Open Reports',
  }

  async function runAction(actionDef: ActionSpec) {
    if (!actor) return
    if (!remark.trim()) {
      setPopup({ tone: 'warning', title: 'Remark Required', description: 'Please enter a remark before workflow action.' })
      return
    }
    if (actionDef.needsForward && !forwardOfficer.trim()) {
      setPopup({ tone: 'warning', title: 'Forward Officer Required', description: 'Please select forward officer for this action.' })
      return
    }
    if (actionDef.needsDeficiency && !defItems.trim()) {
      setPopup({ tone: 'warning', title: 'Deficiency Items Required', description: 'Please enter at least one deficiency item.' })
      return
    }

    try {
      const response = await service.performAction({
        ...actionDef.build({ forwardOfficer, amountComp, amountDev, defItems, paymentForm, actorName: actor.name }),
        applicationNo: app.applicationNo,
        actorId: actor.id,
        remark,
      })
      setApp(response)
      setRemark('')
      setPopup({ tone: 'success', title: 'Workflow Updated', description: `${actionDef.label} completed in simulation mode.` })
    } catch (error) {
      const description = error instanceof Error ? error.message : 'Action failed in simulation.'
      setPopup({ tone: 'error', title: 'Action Blocked', description })
    }
  }

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey="town-planning" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} />
      <main className="erp-main">
        <GunthewariBreadcrumb current={L.caseWorkspace} />

        <div className="dash-dept-header" style={{ marginBottom: 12 }}>
          <button type="button" className="dept-sidebar-toggle-btn" onClick={() => setSidebarOpen((v) => !v)}>
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
          </button>
          <div className="dash-dept-info">
            <h1 className="dash-dept-title">{L.caseWorkspace}: {app.applicationNo}</h1>
            <p className="dash-dept-desc">{app.applicantName} | {app.ward} | {app.village} | {appSurveyOrGat(app)} | {L.pendingDays}: {app.daysPending}</p>
          </div>
          <StatusBadge status={app.status} />
        </div>

        <DemoRoleSwitcher value={role} officers={officers} onChange={switchRole} />

        <div className={`gw-role-theme gw-role-theme-${roleThemeKey} gw-case-shell`}>
        <div className="erp-card gw-case-progress-card" style={{ marginBottom: 12 }}>
          <div className="d-flex justify-content-between align-items-center flex-wrap" style={{ gap: 10 }}>
            <h6 className="mb-0">{L.currentDesk}: {roleProfile.label}</h6>
            <span className="badge text-bg-light" style={{ border: '1px solid #dbeafe' }}>{L.roleActionOnly}</span>
          </div>

          <div className="gw-case-progress-header">
            <span>{L.progress}</span>
            <strong>{L.completion}: {progressPct}%</strong>
          </div>
          <div className="gw-case-progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressPct}>
            <div className="gw-case-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>

          <div className="gw-case-arrow-flow">
            {workflowSteps.map((step, idx) => (
              <div key={step.key} className={`gw-case-arrow-step ${idx < stageIndex ? 'done' : ''} ${idx === stageIndex ? 'current' : ''}`}>
                <span className="gw-case-arrow-badge">{idx + 1}</span>
                <span>{lang === 'mr' ? step.mr : step.en}</span>
                {idx < workflowSteps.length - 1 && <i className="bi bi-chevron-right" aria-hidden="true" />}
              </div>
            ))}
          </div>
        </div>

        <div className="dash-view-tabs gw-case-tabs" style={{ marginBottom: 12 }}>
          {roleProfile.tabs.map((t) => (
            <button key={t} type="button" className={`dash-view-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        <div className="erp-card gw-case-content-card" style={{ marginBottom: 12 }}>
          {tab === 'Summary' && (
            <div className="row g-3 gw-case-summary-grid">
              <div className="col-md-4 gw-case-summary-item"><strong>Applicant:</strong> {app.applicantName}</div>
              <div className="col-md-4 gw-case-summary-item"><strong>Mobile:</strong> {app.mobileNumber}</div>
              <div className="col-md-4 gw-case-summary-item"><strong>Current Stage:</strong> {app.currentStage}</div>
              <div className="col-md-4 gw-case-summary-item"><strong>Ward:</strong> {app.ward}</div>
              <div className="col-md-4 gw-case-summary-item"><strong>Village:</strong> {app.village}</div>
              <div className="col-md-4 gw-case-summary-item"><strong>Use:</strong> {app.useType}</div>
              <div className="col-md-4 gw-case-summary-item"><strong>Plot:</strong> {app.plotAreaSqm} sqm</div>
              <div className="col-md-4 gw-case-summary-item"><strong>Built-up:</strong> {app.builtUpAreaSqm} sqm</div>
              <div className="col-md-4 gw-case-summary-item"><strong>Pending With:</strong> {app.pendingWithOfficer}</div>
              {app.demoCaseTag && <div className="col-12"><span className="badge text-bg-info">{app.demoCaseTag}</span></div>}
            </div>
          )}

          {tab === 'Documents' && (
            <div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead><tr><th>Document</th><th>Submitted</th><th>File</th><th>Scrutiny</th><th>Remark</th></tr></thead>
                <tbody>
                  {app.documents.map((doc) => (
                    <tr key={doc.code}>
                      <td>{doc.name}</td>
                      <td>{doc.uploaded ? 'Yes' : 'No'}</td>
                      <td>{doc.uploaded ? <span className="badge text-bg-secondary">{doc.fileName}</span> : '-'}</td>
                      <td>{doc.scrutinyStatus ?? '-'}</td>
                      <td>{doc.scrutinyRemark ?? '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'Document Checklist' && (
            <div>
              <div className="row g-2" style={{ marginBottom: 8 }}>
                <div className="col-md-3"><div className="alert alert-light mb-0">Total: <strong>{totalDocs}</strong></div></div>
                <div className="col-md-3"><div className="alert alert-success mb-0">Accepted: <strong>{acceptedDocs}</strong></div></div>
                <div className="col-md-3"><div className="alert alert-danger mb-0">Deficient: <strong>{deficientDocs}</strong></div></div>
                <div className="col-md-3"><div className="alert alert-secondary mb-0">N/A: <strong>{naDocs}</strong></div></div>
              </div>
              <p style={{ marginBottom: 0, fontSize: '0.85rem' }}>Draftsman outcome choices: Complete -&gt; Forward to Engineer | Deficiencies Found -&gt; Recommend Deficiency | Potentially Not Regularizable.</p>
            </div>
          )}

          {tab === 'Planning Scrutiny' && (
            <div className="row g-3">
              <div className="col-md-4"><strong>Reservation Affected:</strong> {app.draftsmanPlanning.reservationAffected}</div>
              <div className="col-md-4"><strong>DP Road Affected:</strong> {app.draftsmanPlanning.dpRoadAffected}</div>
              <div className="col-md-4"><strong>Blue Line:</strong> {app.draftsmanPlanning.blueLineAffected}</div>
              <div className="col-md-4"><strong>Red Line:</strong> {app.draftsmanPlanning.redLineAffected}</div>
              <div className="col-md-4"><strong>Buffer Zone:</strong> {app.draftsmanPlanning.bufferZoneAffected}</div>
              <div className="col-md-4"><strong>Public Purpose:</strong> {app.draftsmanPlanning.publicPurposeImpact}</div>
              <div className="col-md-12"><strong>Other Restriction:</strong> {app.draftsmanPlanning.otherRestriction || '-'}</div>
              <div className="col-md-12"><strong>Planning Remark:</strong> {app.draftsmanPlanning.planningRemark || '-'}</div>
              <div className="col-md-12"><strong>Preliminary Eligibility:</strong> {app.draftsmanPlanning.preliminaryEligibility}</div>
            </div>
          )}

          {tab === 'Engineer / Site Inspection' && (
            <div className="row g-3">
              <div className="col-md-4"><strong>Inspection Date:</strong> {app.engineerScrutiny.siteInspectionDate?.slice(0, 10) || '-'}</div>
              <div className="col-md-4"><strong>Site Inspection Completed:</strong> {app.engineerScrutiny.siteInspectionCompleted ? 'Yes' : 'No'}</div>
              <div className="col-md-4"><strong>Property Found:</strong> {app.engineerScrutiny.propertyFound ? 'Yes' : 'No'}</div>
              <div className="col-md-4"><strong>Documents Verified:</strong> {app.engineerScrutiny.documentsVerified ? 'Yes' : 'No'}</div>
              <div className="col-md-4"><strong>Plan Matches Site:</strong> {app.engineerScrutiny.planMatchesSite ? 'Yes' : 'No'}</div>
              <div className="col-md-4"><strong>Major Discrepancy:</strong> {app.engineerScrutiny.majorDiscrepancy ? 'Yes' : 'No'}</div>
              <div className="col-md-12"><strong>Observation:</strong> {app.engineerScrutiny.observation || '-'}</div>
              <div className="col-md-12"><strong>Recommendation:</strong> {app.engineerScrutiny.recommendation}</div>
              <div className="col-md-12"><strong>Mandatory Upload:</strong> {app.engineerScrutiny.reportFileName || 'Site Inspection Report not uploaded'}</div>
            </div>
          )}

          {tab === 'Amount / Demand' && (
            <div className="table-responsive">
              <table className="table table-bordered table-sm align-middle">
                <thead><tr><th>Stage</th><th>Compounding Fee</th><th>Development Charge</th><th>Total</th><th>Updated By</th><th>Remark</th></tr></thead>
                <tbody>
                  <tr><td>Architect Preliminary</td><td>{app.architectPreliminaryAmount.compoundingFee.toLocaleString('en-IN')}</td><td>{app.architectPreliminaryAmount.developmentCharge.toLocaleString('en-IN')}</td><td>{app.architectPreliminaryAmount.total.toLocaleString('en-IN')}</td><td>{app.architectPreliminaryAmount.updatedBy}</td><td>{app.architectPreliminaryAmount.remark || '-'}</td></tr>
                  <tr><td>Engineer Verified</td><td>{app.engineerVerifiedAmount?.compoundingFee.toLocaleString('en-IN') || '-'}</td><td>{app.engineerVerifiedAmount?.developmentCharge.toLocaleString('en-IN') || '-'}</td><td>{app.engineerVerifiedAmount?.total.toLocaleString('en-IN') || '-'}</td><td>{app.engineerVerifiedAmount?.updatedBy || '-'}</td><td>{app.engineerVerifiedAmount?.remark || '-'}</td></tr>
                  <tr><td>TP Recommended</td><td>{app.tpRecommendedAmount?.compoundingFee.toLocaleString('en-IN') || '-'}</td><td>{app.tpRecommendedAmount?.developmentCharge.toLocaleString('en-IN') || '-'}</td><td>{app.tpRecommendedAmount?.total.toLocaleString('en-IN') || '-'}</td><td>{app.tpRecommendedAmount?.updatedBy || '-'}</td><td>{app.tpRecommendedAmount?.remark || '-'}</td></tr>
                  <tr><td>ADTP Approved</td><td>{app.adtpApprovedAmount?.compoundingFee.toLocaleString('en-IN') || '-'}</td><td>{app.adtpApprovedAmount?.developmentCharge.toLocaleString('en-IN') || '-'}</td><td>{app.adtpApprovedAmount?.total.toLocaleString('en-IN') || '-'}</td><td>{app.adtpApprovedAmount?.updatedBy || '-'}</td><td>{app.adtpApprovedAmount?.remark || '-'}</td></tr>
                </tbody>
              </table>
            </div>
          )}

          {tab === 'Deficiency / Compliance' && (
            <div>
              <h6>Deficiency Rounds</h6>
              {app.deficiencies.length === 0 ? <p>No deficiency round issued yet.</p> : (
                <ul>
                  {app.deficiencies.map((d) => (
                    <li key={d.round}>Round {d.round} - {d.issuedAt.slice(0, 10)} - {d.issuedBy} - {d.status} - {d.items.join('; ')}</li>
                  ))}
                </ul>
              )}
              <h6>Compliance Rounds</h6>
              {app.compliances.length === 0 ? <p>No compliance uploaded.</p> : (
                <ul>
                  {app.compliances.map((c) => (
                    <li key={c.round}>Round {c.round} - {c.submittedAt.slice(0, 10)} - {c.submittedBy} - {c.writtenCompliance}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === 'Payment' && (
            <div className="row g-3">
              <div className="col-md-4"><strong>Demand No:</strong> {app.payment?.demandNo || '-'}</div>
              <div className="col-md-4"><strong>Approved Amount:</strong> {app.adtpApprovedAmount?.total.toLocaleString('en-IN') || '-'}</div>
              <div className="col-md-4"><strong>Payment Status:</strong> {app.payment?.status || 'PENDING'}</div>
              <div className="col-md-4"><label className="form-label">Challan No.</label><input className="form-control" value={paymentForm.challanNo} onChange={(e) => setPaymentForm({ ...paymentForm, challanNo: e.target.value })} /></div>
              <div className="col-md-4"><label className="form-label">Challan Date</label><input type="date" className="form-control" value={paymentForm.challanDate} onChange={(e) => setPaymentForm({ ...paymentForm, challanDate: e.target.value })} /></div>
              <div className="col-md-4"><label className="form-label">Paid Amount</label><input type="number" className="form-control" value={paymentForm.paidAmount} onChange={(e) => setPaymentForm({ ...paymentForm, paidAmount: e.target.value })} /></div>
              <div className="col-md-4"><label className="form-label">Receipt No.</label><input className="form-control" value={paymentForm.receiptNo} onChange={(e) => setPaymentForm({ ...paymentForm, receiptNo: e.target.value })} /></div>
              <div className="col-md-4"><label className="form-label">Payment Date</label><input type="date" className="form-control" value={paymentForm.paymentDate} onChange={(e) => setPaymentForm({ ...paymentForm, paymentDate: e.target.value })} /></div>
              <div className="col-md-4"><label className="form-label">Payment Proof File</label><input className="form-control" value={paymentForm.paymentProofFile} onChange={(e) => setPaymentForm({ ...paymentForm, paymentProofFile: e.target.value })} /></div>
              <div className="col-12"><label className="form-label">Verification Remarks</label><textarea className="form-control" rows={2} value={paymentForm.verificationRemarks} onChange={(e) => setPaymentForm({ ...paymentForm, verificationRemarks: e.target.value })} /></div>
              {paymentMismatch && <div className="col-12"><div className="alert alert-danger">Paid amount differs from ADTP approved amount. Use Payment Mismatch.</div></div>}
            </div>
          )}

          {tab === 'Movement History' && (
            <div className="table-responsive">
              <table className="table table-sm table-striped align-middle">
                <thead><tr><th>Date/Time</th><th>Officer</th><th>Role</th><th>Action</th><th>Remark</th><th>Forwarded To</th></tr></thead>
                <tbody>
                  {[...app.movementHistory].sort((a, b) => a.timestamp.localeCompare(b.timestamp)).map((m) => (
                    <tr key={m.id}>
                      <td>{new Date(m.timestamp).toLocaleString('en-IN')}</td>
                      <td>{m.officerName}</td>
                      <td>{m.officerRole}</td>
                      <td>{m.action}</td>
                      <td>{m.remark}</td>
                      <td>{m.forwardedTo || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'Certificate' && (
            <div>
              {app.certificate ? (
                <div style={{ border: '1px solid #cbd5e1', padding: 16, borderRadius: 12 }}>
                  <h5 style={{ marginBottom: 12 }}>Final Gunthewari Certificate Preview</h5>
                  <p><strong>Certificate No:</strong> {app.certificate.certificateNo}</p>
                  <p><strong>Issue Date:</strong> {app.certificate.issueDate}</p>
                  <p><strong>Application No:</strong> {app.applicationNo}</p>
                  <p><strong>Applicant:</strong> {app.applicantName}</p>
                  <p><strong>Property:</strong> {app.village}, {app.ward}, Plot {app.plotNo}</p>
                  <p><strong>Approved Area:</strong> {app.builtUpAreaSqm} sq.m.</p>
                  <p><strong>Issuing Authority:</strong> {app.certificate.issuingAuthority}</p>
                  <p><strong>Additional Condition:</strong> {app.certificate.additionalCondition || '-'}</p>
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => window.print()}>
                    <i className="bi bi-printer me-1" />Print Preview
                  </button>
                </div>
              ) : (
                <div className="alert alert-light">Certificate has not been generated for this case.</div>
              )}
            </div>
          )}
        </div>

        <div className="erp-card gw-bpms-card gw-case-action-panel">
          <h6 style={{ marginBottom: 10 }}>{L.actionPanel} - {roleProfile.label}</h6>
          <p style={{ fontSize: '0.82rem', color: '#475569' }}>{L.actionGuard}</p>

          <div className="row g-3">
            {showForward && (
              <div className="col-md-4">
                <label className="form-label">Forward To</label>
                <select className="form-select" value={forwardOfficer} onChange={(e) => setForwardOfficer(e.target.value)}>
                  {officers.map((o) => <option key={o.id} value={o.name}>{o.designation} - {o.name}</option>)}
                </select>
              </div>
            )}
            {showAmount && (
              <>
                <div className="col-md-4">
                  <label className="form-label">Compounding Fee</label>
                  <input className="form-control" type="number" value={amountComp} onChange={(e) => setAmountComp(Number(e.target.value))} />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Development Charge</label>
                  <input className="form-control" type="number" value={amountDev} onChange={(e) => setAmountDev(Number(e.target.value))} />
                </div>
              </>
            )}
            {showDeficiency && (
              <div className="col-12">
                <label className="form-label">Deficiency Items (one per line)</label>
                <textarea className="form-control" rows={2} value={defItems} onChange={(e) => setDefItems(e.target.value)} />
              </div>
            )}
            {showPayment && (
              <div className="col-12">
                <div className="alert alert-info mb-0">Use Payment tab fields, then execute Payment Mismatch or Payment Verified.</div>
              </div>
            )}
            <div className="col-12">
              <label className="form-label">Action Remark (mandatory)</label>
              <textarea className="form-control" rows={2} value={remark} onChange={(e) => setRemark(e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {roleActions.map((actionDef) => (
              <button key={actionDef.key} type="button" className={actionDef.className} onClick={() => runAction(actionDef)}>
                {actionDef.label}
              </button>
            ))}
          </div>

          <div style={{ marginTop: 12 }}>
            <Link href="/town-planning/gunthewari/queue" className="btn btn-outline-secondary btn-sm me-2">{L.backQueue}</Link>
            <Link href="/town-planning/gunthewari/reports" className="btn btn-outline-dark btn-sm">{L.openReports}</Link>
          </div>
        </div>

        {popup && (
          <ErpPopup
            tone={popup.tone}
            title={popup.title}
            description={popup.description}
            onClose={() => setPopup(null)}
          />
        )}
        </div>
      </main>
    </div>
  )
}
