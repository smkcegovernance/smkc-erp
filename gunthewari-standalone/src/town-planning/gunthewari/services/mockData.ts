import type {
  DeficiencyRound,
  DemoOfficer,
  GunthewariApplication,
  GunthewariDocument,
  GunthewariDocumentMaster,
  MovementEntry,
  OfficerRole,
} from './types'

const NOW = new Date('2026-09-05T11:00:00')

export const DEMO_OTP = '123456'

export const DOCUMENT_MASTER: GunthewariDocumentMaster[] = [
  { code: 'CUTOFF_EVIDENCE', name: 'Cutoff Date Existence Evidence', mandatory: true },
  { code: 'OWNERSHIP_DOC', name: 'Ownership / Lawful Possession Document', mandatory: true },
  { code: 'LAND_RECORD_712', name: 'Latest 7/12 or Land Record', mandatory: true },
  { code: 'MUTATION_RECORD', name: 'Mutation / Ferfar Record', mandatory: false, conditionalReason: 'If mutation exists' },
  { code: 'HISSA_MAP', name: 'Certified Hissa/Subdivision Map', mandatory: false, conditionalReason: 'If hissa is applicable' },
  { code: 'EXISTING_LAYOUT', name: 'Existing Layout / Drawing', mandatory: true },
  { code: 'PLAN_DOC', name: 'Construction Plan / Open Plot Plan', mandatory: true },
  { code: 'RECTIFICATION_PLAN', name: 'Rectification Plan', mandatory: false, conditionalReason: 'If correction required' },
  { code: 'GEOTAG_PHOTO', name: 'Geotagged Site Photograph', mandatory: true },
  { code: 'STRUCTURAL_CERT', name: 'Structural Stability Certificate', mandatory: false, conditionalReason: 'If construction exists' },
  { code: 'LOCATION_MAP', name: 'Google/Location Map', mandatory: true },
  { code: 'ARCH_CERT', name: 'Architect / Engineer Certificate', mandatory: true },
  { code: 'ARCH_COMP_SHEET', name: 'Preliminary Compounding Fee Sheet', mandatory: true },
  { code: 'ARCH_DEV_SHEET', name: 'Preliminary Development Charge Sheet', mandatory: true },
  { code: 'AFFIDAVIT', name: 'Affidavit / Indemnity', mandatory: true },
  { code: 'AFFECTED_AREA_CONSENT', name: 'Affected Area Consent', mandatory: false, conditionalReason: 'If public-purpose impact exists' },
  { code: 'OTHER_SUPPORT', name: 'Other Supporting Document', mandatory: false },
]

export const OFFICERS: DemoOfficer[] = [
  { id: 'GW-OFF-001', role: 'ASSIGNMENT_USER', demoRoleId: 'assignment-user', name: 'Priya Khot', designation: 'Authorized Assignment User' },
  { id: 'GW-OFF-002', role: 'DRAFTSMAN', demoRoleId: 'draftsman-1', name: 'Nilesh Pawar', designation: 'Draftsman I' },
  { id: 'GW-OFF-003', role: 'DRAFTSMAN', demoRoleId: 'draftsman-2', name: 'Vaibhav Koli', designation: 'Draftsman II' },
  { id: 'GW-OFF-004', role: 'ENGINEER', demoRoleId: 'engineer-1', name: 'Asha Gawade', designation: 'Branch Engineer I' },
  { id: 'GW-OFF-005', role: 'ENGINEER', demoRoleId: 'engineer-2', name: 'Sanjay Mulik', designation: 'Branch Engineer II' },
  { id: 'GW-OFF-006', role: 'TOWN_PLANNER', demoRoleId: 'town-planner', name: 'Meenal Jadhav', designation: 'Town Planner' },
  { id: 'GW-OFF-007', role: 'ADTP', demoRoleId: 'adtp', name: 'Rohit Bhosale', designation: 'ADTP' },
  { id: 'GW-OFF-008', role: 'CLERK', demoRoleId: 'clerk', name: 'Swapnil Patil', designation: 'Clerk (Payment Verification)' },
]

const wards = ['Ward 1', 'Ward 2', 'Ward 3', 'Ward 4', 'Ward 5', 'Ward 6']
const villages = ['Kupwad', 'Sangliwadi', 'Madhavnagar', 'Dhamani', 'Tung', 'Miraj Gaothan']
const applicants = [
  'Aarav Deshmukh', 'Ananya Patankar', 'Ishaan Shinde', 'Kavya More', 'Neel Kulkarni',
  'Riya Kamble', 'Soham Chougule', 'Tanvi Jagtap', 'Yash Gawali', 'Diya Mhetre',
  'Arjun Babar', 'Mira Chavan', 'Atharv Patil', 'Sara Salunkhe', 'Vivaan Mohite',
  'Anvi Inamdar', 'Reyansh Mane', 'Saanvi Dalvi', 'Krish More', 'Kiara Kadam',
  'Advait Jadhav', 'Ira Pise', 'Vedant Shirke', 'Myra Khot', 'Pranav Nikam',
]

const statuses = [
  'UNDER_DRAFTSMAN_SCRUTINY',
  'DOCUMENT_DEFICIENCY_FOUND',
  'POTENTIALLY_NOT_REGULARIZABLE',
  'UNDER_ENGINEER_SCRUTINY',
  'SITE_INSPECTION_PENDING',
  'SITE_INSPECTION_COMPLETED',
  'UNDER_TOWN_PLANNER',
  'UNDER_ADTP',
  'COMPLIANCE_REQUIRED',
  'COMPLIANCE_SUBMITTED',
  'INTERNALLY_RETURNED',
  'APPROVED_FOR_PAYMENT',
  'PAYMENT_PENDING',
  'PAYMENT_VERIFICATION_PENDING',
  'PAYMENT_MISMATCH',
  'PAYMENT_VERIFIED',
  'PENDING_CERTIFICATE',
  'CERTIFICATE_ISSUED',
  'REJECTED',
  'NOT_REGULARIZABLE',
  'APPLICANT_WITHDRAWN',
  'CLOSED_NON_COMPLIANCE',
] as const

function daysAgo(days: number): string {
  const d = new Date(NOW)
  d.setDate(d.getDate() - days)
  return d.toISOString()
}

function stageForStatus(status: GunthewariApplication['status']): string {
  const map: Record<GunthewariApplication['status'], string> = {
    SUBMITTED: 'Citizen Submitted',
    PENDING_ASSIGNMENT: 'Draftsman Scrutiny',
    UNDER_DRAFTSMAN_SCRUTINY: 'Draftsman Scrutiny',
    DOCUMENT_DEFICIENCY_FOUND: 'Draftsman Observations',
    POTENTIALLY_NOT_REGULARIZABLE: 'Planning Alert',
    UNDER_ENGINEER_SCRUTINY: 'Engineer Scrutiny',
    SITE_INSPECTION_PENDING: 'Site Inspection',
    SITE_INSPECTION_COMPLETED: 'Engineer Review',
    UNDER_TOWN_PLANNER: 'Town Planner Review',
    UNDER_ADTP: 'ADTP Decision',
    COMPLIANCE_REQUIRED: 'Deficiency Compliance',
    COMPLIANCE_SUBMITTED: 'Compliance Review',
    INTERNALLY_RETURNED: 'Internal Return',
    APPROVED_FOR_PAYMENT: 'Demand Ready',
    PAYMENT_PENDING: 'Citizen Payment',
    PAYMENT_VERIFICATION_PENDING: 'Clerk Verification',
    PAYMENT_MISMATCH: 'Payment Clarification',
    PAYMENT_VERIFIED: 'Payment Verified',
    PENDING_CERTIFICATE: 'Certificate Queue',
    CERTIFICATE_ISSUED: 'Completed',
    REJECTED: 'Rejected',
    NOT_REGULARIZABLE: 'Not Regularizable',
    APPLICANT_WITHDRAWN: 'Withdrawn',
    CLOSED_NON_COMPLIANCE: 'Closed',
  }
  return map[status]
}

function roleForStatus(status: GunthewariApplication['status']): OfficerRole {
  if (status === 'PENDING_ASSIGNMENT' || status === 'SUBMITTED') return 'DRAFTSMAN'
  if (status === 'UNDER_DRAFTSMAN_SCRUTINY' || status === 'DOCUMENT_DEFICIENCY_FOUND' || status === 'POTENTIALLY_NOT_REGULARIZABLE') return 'DRAFTSMAN'
  if (status === 'UNDER_ENGINEER_SCRUTINY' || status === 'SITE_INSPECTION_PENDING' || status === 'SITE_INSPECTION_COMPLETED') return 'ENGINEER'
  if (status === 'UNDER_TOWN_PLANNER' || status === 'COMPLIANCE_REQUIRED' || status === 'COMPLIANCE_SUBMITTED' || status === 'INTERNALLY_RETURNED') return 'TOWN_PLANNER'
  if (status === 'UNDER_ADTP' || status === 'APPROVED_FOR_PAYMENT' || status === 'PAYMENT_PENDING' || status === 'PAYMENT_VERIFIED' || status === 'PENDING_CERTIFICATE') return 'ADTP'
  if (status === 'PAYMENT_VERIFICATION_PENDING' || status === 'PAYMENT_MISMATCH') return 'CLERK'
  return 'ADTP'
}

function officerForRole(role: OfficerRole): DemoOfficer {
  return OFFICERS.find((o) => o.role === role) ?? OFFICERS[0]
}

function makeDocuments(index: number): GunthewariDocument[] {
  return DOCUMENT_MASTER.map((doc, i) => {
    const uploaded = doc.mandatory ? true : (index + i) % 3 !== 0
    return {
      code: doc.code,
      name: doc.name,
      fileName: uploaded ? `${doc.code.toLowerCase()}_${index + 1}.pdf` : '',
      uploaded,
      scrutinyStatus: uploaded ? 'ACCEPTED' : 'NOT_APPLICABLE',
      scrutinyRemark: uploaded ? 'Reviewed' : 'Not submitted',
    }
  })
}

function movement(action: string, role: OfficerRole, officerName: string, dayOffset: number, remark: string, forwardedTo?: string): MovementEntry {
  return {
    id: `${role}-${action}-${dayOffset}-${Math.random().toString(16).slice(2, 8)}`,
    timestamp: daysAgo(dayOffset),
    officerName,
    officerRole: role,
    action,
    remark,
    forwardedTo,
  }
}

function baseDeficiency(round: number): DeficiencyRound {
  return {
    round,
    issuedBy: OFFICERS[5].name,
    issuedRole: 'TOWN_PLANNER',
    issuedAt: daysAgo(6),
    items: ['Ownership document unclear', 'Hissa map not legible'],
    status: 'OPEN',
  }
}

function generateBaseApplications(): GunthewariApplication[] {
  return applicants.map((applicantName, i) => {
    const status = statuses[i % statuses.length]
    const role = roleForStatus(status)
    const officer = officerForRole(role)
    const comp = 85000 + i * 2250
    const dev = 42000 + i * 1150

    const app: GunthewariApplication = {
      id: `GW-APP-${String(i + 1).padStart(4, '0')}`,
      applicationNo: `GW/2026/${String(i + 1).padStart(4, '0')}`,
      applicationDate: daysAgo(35 - i),
      applicantName,
      mobileNumber: `98${String(12000000 + i).padStart(8, '0')}`,
      ward: wards[i % wards.length],
      village: villages[i % villages.length],
      surveyNo: `${101 + i}`,
      gatNo: `${210 + i}`,
      plotNo: `${10 + i}`,
      hissaNo: `${(i % 3) + 1}`,
      propertyAddress: `Plot ${10 + i}, ${villages[i % villages.length]}, SMKC Limits`,
      landmark: ['Near Water Tank', 'Near Primary School', 'Near Temple', 'Near Market Yard'][i % 4],
      useType: (['Residential', 'Commercial', 'Mixed', 'Industrial'] as const)[i % 4],
      plotAreaSqm: 120 + i * 6,
      builtUpAreaSqm: 80 + i * 5,
      architectName: ['Rohan Kulkarni', 'Sneha Patwardhan', 'Akshay Waghmare', 'Pallavi Salunke'][i % 4],
      architectLicenseNo: `AR-SMKC-${1000 + i}`,
      status,
      currentStage: stageForStatus(status),
      pendingWithRole: role,
      pendingWithOfficer: officer.name,
      daysPending: 1 + (i % 19),
      documents: makeDocuments(i),
      draftsmanPlanning: {
        reservationAffected: i % 5 === 0 ? 'Yes' : 'No',
        dpRoadAffected: i % 7 === 0 ? 'Yes' : 'No',
        blueLineAffected: i % 8 === 0 ? 'Yes' : 'No',
        redLineAffected: i % 9 === 0 ? 'Yes' : 'No',
        bufferZoneAffected: i % 10 === 0 ? 'Yes' : 'No',
        publicPurposeImpact: i % 6 === 0 ? 'Yes' : 'No',
        otherRestriction: i % 11 === 0 ? 'Possible utility corridor overlap' : 'None',
        planningRemark: i % 4 === 0 ? 'Needs cross-check against DP reservation sheet.' : 'No major planning conflict observed.',
        preliminaryEligibility: i % 12 === 0 ? 'Potentially Not Regularizable' : i % 5 === 0 ? 'Observation Exists' : 'Clear for Engineer Scrutiny',
      },
      engineerScrutiny: {
        siteInspectionDate: daysAgo(12 - (i % 6)),
        siteInspectionCompleted: i % 4 !== 0,
        propertyFound: true,
        documentsVerified: i % 3 !== 1,
        planMatchesSite: i % 5 !== 0,
        majorDiscrepancy: i % 5 === 0,
        observation: i % 5 === 0 ? 'Measured built-up differs from submitted sketch.' : 'Measurements broadly align with submitted documents.',
        recommendation: i % 5 === 0 ? 'Recommended with Observation' : 'Recommended',
        reportFileName: `engineer_report_${String(i + 1).padStart(2, '0')}.pdf`,
      },
      architectPreliminaryAmount: {
        compoundingFee: comp,
        developmentCharge: dev,
        total: comp + dev,
        updatedBy: 'Applicant Upload',
        updatedAt: daysAgo(33 - i),
      },
      engineerVerifiedAmount: {
        compoundingFee: comp + 4500,
        developmentCharge: dev + 2100,
        total: comp + dev + 6600,
        updatedBy: OFFICERS[3].name,
        updatedAt: daysAgo(12),
        remark: 'Verified during site scrutiny',
      },
      tpRecommendedAmount: {
        compoundingFee: comp + 5200,
        developmentCharge: dev + 2600,
        total: comp + dev + 7800,
        updatedBy: OFFICERS[5].name,
        updatedAt: daysAgo(8),
        remark: 'Adjusted after planning review',
      },
      adtpApprovedAmount: {
        compoundingFee: comp + 5000,
        developmentCharge: dev + 2500,
        total: comp + dev + 7500,
        updatedBy: OFFICERS[6].name,
        updatedAt: daysAgo(5),
        remark: 'Final approved demand',
      },
      payment: {
        demandNo: `DMD/2026/${String(i + 1).padStart(4, '0')}`,
        challanNo: `CH-${4000 + i}`,
        challanDate: daysAgo(3),
        paidAmount: comp + dev + 7500,
        receiptNo: `RCPT-${9000 + i}`,
        paymentDate: daysAgo(2),
        verificationRemarks: 'Verified with treasury challan copy',
        paymentProofFile: `challan_${String(i + 1).padStart(2, '0')}.pdf`,
        status: i % 7 === 0 ? 'MISMATCH' : i % 6 === 0 ? 'PENDING' : 'VERIFIED',
      },
      deficiencies: status === 'COMPLIANCE_REQUIRED' || status === 'COMPLIANCE_SUBMITTED' || status === 'CLOSED_NON_COMPLIANCE'
        ? [baseDeficiency(1)]
        : [],
      compliances: status === 'COMPLIANCE_SUBMITTED'
        ? [{
            round: 1,
            submittedAt: daysAgo(2),
            submittedBy: applicantName,
            writtenCompliance: 'Submitted revised ownership and location map as instructed.',
            documents: [
              { name: 'Revised Ownership Document', fileName: `ownership_compliance_${i + 1}.pdf` },
              { name: 'Revised Hissa Map', fileName: `hissa_compliance_${i + 1}.pdf` },
            ],
          }]
        : [],
      certificate: status === 'CERTIFICATE_ISSUED'
        ? {
            certificateNo: `GW-CERT-2026-${String(i + 1).padStart(4, '0')}`,
            issueDate: daysAgo(1),
            issuingAuthority: OFFICERS[6].name,
            additionalCondition: 'All standard municipal conditions shall remain binding.',
          }
        : undefined,
      movementHistory: [
        movement('SUBMITTED', 'DRAFTSMAN', 'Portal System', 30 - (i % 10), 'Application submitted by applicant and auto-routed by location'),
        movement('AUTO_ROUTED_TO_DRAFTSMAN', 'DRAFTSMAN', 'System Router', 26 - (i % 8), 'Auto-assigned to draftsman based on location', OFFICERS[i % 2 === 0 ? 1 : 2].name),
        movement('SCRUTINY_NOTE', 'DRAFTSMAN', OFFICERS[i % 2 === 0 ? 1 : 2].name, 21 - (i % 5), 'Initial checklist completed'),
      ],
    }

    return app
  })
}

function applyDemoCases(apps: GunthewariApplication[]): void {
  if (apps.length < 5) return

  // Demo Case 1: normal successful case
  apps[0].demoCaseTag = 'DEMO CASE 1 - Normal Successful Case'
  apps[0].status = 'CERTIFICATE_ISSUED'
  apps[0].currentStage = stageForStatus('CERTIFICATE_ISSUED')
  apps[0].pendingWithRole = 'ADTP'
  apps[0].pendingWithOfficer = OFFICERS[6].name
  apps[0].payment = { ...apps[0].payment, status: 'VERIFIED' }
  apps[0].certificate = {
    certificateNo: 'GW-CERT-2026-0101',
    issueDate: daysAgo(1),
    issuingAuthority: OFFICERS[6].name,
    additionalCondition: 'Approved as per sanctioned municipal Gunthewari norms.',
  }
  apps[0].movementHistory.push(
    movement('FORWARDED_TO_ENGINEER', 'DRAFTSMAN', OFFICERS[1].name, 18, 'Complete. Forwarded to Engineer', OFFICERS[3].name),
    movement('FORWARDED_TO_TP', 'ENGINEER', OFFICERS[3].name, 12, 'Site scrutiny completed', OFFICERS[5].name),
    movement('FORWARDED_TO_ADTP', 'TOWN_PLANNER', OFFICERS[5].name, 9, 'Recommended for final decision', OFFICERS[6].name),
    movement('APPROVED_FOR_PAYMENT', 'ADTP', OFFICERS[6].name, 6, 'Demand approved'),
    movement('PAYMENT_VERIFIED', 'CLERK', OFFICERS[7].name, 3, 'Challan verified', OFFICERS[6].name),
    movement('CERTIFICATE_ISSUED', 'ADTP', OFFICERS[6].name, 1, 'Certificate issued to applicant'),
  )

  // Demo Case 2: deficiency and compliance
  apps[1].demoCaseTag = 'DEMO CASE 2 - Document Deficiency'
  apps[1].status = 'COMPLIANCE_SUBMITTED'
  apps[1].currentStage = stageForStatus('COMPLIANCE_SUBMITTED')
  apps[1].pendingWithRole = 'TOWN_PLANNER'
  apps[1].pendingWithOfficer = OFFICERS[5].name
  apps[1].deficiencies = [{
    round: 1,
    issuedBy: OFFICERS[5].name,
    issuedRole: 'TOWN_PLANNER',
    issuedAt: daysAgo(7),
    items: ['Ownership proof not self-attested', 'Architect plan signature missing on page 2'],
    status: 'COMPLIED',
  }]
  apps[1].compliances = [{
    round: 1,
    submittedAt: daysAgo(3),
    submittedBy: apps[1].applicantName,
    writtenCompliance: 'Uploaded corrected ownership proof and signed plan sheet.',
    documents: [
      { name: 'Ownership Document (Revised)', fileName: 'ownership_revised_case2.pdf' },
      { name: 'Architect Plan (Signed)', fileName: 'plan_signed_case2.pdf' },
    ],
  }]

  // Demo Case 3: amount difference
  apps[2].demoCaseTag = 'DEMO CASE 3 - Site Inspection Difference'
  apps[2].status = 'UNDER_ADTP'
  apps[2].currentStage = stageForStatus('UNDER_ADTP')
  apps[2].pendingWithRole = 'ADTP'
  apps[2].pendingWithOfficer = OFFICERS[6].name
  apps[2].architectPreliminaryAmount.compoundingFee = 120000
  apps[2].architectPreliminaryAmount.developmentCharge = 58000
  apps[2].architectPreliminaryAmount.total = 178000
  apps[2].engineerVerifiedAmount = {
    compoundingFee: 142000,
    developmentCharge: 66500,
    total: 208500,
    updatedBy: OFFICERS[4].name,
    updatedAt: daysAgo(10),
    remark: 'Additional built-up area recorded during site visit.',
  }
  apps[2].tpRecommendedAmount = {
    compoundingFee: 138500,
    developmentCharge: 64250,
    total: 202750,
    updatedBy: OFFICERS[5].name,
    updatedAt: daysAgo(7),
    remark: 'Adjusted after planning reconciliation.',
  }
  apps[2].adtpApprovedAmount = {
    compoundingFee: 136000,
    developmentCharge: 64000,
    total: 200000,
    updatedBy: OFFICERS[6].name,
    updatedAt: daysAgo(5),
    remark: 'Approved rounded demand.',
  }

  // Demo Case 4: backward movement chain
  apps[3].demoCaseTag = 'DEMO CASE 4 - Backward Movement'
  apps[3].status = 'UNDER_ENGINEER_SCRUTINY'
  apps[3].currentStage = stageForStatus('UNDER_ENGINEER_SCRUTINY')
  apps[3].pendingWithRole = 'ENGINEER'
  apps[3].pendingWithOfficer = OFFICERS[3].name
  apps[3].movementHistory.push(
    movement('FORWARDED_TO_ADTP', 'TOWN_PLANNER', OFFICERS[5].name, 10, 'Forwarded after TP review', OFFICERS[6].name),
    movement('RETURNED_TO_DRAFTSMAN', 'ADTP', OFFICERS[6].name, 8, 'Need clarification on affected area map', OFFICERS[1].name),
    movement('FORWARDED_TO_ENGINEER', 'DRAFTSMAN', OFFICERS[1].name, 5, 'Clarified and re-forwarded', OFFICERS[3].name),
  )

  // Demo Case 5: not regularizable
  apps[4].demoCaseTag = 'DEMO CASE 5 - Not Regularizable'
  apps[4].status = 'NOT_REGULARIZABLE'
  apps[4].currentStage = stageForStatus('NOT_REGULARIZABLE')
  apps[4].pendingWithRole = 'ADTP'
  apps[4].pendingWithOfficer = OFFICERS[6].name
  apps[4].draftsmanPlanning.preliminaryEligibility = 'Potentially Not Regularizable'
  apps[4].draftsmanPlanning.otherRestriction = 'Reservation overlap with public amenity strip'
  apps[4].draftsmanPlanning.planningRemark = 'Falls in mandatory reservation belt as per DP notes.'
  apps[4].movementHistory.push(
    movement('FLAGGED_NOT_REGULARIZABLE', 'DRAFTSMAN', OFFICERS[2].name, 14, 'Flagged for senior review', OFFICERS[4].name),
    movement('REVIEW_CONFIRMED', 'ENGINEER', OFFICERS[4].name, 11, 'Site report confirms restriction', OFFICERS[5].name),
    movement('RECOMMENDED_NOT_REGULARIZABLE', 'TOWN_PLANNER', OFFICERS[5].name, 9, 'Recommendation sent to ADTP', OFFICERS[6].name),
    movement('MARKED_NOT_REGULARIZABLE', 'ADTP', OFFICERS[6].name, 7, 'Final decision: Not Regularizable'),
  )
}

export function createSeedApplications(): GunthewariApplication[] {
  const apps = generateBaseApplications()
  applyDemoCases(apps)
  return apps
}
