import type { SWRFormData, ChildInfo } from '../../../women-child-welfare/single-women-registration/types/formTypes'

export interface SWRPrintableFormData {
  formDate: string
  officePrabhag: string
  fullName: string
  dob: string
  age: string
  aadhaarNumber: string
  mobileNumber: string
  rationCardNumber: string
  voterIdNumber: string
  rationCardType: string
  rationCardTypeOther: string
  education: string
  educationQualification: string
  livelihoodSource: string
  currentOccupation: string
  monthlyIncome: string
  womanMonthlyIncome: string
  familyAnnualIncome: string
  email: string
  singleWomanType: string
  singleWomanTypeOther: string
  isDivyangSingleWoman: string
  singleWomanProofName: string
  proofDocumentNumber: string
  proofDocumentDate: string
  fullAddress: string
  cityAreaPrabhag: string
  pinCode: string
  residenceType: string
  landStatus: string
  landAreaAcre: string
  familyMemberCount: string
  isBpl: string
  totalChildren: string
  boysCount: string
  girlsCount: string
  childrenBelow18Count: string
  childrenInEducation: string
  getsBalSangopanScholarship: string
  children: ChildInfo[]
  isSelfHelpGroupMember: string
  skills: string[]
  skillsOther: string
  requiredSupport: string[]
  requiredSupportOther: string
  isAvailingGovtScheme: string
  govtSchemeName: string
  wantsSelfEmployment: string
  expectedBusinessType: string
  majorNeedSupport: string
  bankName: string
  branchName: string
  accountNumber: string
  ifscCode: string
  accountHolderName: string
  declarationAccepted: boolean
  declarationPlace: string
  declarationDate: string
  applicantSignatureName: string
  operatorSignatureName: string
  verifyingOfficerSignatureName: string
  verificationOutcome: string
  verificationRemarks: string
  verificationDate: string
  verificationOfficerNameDesignation: string
  officeSealNote: string
  docSingleWomanProof: boolean
  docAadhaarCopy: boolean
  docRationCopy: boolean
  docVoterCopy: boolean
  docBankPassbookOrCheque: boolean
  docIncomeCertificate: boolean
  docDisabilityCertificate: boolean
  docOther: boolean
  docOtherText: string
  singleWomanProofFileName: string
  aadhaarCopyFileName: string
  rationCopyFileName: string
  voterCopyFileName: string
  bankPassbookFileName: string
  incomeCertificateFileName: string
  disabilityCertificateFileName: string
  otherDocumentFileName: string
}

export interface SWRPrintableSubmissionSnapshot {
  registrationNumber: string
  submittedAt: string
  formData: SWRPrintableFormData
}

const STORAGE_PREFIX = 'public-swr-printable-submission:'

function storageKey(registrationNumber: string) {
  return `${STORAGE_PREFIX}${registrationNumber}`
}

function fileName(file: File | null, fallback?: string): string {
  if (file instanceof File && file.name.trim()) return file.name.trim()
  return String(fallback || '').trim()
}

function buildPrintableFormData(formData: SWRFormData): SWRPrintableFormData {
  return {
    formDate: formData.formDate || '',
    officePrabhag: formData.officePrabhag || '',
    fullName: formData.fullName || '',
    dob: formData.dob || '',
    age: formData.age || '',
    aadhaarNumber: formData.aadhaarNumber || '',
    mobileNumber: formData.mobileNumber || '',
    rationCardNumber: formData.rationCardNumber || '',
    voterIdNumber: formData.voterIdNumber || '',
    rationCardType: formData.rationCardType || '',
    rationCardTypeOther: formData.rationCardTypeOther || '',
    education: formData.education || '',
    educationQualification: formData.educationQualification || '',
    livelihoodSource: formData.livelihoodSource || '',
    currentOccupation: formData.currentOccupation || '',
    monthlyIncome: formData.monthlyIncome || '',
    womanMonthlyIncome: formData.womanMonthlyIncome || '',
    familyAnnualIncome: formData.familyAnnualIncome || '',
    email: formData.email || '',
    singleWomanType: formData.singleWomanType || '',
    singleWomanTypeOther: formData.singleWomanTypeOther || '',
    isDivyangSingleWoman: formData.isDivyangSingleWoman || '',
    singleWomanProofName: formData.singleWomanProofName || '',
    proofDocumentNumber: formData.proofDocumentNumber || '',
    proofDocumentDate: formData.proofDocumentDate || '',
    fullAddress: formData.fullAddress || '',
    cityAreaPrabhag: formData.cityAreaPrabhag || '',
    pinCode: formData.pinCode || '',
    residenceType: formData.residenceType || '',
    landStatus: formData.landStatus || '',
    landAreaAcre: formData.landAreaAcre || '',
    familyMemberCount: formData.familyMemberCount || '',
    isBpl: formData.isBpl || '',
    totalChildren: formData.totalChildren || '',
    boysCount: formData.boysCount || '',
    girlsCount: formData.girlsCount || '',
    childrenBelow18Count: formData.childrenBelow18Count || '',
    childrenInEducation: formData.childrenInEducation || '',
    getsBalSangopanScholarship: formData.getsBalSangopanScholarship || '',
    children: (formData.children || []).map((child) => ({
      childName: child.childName || '',
      age: child.age || '',
      school: child.school || '',
      isDivyang: child.isDivyang || '',
    })),
    isSelfHelpGroupMember: formData.isSelfHelpGroupMember || '',
    skills: [...(formData.skills || [])],
    skillsOther: formData.skillsOther || '',
    requiredSupport: [...(formData.requiredSupport || [])],
    requiredSupportOther: formData.requiredSupportOther || '',
    isAvailingGovtScheme: formData.isAvailingGovtScheme || '',
    govtSchemeName: formData.govtSchemeName || '',
    wantsSelfEmployment: formData.wantsSelfEmployment || '',
    expectedBusinessType: formData.expectedBusinessType || '',
    majorNeedSupport: formData.majorNeedSupport || '',
    bankName: formData.bankName || '',
    branchName: formData.branchName || '',
    accountNumber: formData.accountNumber || '',
    ifscCode: formData.ifscCode || '',
    accountHolderName: formData.accountHolderName || '',
    declarationAccepted: !!formData.declarationAccepted,
    declarationPlace: formData.declarationPlace || '',
    declarationDate: formData.declarationDate || '',
    applicantSignatureName: formData.applicantSignatureName || '',
    operatorSignatureName: formData.operatorSignatureName || '',
    verifyingOfficerSignatureName: formData.verifyingOfficerSignatureName || '',
    verificationOutcome: formData.verificationOutcome || '',
    verificationRemarks: formData.verificationRemarks || '',
    verificationDate: formData.verificationDate || '',
    verificationOfficerNameDesignation: formData.verificationOfficerNameDesignation || '',
    officeSealNote: formData.officeSealNote || '',
    docSingleWomanProof: !!formData.docSingleWomanProof || !!formData.singleWomanProofFile,
    docAadhaarCopy: !!formData.docAadhaarCopy || !!formData.aadhaarCopyFile,
    docRationCopy: !!formData.docRationCopy || !!formData.rationCopyFile,
    docVoterCopy: !!formData.docVoterCopy || !!formData.voterCopyFile,
    docBankPassbookOrCheque: !!formData.docBankPassbookOrCheque || !!formData.bankPassbookFile,
    docIncomeCertificate: !!formData.docIncomeCertificate || !!formData.incomeCertificateFile,
    docDisabilityCertificate: !!formData.docDisabilityCertificate || !!formData.disabilityCertificateFile,
    docOther: !!formData.docOther || !!formData.otherDocumentFile,
    docOtherText: formData.docOtherText || '',
    singleWomanProofFileName: fileName(formData.singleWomanProofFile, formData.existingSingleWomanProofFileName),
    aadhaarCopyFileName: fileName(formData.aadhaarCopyFile, formData.existingAadhaarCopyFileName),
    rationCopyFileName: fileName(formData.rationCopyFile, formData.existingRationCopyFileName),
    voterCopyFileName: fileName(formData.voterCopyFile, formData.existingVoterCopyFileName),
    bankPassbookFileName: fileName(formData.bankPassbookFile, formData.existingBankPassbookFileName),
    incomeCertificateFileName: fileName(formData.incomeCertificateFile, formData.existingIncomeCertificateFileName),
    disabilityCertificateFileName: fileName(formData.disabilityCertificateFile, formData.existingDisabilityCertificateFileName),
    otherDocumentFileName: fileName(formData.otherDocumentFile, formData.existingOtherDocumentFileName),
  }
}

export function saveSWRPrintableSubmissionSnapshot(input: {
  registrationNumber: string
  submittedAt: string
  formData: SWRFormData
}) {
  if (typeof window === 'undefined') return
  const registrationNumber = String(input.registrationNumber || '').trim()
  if (!registrationNumber) return

  const snapshot: SWRPrintableSubmissionSnapshot = {
    registrationNumber,
    submittedAt: input.submittedAt,
    formData: buildPrintableFormData(input.formData),
  }

  window.localStorage.setItem(storageKey(registrationNumber), JSON.stringify(snapshot))
}

export function getSWRPrintableSubmissionSnapshot(registrationNumber: string): SWRPrintableSubmissionSnapshot | null {
  if (typeof window === 'undefined') return null
  const normalized = String(registrationNumber || '').trim()
  if (!normalized) return null

  const raw = window.localStorage.getItem(storageKey(normalized))
  if (!raw) return null

  try {
    return JSON.parse(raw) as SWRPrintableSubmissionSnapshot
  } catch {
    window.localStorage.removeItem(storageKey(normalized))
    return null
  }
}

export function getSWRPrintableSubmissionUrl(registrationNumber: string, mode: 'print' | 'download' = 'print') {
  const params = mode === 'download' ? '?download=1' : '?autoprint=1'
  return `/public/single-women-registration/print/${encodeURIComponent(registrationNumber)}${params}`
}
