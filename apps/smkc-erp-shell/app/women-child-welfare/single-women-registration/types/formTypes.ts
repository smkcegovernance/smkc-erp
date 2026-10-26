export type YesNo = 'YES' | 'NO' | ''

export interface ChildInfo {
  childName: string
  age: string
  school: string
  isDivyang: YesNo
}

export interface SWRFormData {
  registrationNumber: string
  formDate: string
  officePrabhag: string

  fullName: string
  dob: string
  age: string
  aadhaarNumber: string
  mobileNumber: string
  rationCardNumber: string
  voterIdNumber: string
  rationCardType: 'SHUBHRA' | 'PIVALE' | 'KESARI' | 'OTHER' | ''
  rationCardTypeOther: string
  education: string
  livelihoodSource: string
  monthlyIncome: string
  email: string

  singleWomanType: 'WIDOW' | 'DESERTED' | 'DIVORCED' | 'UNMARRIED_35_PLUS' | 'OTHER' | ''
  isDivyangSingleWoman: YesNo
  singleWomanTypeOther: string
  proofDocumentNumber: string
  proofDocumentDate: string

  singleWomanProofName: string
  fullAddress: string
  cityAreaPrabhag: string
  pinCode: string
  residenceType: 'OWN' | 'RENTED' | 'RELATIVE_OTHER' | 'PLOT' | ''
  landStatus: 'HAS_FARM' | 'LANDLESS' | ''
  landAreaAcre: string
  familyMemberCount: string
  isBpl: YesNo

  totalChildren: string
  boysCount: string
  girlsCount: string
  childrenBelow18Count: string
  childrenInEducation: YesNo
  getsBalSangopanScholarship: YesNo
  children: ChildInfo[]

  educationQualification: string
  currentOccupation: string
  womanMonthlyIncome: string
  familyAnnualIncome: string
  isSelfHelpGroupMember: YesNo

  skills: string[]
  skillsOther: string
  wantsSelfEmployment: YesNo
  expectedBusinessType: string

  isAvailingGovtScheme: YesNo
  govtSchemeName: string
  requiredSupport: string[]
  requiredSupportOther: string

  bankName: string
  branchName: string
  accountNumber: string
  ifscCode: string
  accountHolderName: string

  docSingleWomanProof: boolean
  docAadhaarCopy: boolean
  docRationCopy: boolean
  docVoterCopy: boolean
  docBankPassbookOrCheque: boolean
  docIncomeCertificate: boolean
  docDisabilityCertificate: boolean
  docOther: boolean
  docOtherText: string

  singleWomanProofFile: File | null
  aadhaarCopyFile: File | null
  rationCopyFile: File | null
  voterCopyFile: File | null
  bankPassbookFile: File | null
  incomeCertificateFile: File | null
  disabilityCertificateFile: File | null
  otherDocumentFile: File | null

  existingSingleWomanProofFileName?: string
  existingAadhaarCopyFileName?: string
  existingRationCopyFileName?: string
  existingVoterCopyFileName?: string
  existingBankPassbookFileName?: string
  existingIncomeCertificateFileName?: string
  existingDisabilityCertificateFileName?: string
  existingOtherDocumentFileName?: string

  majorNeedSupport: string

  declarationAccepted: boolean
  declarationPlace: string
  declarationDate: string

  applicantSignatureName: string
  operatorSignatureName: string
  verifyingOfficerSignatureName: string
  verificationOutcome: 'ELIGIBLE' | 'INELIGIBLE' | 'MORE_DOCS_REQUIRED' | ''
  verificationRemarks: string
  verificationDate: string
  verificationOfficerNameDesignation: string
  officeSealNote: string
}

export interface ApiResponse {
  success: boolean
  message: string
  registrationNumber?: string
  data?: unknown
  errorCode?: string
}

export const SKILL_OPTIONS = [
  'शिवणकाम',
  'ब्युटी पार्लर',
  'खाद्यपदार्थ निर्मिती',
  'संगणक',
  'हस्तकला',
  'शेतीपूरक व्यवसाय',
  'इतर',
]

export const SUPPORT_OPTIONS = [
  'आर्थिक सहाय्य',
  'घरकुल',
  'रोजगार / स्वयंरोजगार',
  'कौशल्य प्रशिक्षण',
  'शैक्षणिक सहाय्य',
  'आरोग्य सुविधा',
  'बचत गट / स्वयं-सहायता गट',
  'इतर',
]

export const initialFormData: SWRFormData = {
  registrationNumber: '',
  formDate: '',
  officePrabhag: '',

  fullName: '',
  dob: '',
  age: '',
  rationCardNumber: '',
  voterIdNumber: '',
  rationCardType: '',
  rationCardTypeOther: '',
  education: '',
  livelihoodSource: '',
  monthlyIncome: '',
  email: '',

  singleWomanType: '',
  isDivyangSingleWoman: '',
  singleWomanTypeOther: '',
  proofDocumentNumber: '',
  proofDocumentDate: '',

  singleWomanProofName: '',
  fullAddress: '',
  cityAreaPrabhag: '',
  pinCode: '',
  residenceType: '',
  landStatus: '',
  landAreaAcre: '',
  familyMemberCount: '',
  isBpl: '',

  totalChildren: '',
  boysCount: '',
  girlsCount: '',
  childrenBelow18Count: '',
  childrenInEducation: '',
  getsBalSangopanScholarship: '',
  children: [
    { childName: '', age: '', school: '', isDivyang: '' },
    { childName: '', age: '', school: '', isDivyang: '' },
    { childName: '', age: '', school: '', isDivyang: '' },
    { childName: '', age: '', school: '', isDivyang: '' },
  ],

  educationQualification: '',
  currentOccupation: '',
  womanMonthlyIncome: '',
  familyAnnualIncome: '',
  isSelfHelpGroupMember: '',

  skills: [],
  skillsOther: '',
  wantsSelfEmployment: '',
  expectedBusinessType: '',

  isAvailingGovtScheme: '',
  govtSchemeName: '',
  requiredSupport: [],
  requiredSupportOther: '',

  bankName: '',
  branchName: '',
  accountNumber: '',
  ifscCode: '',
  accountHolderName: '',

  docSingleWomanProof: false,
  docAadhaarCopy: false,
  docRationCopy: false,
  docVoterCopy: false,
  docBankPassbookOrCheque: false,
  docIncomeCertificate: false,
  docDisabilityCertificate: false,
  docOther: false,
  docOtherText: '',

  singleWomanProofFile: null,
  aadhaarCopyFile: null,
  rationCopyFile: null,
  voterCopyFile: null,
  bankPassbookFile: null,
  incomeCertificateFile: null,
  disabilityCertificateFile: null,
  otherDocumentFile: null,

  majorNeedSupport: '',

  declarationAccepted: false,
  declarationPlace: '',
  declarationDate: '',

  applicantSignatureName: '',
  operatorSignatureName: '',
  verifyingOfficerSignatureName: '',
  verificationOutcome: '',
  verificationRemarks: '',
  verificationDate: '',
  verificationOfficerNameDesignation: '',
  officeSealNote: '',

  mobileNumber: '',
  aadhaarNumber: '',
}
