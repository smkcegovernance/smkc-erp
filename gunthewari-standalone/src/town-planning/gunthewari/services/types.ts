export type DemoRoleId =
  | 'assignment-user'
  | 'draftsman-1'
  | 'draftsman-2'
  | 'engineer-1'
  | 'engineer-2'
  | 'town-planner'
  | 'adtp'
  | 'clerk'

export type OfficerRole =
  | 'ASSIGNMENT_USER'
  | 'DRAFTSMAN'
  | 'ENGINEER'
  | 'TOWN_PLANNER'
  | 'ADTP'
  | 'CLERK'

export type GunthewariStatus =
  | 'SUBMITTED'
  | 'PENDING_ASSIGNMENT'
  | 'UNDER_DRAFTSMAN_SCRUTINY'
  | 'DOCUMENT_DEFICIENCY_FOUND'
  | 'POTENTIALLY_NOT_REGULARIZABLE'
  | 'UNDER_ENGINEER_SCRUTINY'
  | 'SITE_INSPECTION_PENDING'
  | 'SITE_INSPECTION_COMPLETED'
  | 'UNDER_TOWN_PLANNER'
  | 'UNDER_ADTP'
  | 'COMPLIANCE_REQUIRED'
  | 'COMPLIANCE_SUBMITTED'
  | 'INTERNALLY_RETURNED'
  | 'APPROVED_FOR_PAYMENT'
  | 'PAYMENT_PENDING'
  | 'PAYMENT_VERIFICATION_PENDING'
  | 'PAYMENT_MISMATCH'
  | 'PAYMENT_VERIFIED'
  | 'PENDING_CERTIFICATE'
  | 'CERTIFICATE_ISSUED'
  | 'REJECTED'
  | 'NOT_REGULARIZABLE'
  | 'APPLICANT_WITHDRAWN'
  | 'CLOSED_NON_COMPLIANCE'

export interface DemoOfficer {
  id: string
  role: OfficerRole
  demoRoleId: DemoRoleId
  name: string
  designation: string
}

export interface GunthewariDocumentMaster {
  code: string
  name: string
  mandatory: boolean
  conditionalReason?: string
}

export interface GunthewariDocument {
  code: string
  name: string
  fileName: string
  uploaded: boolean
  scrutinyStatus?: 'ACCEPTED' | 'DEFICIENT' | 'NOT_APPLICABLE'
  scrutinyRemark?: string
}

export interface FeeSnapshot {
  compoundingFee: number
  developmentCharge: number
  total: number
  updatedBy: string
  updatedAt: string
  remark?: string
}

export interface DeficiencyRound {
  round: number
  issuedBy: string
  issuedRole: OfficerRole
  issuedAt: string
  items: string[]
  status: 'OPEN' | 'COMPLIED' | 'CLOSED'
}

export interface ComplianceRound {
  round: number
  submittedAt: string
  submittedBy: string
  writtenCompliance: string
  documents: Array<{
    name: string
    fileName: string
  }>
}

export interface PaymentDetails {
  demandNo: string
  challanNo?: string
  challanDate?: string
  paidAmount?: number
  receiptNo?: string
  paymentDate?: string
  verificationRemarks?: string
  paymentProofFile?: string
  status: 'PENDING' | 'VERIFIED' | 'MISMATCH'
}

export interface CertificateDetails {
  certificateNo: string
  issueDate: string
  issuingAuthority: string
  additionalCondition?: string
}

export interface MovementEntry {
  id: string
  timestamp: string
  officerName: string
  officerRole: OfficerRole
  action: string
  remark: string
  forwardedTo?: string
}

export interface GunthewariApplication {
  id: string
  applicationNo: string
  applicationDate: string
  applicantName: string
  mobileNumber: string
  ward: string
  village: string
  surveyNo?: string
  gatNo?: string
  plotNo: string
  hissaNo?: string
  propertyAddress: string
  landmark: string
  useType: 'Residential' | 'Commercial' | 'Mixed' | 'Industrial'
  plotAreaSqm: number
  builtUpAreaSqm: number
  architectName: string
  architectLicenseNo: string
  status: GunthewariStatus
  currentStage: string
  pendingWithRole: OfficerRole
  pendingWithOfficer: string
  daysPending: number
  demoCaseTag?: string
  documents: GunthewariDocument[]
  draftsmanPlanning: {
    reservationAffected: 'Yes' | 'No' | 'Unknown'
    dpRoadAffected: 'Yes' | 'No' | 'Unknown'
    blueLineAffected: 'Yes' | 'No' | 'Unknown'
    redLineAffected: 'Yes' | 'No' | 'Unknown'
    bufferZoneAffected: 'Yes' | 'No' | 'Unknown'
    publicPurposeImpact: 'Yes' | 'No' | 'Unknown'
    otherRestriction: string
    planningRemark: string
    preliminaryEligibility: 'Clear for Engineer Scrutiny' | 'Observation Exists' | 'Potentially Not Regularizable'
  }
  engineerScrutiny: {
    siteInspectionDate?: string
    siteInspectionCompleted: boolean
    propertyFound: boolean
    documentsVerified: boolean
    planMatchesSite: boolean
    majorDiscrepancy: boolean
    observation: string
    recommendation: 'Recommended' | 'Recommended with Observation' | 'Correction Required' | 'Not Recommended'
    reportFileName?: string
  }
  architectPreliminaryAmount: FeeSnapshot
  engineerVerifiedAmount?: FeeSnapshot
  tpRecommendedAmount?: FeeSnapshot
  adtpApprovedAmount?: FeeSnapshot
  payment?: PaymentDetails
  deficiencies: DeficiencyRound[]
  compliances: ComplianceRound[]
  certificate?: CertificateDetails
  movementHistory: MovementEntry[]
}

export interface PublicApplicationInput {
  applicantName: string
  mobileNumber: string
  ward: string
  village: string
  surveyNo?: string
  gatNo?: string
  plotNo: string
  hissaNo?: string
  propertyAddress: string
  landmark: string
  useType: 'Residential' | 'Commercial' | 'Mixed' | 'Industrial'
  plotAreaSqm: number
  builtUpAreaSqm: number
  architectName: string
  architectLicenseNo: string
  preliminaryCompoundingFee: number
  preliminaryDevelopmentCharge: number
  uploadedDocs: Array<{
    code: string
    fileName: string
  }>
}

export interface WorkflowActionInput {
  applicationNo: string
  action: string
  actorId: string
  remark: string
  forwardedToOfficer?: string
  status: GunthewariStatus
  stage: string
  pendingWithRole: OfficerRole
  amountUpdate?: {
    stage: 'ENGINEER' | 'TP' | 'ADTP'
    compoundingFee: number
    developmentCharge: number
    remark?: string
  }
  deficiencyItems?: string[]
  paymentUpdate?: Partial<PaymentDetails>
  complianceUpdate?: {
    submittedBy: string
    writtenCompliance: string
    documents: Array<{
      name: string
      fileName: string
    }>
  }
  additionalCertificateCondition?: string
}

export interface GunthewariReportRow {
  applicationNo: string
  applicantName: string
  ward: string
  village: string
  surveyOrGat: string
  status: GunthewariStatus
  pendingWith: string
  daysPending: number
  architectTotal: number
  engineerTotal: number
  tpTotal: number
  adtpTotal: number
  paidAmount: number
  certificateNo: string
}

export interface GunthewariDashboard {
  cards: Array<{
    label: string
    value: number
    icon: string
    tone: 'primary' | 'success' | 'warning' | 'danger' | 'info'
  }>
}

export interface GunthewariService {
  getDocumentMaster(): Promise<GunthewariDocumentMaster[]>
  getOfficers(): Promise<DemoOfficer[]>
  getDemoRole(): Promise<DemoRoleId>
  setDemoRole(role: DemoRoleId): Promise<void>
  listApplications(): Promise<GunthewariApplication[]>
  getApplication(applicationNo: string): Promise<GunthewariApplication | null>
  getDashboard(role: DemoRoleId): Promise<GunthewariDashboard>
  getReportRows(): Promise<GunthewariReportRow[]>
  submitPublicApplication(input: PublicApplicationInput): Promise<{
    applicationNo: string
    assignedRole: 'DRAFTSMAN'
    assignedOfficer: string
    assignedLocation: 'Sangli' | 'Kupwad' | 'Miraj'
  }>
  performAction(input: WorkflowActionInput): Promise<GunthewariApplication>
  resetDemoData(): Promise<void>
}
