import { createSeedApplications, DEMO_OTP, DOCUMENT_MASTER, OFFICERS } from './mockData'
import type {
  DemoRoleId,
  FeeSnapshot,
  GunthewariApplication,
  GunthewariDashboard,
  GunthewariReportRow,
  GunthewariService,
  PublicApplicationInput,
  WorkflowActionInput,
} from './types'

interface Store {
  applications: GunthewariApplication[]
  demoRole: DemoRoleId
}

const STORE_KEY = 'smkc_gunthewari_demo_store_v1'

function normalizeDemoRole(role: DemoRoleId): DemoRoleId {
  if (role === 'assignment-user') return 'draftsman-1'
  if (role === 'draftsman-2') return 'draftsman-1'
  if (role === 'engineer-2') return 'engineer-1'
  return role
}

type SubmissionLocation = 'Sangli' | 'Kupwad' | 'Miraj'

function normalizeSubmissionLocation(village: string): SubmissionLocation {
  const v = village.trim().toLowerCase()
  if (v === 'sangli' || v.includes('sangli')) return 'Sangli'
  if (v === 'kupwad' || v.includes('kupwad')) return 'Kupwad'
  if (v === 'miraj' || v.includes('miraj')) return 'Miraj'
  return 'Sangli'
}

function draftsmanForLocation(location: SubmissionLocation): string {
  const mapping: Record<SubmissionLocation, string> = {
    Sangli: 'Nilesh Pawar',
    Kupwad: 'Vaibhav Koli',
    Miraj: 'Nilesh Pawar',
  }
  return mapping[location]
}

function buildInitialStore(): Store {
  return {
    applications: createSeedApplications(),
    demoRole: 'draftsman-1',
  }
}

function readStore(): Store {
  if (typeof window === 'undefined') {
    return buildInitialStore()
  }

  const raw = localStorage.getItem(STORE_KEY)
  if (!raw) {
    const initial = buildInitialStore()
    localStorage.setItem(STORE_KEY, JSON.stringify(initial))
    return initial
  }

  try {
    const parsed = JSON.parse(raw) as Store
    if (!Array.isArray(parsed.applications) || !parsed.demoRole) {
      throw new Error('invalid store')
    }
    parsed.demoRole = normalizeDemoRole(parsed.demoRole)
    return parsed
  } catch {
    const initial = buildInitialStore()
    localStorage.setItem(STORE_KEY, JSON.stringify(initial))
    return initial
  }
}

function writeStore(store: Store): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORE_KEY, JSON.stringify(store))
}

function nowIso(): string {
  return new Date().toISOString()
}

function fullNameForActor(actorId: string): string {
  return OFFICERS.find((o) => o.id === actorId)?.name ?? 'Demo Officer'
}

function roleForActor(actorId: string): GunthewariApplication['pendingWithRole'] {
  return OFFICERS.find((o) => o.id === actorId)?.role ?? 'ASSIGNMENT_USER'
}

function recalcPendingDays(app: GunthewariApplication): GunthewariApplication {
  const d = new Date(app.applicationDate)
  const diff = Math.max(0, Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24)))
  return { ...app, daysPending: diff }
}

function amountSnapshotFromAction(input: WorkflowActionInput, actorName: string): FeeSnapshot | null {
  if (!input.amountUpdate) return null
  return {
    compoundingFee: input.amountUpdate.compoundingFee,
    developmentCharge: input.amountUpdate.developmentCharge,
    total: input.amountUpdate.compoundingFee + input.amountUpdate.developmentCharge,
    updatedBy: actorName,
    updatedAt: nowIso(),
    remark: input.amountUpdate.remark,
  }
}

const ALLOWED_ACTIONS_BY_ROLE: Record<GunthewariApplication['pendingWithRole'], string[]> = {
  ASSIGNMENT_USER: ['ASSIGN_TO_DRAFTSMAN'],
  DRAFTSMAN: ['FORWARD_TO_ENGINEER', 'RECOMMEND_DEFICIENCY', 'MARK_POTENTIAL_NR'],
  ENGINEER: ['ENGINEER_VERIFIED'],
  TOWN_PLANNER: ['TP_RECOMMENDED', 'INTERNAL_RETURN'],
  ADTP: ['APPROVE_FOR_PAYMENT', 'REJECT_CASE', 'MARK_NOT_REGULARIZABLE', 'GENERATE_CERTIFICATE'],
  CLERK: ['PAYMENT_MISMATCH', 'PAYMENT_VERIFIED'],
}

export class MockGunthewariService implements GunthewariService {
  async getDocumentMaster() {
    return DOCUMENT_MASTER
  }

  async getOfficers() {
    return OFFICERS
  }

  async getDemoRole() {
    return readStore().demoRole
  }

  async setDemoRole(role: DemoRoleId) {
    const store = readStore()
    store.demoRole = normalizeDemoRole(role)
    writeStore(store)
  }

  async listApplications() {
    return readStore().applications.map(recalcPendingDays)
  }

  async getApplication(applicationNo: string) {
    const app = readStore().applications.find((a) => a.applicationNo === applicationNo)
    return app ? recalcPendingDays(app) : null
  }

  async getDashboard(role: DemoRoleId): Promise<GunthewariDashboard> {
    const apps = readStore().applications
    const normalizedRole = normalizeDemoRole(role)

    const roleMaps: Record<DemoRoleId, Array<{ label: string; statuses: string[]; icon: string; tone: 'primary' | 'success' | 'warning' | 'danger' | 'info' }>> = {
      'assignment-user': [
        { label: 'Assigned', statuses: ['UNDER_DRAFTSMAN_SCRUTINY'], icon: 'bi-clipboard-check-fill', tone: 'primary' },
        { label: 'Deficient', statuses: ['DOCUMENT_DEFICIENCY_FOUND', 'COMPLIANCE_REQUIRED'], icon: 'bi-exclamation-triangle-fill', tone: 'danger' },
        { label: 'Potential NR', statuses: ['POTENTIALLY_NOT_REGULARIZABLE'], icon: 'bi-ban', tone: 'warning' },
        { label: 'Forwarded', statuses: ['UNDER_ENGINEER_SCRUTINY', 'SITE_INSPECTION_PENDING', 'SITE_INSPECTION_COMPLETED'], icon: 'bi-check2-circle', tone: 'success' },
      ],
      'draftsman-1': [
        { label: 'Assigned', statuses: ['UNDER_DRAFTSMAN_SCRUTINY'], icon: 'bi-clipboard-check-fill', tone: 'primary' },
        { label: 'Deficient', statuses: ['DOCUMENT_DEFICIENCY_FOUND', 'COMPLIANCE_REQUIRED'], icon: 'bi-exclamation-triangle-fill', tone: 'danger' },
        { label: 'Potential NR', statuses: ['POTENTIALLY_NOT_REGULARIZABLE'], icon: 'bi-ban', tone: 'warning' },
        { label: 'Forwarded', statuses: ['UNDER_ENGINEER_SCRUTINY', 'SITE_INSPECTION_PENDING', 'SITE_INSPECTION_COMPLETED'], icon: 'bi-check2-circle', tone: 'success' },
      ],
      'draftsman-2': [
        { label: 'Assigned', statuses: ['UNDER_DRAFTSMAN_SCRUTINY'], icon: 'bi-clipboard-check-fill', tone: 'primary' },
        { label: 'Deficient', statuses: ['DOCUMENT_DEFICIENCY_FOUND', 'COMPLIANCE_REQUIRED'], icon: 'bi-exclamation-triangle-fill', tone: 'danger' },
        { label: 'Potential NR', statuses: ['POTENTIALLY_NOT_REGULARIZABLE'], icon: 'bi-ban', tone: 'warning' },
        { label: 'Forwarded', statuses: ['UNDER_ENGINEER_SCRUTINY', 'SITE_INSPECTION_PENDING', 'SITE_INSPECTION_COMPLETED'], icon: 'bi-check2-circle', tone: 'success' },
      ],
      'engineer-1': [
        { label: 'Assigned', statuses: ['UNDER_ENGINEER_SCRUTINY'], icon: 'bi-tools', tone: 'primary' },
        { label: 'Site Inspection Pending', statuses: ['SITE_INSPECTION_PENDING'], icon: 'bi-geo-alt-fill', tone: 'warning' },
        { label: 'Inspection Completed', statuses: ['SITE_INSPECTION_COMPLETED'], icon: 'bi-check2-square', tone: 'success' },
        { label: 'Returned', statuses: ['INTERNALLY_RETURNED'], icon: 'bi-arrow-counterclockwise', tone: 'danger' },
      ],
      'engineer-2': [
        { label: 'Assigned', statuses: ['UNDER_ENGINEER_SCRUTINY'], icon: 'bi-tools', tone: 'primary' },
        { label: 'Site Inspection Pending', statuses: ['SITE_INSPECTION_PENDING'], icon: 'bi-geo-alt-fill', tone: 'warning' },
        { label: 'Inspection Completed', statuses: ['SITE_INSPECTION_COMPLETED'], icon: 'bi-check2-square', tone: 'success' },
        { label: 'Returned', statuses: ['INTERNALLY_RETURNED'], icon: 'bi-arrow-counterclockwise', tone: 'danger' },
      ],
      'town-planner': [
        { label: 'Pending Review', statuses: ['UNDER_TOWN_PLANNER'], icon: 'bi-eye-fill', tone: 'primary' },
        { label: 'Compliance', statuses: ['COMPLIANCE_SUBMITTED', 'COMPLIANCE_REQUIRED'], icon: 'bi-file-earmark-diff-fill', tone: 'warning' },
        { label: 'Returned', statuses: ['INTERNALLY_RETURNED'], icon: 'bi-arrow-return-left', tone: 'danger' },
        { label: 'Forwarded', statuses: ['UNDER_ADTP'], icon: 'bi-send-check-fill', tone: 'success' },
      ],
      adtp: [
        { label: 'Pending Decision', statuses: ['UNDER_ADTP'], icon: 'bi-hourglass-split', tone: 'warning' },
        { label: 'Approved for Payment', statuses: ['APPROVED_FOR_PAYMENT', 'PAYMENT_PENDING'], icon: 'bi-receipt-cutoff', tone: 'info' },
        { label: 'Rejected/NR', statuses: ['REJECTED', 'NOT_REGULARIZABLE'], icon: 'bi-x-octagon-fill', tone: 'danger' },
        { label: 'Certificate Pending', statuses: ['PENDING_CERTIFICATE'], icon: 'bi-award-fill', tone: 'primary' },
      ],
      clerk: [
        { label: 'Verification Pending', statuses: ['PAYMENT_VERIFICATION_PENDING'], icon: 'bi-cash-stack', tone: 'warning' },
        { label: 'Verified', statuses: ['PAYMENT_VERIFIED'], icon: 'bi-check-circle-fill', tone: 'success' },
        { label: 'Mismatch', statuses: ['PAYMENT_MISMATCH'], icon: 'bi-exclamation-diamond-fill', tone: 'danger' },
        { label: 'Demand Generated', statuses: ['APPROVED_FOR_PAYMENT', 'PAYMENT_PENDING'], icon: 'bi-file-earmark-text-fill', tone: 'info' },
      ],
    }

    const cards = roleMaps[normalizedRole].map((def) => ({
      ...def,
      value: apps.filter((a) => def.statuses.includes(a.status)).length,
    }))

    return { cards }
  }

  async getReportRows() {
    const apps = readStore().applications
    return apps.map<GunthewariReportRow>((app) => ({
      applicationNo: app.applicationNo,
      applicantName: app.applicantName,
      ward: app.ward,
      village: app.village,
      surveyOrGat: app.surveyNo ? `Survey ${app.surveyNo}` : `Gat ${app.gatNo ?? '-'}`,
      status: app.status,
      pendingWith: app.pendingWithOfficer,
      daysPending: app.daysPending,
      architectTotal: app.architectPreliminaryAmount.total,
      engineerTotal: app.engineerVerifiedAmount?.total ?? 0,
      tpTotal: app.tpRecommendedAmount?.total ?? 0,
      adtpTotal: app.adtpApprovedAmount?.total ?? 0,
      paidAmount: app.payment?.paidAmount ?? 0,
      certificateNo: app.certificate?.certificateNo ?? '',
    }))
  }

  async submitPublicApplication(input: PublicApplicationInput) {
    if (DEMO_OTP !== '123456') {
      throw new Error('Demo OTP config mismatch')
    }

    const store = readStore()
    const next = store.applications.length + 1
    const appNo = `GW/2026/${String(next).padStart(4, '0')}`
    const assignedLocation = normalizeSubmissionLocation(input.village)
    const assignedOfficer = draftsmanForLocation(assignedLocation)

    const total = input.preliminaryCompoundingFee + input.preliminaryDevelopmentCharge
    const mappedDocs = DOCUMENT_MASTER.map((doc) => {
      const found = input.uploadedDocs.find((d) => d.code === doc.code)
      return {
        code: doc.code,
        name: doc.name,
        fileName: found?.fileName ?? '',
        uploaded: Boolean(found),
        scrutinyStatus: found ? 'ACCEPTED' : 'NOT_APPLICABLE',
        scrutinyRemark: found ? 'Submitted in public flow' : 'Not submitted',
      }
    })

    const newApp: GunthewariApplication = {
      id: `GW-APP-${String(next).padStart(4, '0')}`,
      applicationNo: appNo,
      applicationDate: nowIso(),
      applicantName: input.applicantName,
      mobileNumber: input.mobileNumber,
      ward: input.ward,
      village: input.village,
      surveyNo: input.surveyNo,
      gatNo: input.gatNo,
      plotNo: input.plotNo,
      hissaNo: input.hissaNo,
      propertyAddress: input.propertyAddress,
      landmark: input.landmark,
      useType: input.useType,
      plotAreaSqm: input.plotAreaSqm,
      builtUpAreaSqm: input.builtUpAreaSqm,
      architectName: input.architectName,
      architectLicenseNo: input.architectLicenseNo,
      status: 'UNDER_DRAFTSMAN_SCRUTINY',
      currentStage: `Draftsman Scrutiny - ${assignedLocation}`,
      pendingWithRole: 'DRAFTSMAN',
      pendingWithOfficer: assignedOfficer,
      daysPending: 0,
      documents: mappedDocs,
      draftsmanPlanning: {
        reservationAffected: 'Unknown',
        dpRoadAffected: 'Unknown',
        blueLineAffected: 'Unknown',
        redLineAffected: 'Unknown',
        bufferZoneAffected: 'Unknown',
        publicPurposeImpact: 'Unknown',
        otherRestriction: '',
        planningRemark: '',
        preliminaryEligibility: 'Observation Exists',
      },
      engineerScrutiny: {
        siteInspectionCompleted: false,
        propertyFound: false,
        documentsVerified: false,
        planMatchesSite: false,
        majorDiscrepancy: false,
        observation: '',
        recommendation: 'Correction Required',
      },
      architectPreliminaryAmount: {
        compoundingFee: input.preliminaryCompoundingFee,
        developmentCharge: input.preliminaryDevelopmentCharge,
        total,
        updatedBy: input.applicantName,
        updatedAt: nowIso(),
      },
      deficiencies: [],
      compliances: [],
      movementHistory: [
        {
          id: `MOV-${Date.now()}-1`,
          timestamp: nowIso(),
          officerName: 'Citizen Applicant',
          officerRole: 'DRAFTSMAN',
          action: 'SUBMITTED',
          remark: `Application submitted via public demo portal and auto-routed to ${assignedLocation} Draftsman desk`,
          forwardedTo: assignedOfficer,
        },
      ],
    }

    store.applications.unshift(newApp)
    writeStore(store)

    return {
      applicationNo: appNo,
      assignedRole: 'DRAFTSMAN',
      assignedOfficer,
      assignedLocation,
    }
  }

  async performAction(input: WorkflowActionInput) {
    const store = readStore()
    const idx = store.applications.findIndex((a) => a.applicationNo === input.applicationNo)

    if (idx < 0) {
      throw new Error('Application not found')
    }

    const actorName = fullNameForActor(input.actorId)
    const actorRole = roleForActor(input.actorId)
    const allowedActions = ALLOWED_ACTIONS_BY_ROLE[actorRole] ?? []
    if (!allowedActions.includes(input.action)) {
      throw new Error(`Action ${input.action} is not allowed for role ${actorRole}`)
    }
    const current = store.applications[idx]

    const next: GunthewariApplication = {
      ...current,
      status: input.status,
      currentStage: input.stage,
      pendingWithRole: input.pendingWithRole,
      pendingWithOfficer: input.forwardedToOfficer ?? current.pendingWithOfficer,
      movementHistory: [
        ...current.movementHistory,
        {
          id: `MOV-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
          timestamp: nowIso(),
          officerName: actorName,
          officerRole: actorRole,
          action: input.action,
          remark: input.remark,
          forwardedTo: input.forwardedToOfficer,
        },
      ],
    }

    const amountSnapshot = amountSnapshotFromAction(input, actorName)
    if (amountSnapshot && input.amountUpdate?.stage === 'ENGINEER') next.engineerVerifiedAmount = amountSnapshot
    if (amountSnapshot && input.amountUpdate?.stage === 'TP') next.tpRecommendedAmount = amountSnapshot
    if (amountSnapshot && input.amountUpdate?.stage === 'ADTP') next.adtpApprovedAmount = amountSnapshot

    if (input.deficiencyItems && input.deficiencyItems.length > 0) {
      next.deficiencies = [
        ...next.deficiencies,
        {
          round: next.deficiencies.length + 1,
          issuedBy: actorName,
          issuedRole: actorRole,
          issuedAt: nowIso(),
          items: input.deficiencyItems,
          status: 'OPEN',
        },
      ]
    }

    if (input.complianceUpdate) {
      next.compliances = [
        ...next.compliances,
        {
          round: next.compliances.length + 1,
          submittedAt: nowIso(),
          submittedBy: input.complianceUpdate.submittedBy,
          writtenCompliance: input.complianceUpdate.writtenCompliance,
          documents: input.complianceUpdate.documents,
        },
      ]

      if (next.deficiencies.length > 0) {
        const last = next.deficiencies[next.deficiencies.length - 1]
        next.deficiencies = [
          ...next.deficiencies.slice(0, -1),
          { ...last, status: 'COMPLIED' },
        ]
      }
    }

    if (input.paymentUpdate) {
      next.payment = {
        demandNo: next.payment?.demandNo ?? `DMD/2026/${next.applicationNo.split('/').pop()}`,
        status: input.paymentUpdate.status ?? next.payment?.status ?? 'PENDING',
        challanNo: input.paymentUpdate.challanNo ?? next.payment?.challanNo,
        challanDate: input.paymentUpdate.challanDate ?? next.payment?.challanDate,
        paidAmount: input.paymentUpdate.paidAmount ?? next.payment?.paidAmount,
        receiptNo: input.paymentUpdate.receiptNo ?? next.payment?.receiptNo,
        paymentDate: input.paymentUpdate.paymentDate ?? next.payment?.paymentDate,
        verificationRemarks: input.paymentUpdate.verificationRemarks ?? next.payment?.verificationRemarks,
        paymentProofFile: input.paymentUpdate.paymentProofFile ?? next.payment?.paymentProofFile,
      }
    }

    if (input.action === 'GENERATE_CERTIFICATE') {
      next.certificate = {
        certificateNo: `GW-CERT-2026-${next.applicationNo.split('/').pop()}`,
        issueDate: nowIso().slice(0, 10),
        issuingAuthority: actorName,
        additionalCondition: input.additionalCertificateCondition,
      }
    }

    store.applications[idx] = next
    writeStore(store)

    return next
  }

  async resetDemoData() {
    writeStore(buildInitialStore())
  }
}

let singleton: MockGunthewariService | null = null

export function getMockGunthewariService(): MockGunthewariService {
  if (!singleton) singleton = new MockGunthewariService()
  return singleton
}
