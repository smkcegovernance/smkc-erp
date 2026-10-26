'use client'

import { ChangeEvent, useEffect, useMemo, useState } from 'react'
import { usePathname } from 'next/navigation'
import SWRHeader from './components/Header'
import { SWRFormData, initialFormData, SKILL_OPTIONS, SUPPORT_OPTIONS } from './types/formTypes'
import { submitSWRRegistration } from './services/api'
import ErpPopup from '@/app/components/ErpPopup'
import { getSWRPrintableSubmissionUrl, saveSWRPrintableSubmissionSnapshot } from '../../public/single-women-registration/utils/printableSubmission'

type PopupTone = 'success' | 'error' | 'info' | 'warning' | 'confirm'
interface PopupState { open: boolean; tone: PopupTone; title: string; description: string }

interface SubmissionPreviewState {
  registrationNumber: string
  submittedAt: string
  form: SWRFormData
}

const MAX_FILE_MB = 5
const ALLOWED_FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
const TODAY = new Date().toISOString().slice(0, 10)
const ZONE_OPTIONS = ['Sangli', 'Miraj', 'Kupwad'] as const

const SINGLE_WOMAN_TYPES: Array<{ value: SWRFormData['singleWomanType']; label: string }> = [
  { value: 'WIDOW', label: 'विधवा - पतीचे निधन झालेले' },
  { value: 'DESERTED', label: 'परित्यक्ता - पतीने सोडलेली / पतीपासून वेगळी राहणारी' },
  { value: 'DIVORCED', label: 'घटस्फोटित - कायदेशीर घटस्फोट झालेला' },
  { value: 'UNMARRIED_35_PLUS', label: 'अविवाहित - ३५ वर्षांपेक्षा जास्त वयाची व विवाह न झालेली' },
  { value: 'OTHER', label: 'इतर' },
]

const DOCUMENT_FILE_FIELDS = [
  { key: 'singleWomanProofFile', label: 'एकल महिला असल्याचा वैध पुरावा' },
  { key: 'aadhaarCopyFile', label: 'आधार कार्डची प्रत' },
  { key: 'rationCopyFile', label: 'रेशन कार्डची प्रत' },
  { key: 'voterCopyFile', label: 'मतदार ओळखपत्राची प्रत' },
  { key: 'bankPassbookFile', label: 'बँक पासबुक / रद्द केलेला धनादेश' },
  { key: 'incomeCertificateFile', label: 'उत्पन्नाचा दाखला (लागू असल्यास)' },
  { key: 'disabilityCertificateFile', label: 'दिव्यांगत्व प्रमाणपत्र (लागू असल्यास)' },
  { key: 'otherDocumentFile', label: 'इतर संबंधित कागदपत्र' },
] as const

const REQUIRED_DOCUMENT_FIELDS: Array<typeof DOCUMENT_FILE_FIELDS[number]['key']> = [
  'singleWomanProofFile',
  'aadhaarCopyFile',
]

const FIELD_CHAR_LIMITS: Partial<Record<keyof SWRFormData, number>> = {
  fullName: 80,
  rationCardNumber: 24,
  voterIdNumber: 24,
  rationCardTypeOther: 40,
  education: 80,
  livelihoodSource: 40,
  email: 80,
  singleWomanTypeOther: 40,
  fullAddress: 250,
  cityAreaPrabhag: 80,
  landAreaAcre: 10,
  familyMemberCount: 3,
  totalChildren: 3,
  boysCount: 3,
  girlsCount: 3,
  childrenBelow18Count: 3,
  educationQualification: 80,
  currentOccupation: 40,
  womanMonthlyIncome: 12,
  familyAnnualIncome: 12,
  skillsOther: 40,
  expectedBusinessType: 40,
  govtSchemeName: 40,
  requiredSupportOther: 40,
  bankName: 40,
  branchName: 40,
  accountHolderName: 40,
  majorNeedSupport: 120,
  declarationPlace: 40,
  applicantSignatureName: 60,
  proofDocumentNumber: 20,
}

function isBlank(value: string | undefined | null) {
  return !value || value.trim().length === 0
}

function onlyDigits(value: string, max: number): string {
  return value.replace(/\D/g, '').slice(0, max)
}

function trimToLimit(value: string, max?: number): string {
  if (!max || max <= 0) return value
  return value.length <= max ? value : value.slice(0, max)
}

function toNumberOrZero(value: string): number {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

function deriveAge(dob: string): string {
  if (!dob) return ''
  const birth = new Date(dob)
  if (Number.isNaN(birth.getTime())) return ''
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1
  }
  return age >= 0 ? String(age) : ''
}

function toDisplayDate(isoDate: string): string {
  if (!isoDate) return ''
  const parts = isoDate.split('-')
  if (parts.length !== 3) return isoDate
  return `${parts[2]}/${parts[1]}/${parts[0]}`
}

export default function SingleWomenRegistrationPage() {
  const pathname = usePathname()
  const publicMode = pathname?.startsWith('/public/') ?? false
  const [formData, setFormData] = useState<SWRFormData>(initialFormData)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [popup, setPopup] = useState<PopupState>({ open: false, tone: 'info', title: '', description: '' })
  const [submissionPreview, setSubmissionPreview] = useState<SubmissionPreviewState | null>(null)

  const resetForm = () => {
    setFormData({ ...initialFormData, registrationNumber: '', formDate: TODAY })
    setErrors({})
  }

  const closePopup = () => {
    const wasSuccess = popup.tone === 'success'
    setPopup(prev => ({ ...prev, open: false }))
    if (wasSuccess) {
      setSubmissionPreview(null)
      resetForm()
    }
  }

  const openPrintSubmissionPreview = (mode: 'print' | 'download' = 'download') => {
    if (!submissionPreview || typeof window === 'undefined') return
    const url = getSWRPrintableSubmissionUrl(submissionPreview.registrationNumber, mode)
    const printWindow = window.open(url, '_blank', 'noopener,noreferrer')
    if (!printWindow) {
      window.location.href = url
    }
  }

  useEffect(() => {
    setFormData(prev => ({ ...prev, registrationNumber: '', formDate: TODAY }))
  }, [])

  useEffect(() => {
    if (!formData.dob) return
    const nextAge = deriveAge(formData.dob)
    if (nextAge !== formData.age) {
      setFormData(prev => ({ ...prev, age: nextAge }))
    }
  }, [formData.dob, formData.age])

  const updateFormData = (field: string, value: unknown) => {
    setFormData(prev => {
      const next = { ...prev, [field]: value } as SWRFormData

      if (field === 'singleWomanType' && value !== 'OTHER') next.singleWomanTypeOther = ''
      if (field === 'rationCardType' && value !== 'OTHER') next.rationCardTypeOther = ''
      if (field === 'landStatus' && value !== 'HAS_FARM') next.landAreaAcre = ''
      if (field === 'wantsSelfEmployment' && value !== 'YES') next.expectedBusinessType = ''
      if (field === 'isAvailingGovtScheme' && value !== 'YES') next.govtSchemeName = ''
      if (field === 'docOther' && value !== true) next.docOtherText = ''

      if (field === 'skills' && !(next.skills || []).includes('इतर')) next.skillsOther = ''
      if (field === 'requiredSupport' && !(next.requiredSupport || []).includes('इतर')) next.requiredSupportOther = ''

      return next
    })

    if (errors[field]) {
      setErrors(prev => {
        const e = { ...prev }
        delete e[field]
        return e
      })
    }
  }

  const updateChild = (index: number, field: 'childName' | 'age' | 'school' | 'isDivyang', value: string) => {
    setFormData(prev => {
      const nextChildren = [...prev.children]
      const boundedValue =
        field === 'age'
          ? onlyDigits(value, 2)
          : field === 'childName'
            ? trimToLimit(value, 30)
            : field === 'school'
              ? trimToLimit(value, 30)
              : value
      nextChildren[index] = {
        ...nextChildren[index],
        [field]: boundedValue,
      }
      return { ...prev, children: nextChildren }
    })
  }

  const toggleListValue = (field: 'skills' | 'requiredSupport', value: string, checked: boolean) => {
    const current = new Set(formData[field])
    if (checked) current.add(value)
    else current.delete(value)
    updateFormData(field, Array.from(current))
  }

  const handleInput = (field: keyof SWRFormData) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      let value: string | boolean = e.target.value
      if (field === 'mobileNumber') value = onlyDigits(String(value), 10)
      if (field === 'aadhaarNumber') value = onlyDigits(String(value), 12)
      if (field === 'pinCode') value = onlyDigits(String(value), 6)
      if (field === 'monthlyIncome' || field === 'womanMonthlyIncome' || field === 'familyAnnualIncome' || field === 'landAreaAcre' || field === 'familyMemberCount' || field === 'totalChildren' || field === 'boysCount' || field === 'girlsCount' || field === 'childrenBelow18Count' || field === 'proofDocumentNumber') {
        value = String(value).replace(/[^\d.]/g, '')
      }
      if (field === 'accountNumber') value = onlyDigits(String(value), 18)
      if (field === 'ifscCode') value = String(value).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11)
      if (field === 'declarationAccepted') value = (e.target as HTMLInputElement).checked
      if (typeof value === 'string') {
        value = trimToLimit(value, FIELD_CHAR_LIMITS[field])
      }
      updateFormData(field, value)
    }

  const handleFile = (field: typeof DOCUMENT_FILE_FIELDS[number]['key']) =>
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0] || null
      if (!file) {
        updateFormData(field, null)
        if (field === 'singleWomanProofFile') updateFormData('docSingleWomanProof', false)
        if (field === 'aadhaarCopyFile') updateFormData('docAadhaarCopy', false)
        if (field === 'rationCopyFile') updateFormData('docRationCopy', false)
        if (field === 'voterCopyFile') updateFormData('docVoterCopy', false)
        if (field === 'bankPassbookFile') updateFormData('docBankPassbookOrCheque', false)
        if (field === 'incomeCertificateFile') updateFormData('docIncomeCertificate', false)
        if (field === 'disabilityCertificateFile') updateFormData('docDisabilityCertificate', false)
        if (field === 'otherDocumentFile') updateFormData('docOther', false)
        return
      }

      if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        setErrors(prev => ({ ...prev, [field]: 'कृपया PDF, JPG किंवा PNG फाइल निवडा.' }))
        e.target.value = ''
        return
      }

      if (file.size > MAX_FILE_MB * 1024 * 1024) {
        setErrors(prev => ({ ...prev, [field]: `फाइल साइज ${MAX_FILE_MB}MB पेक्षा कमी असावी.` }))
        e.target.value = ''
        return
      }

      setErrors(prev => {
        const next = { ...prev }
        delete next[field]
        return next
      })
      updateFormData(field, file)
      if (field === 'singleWomanProofFile') updateFormData('docSingleWomanProof', true)
      if (field === 'aadhaarCopyFile') updateFormData('docAadhaarCopy', true)
      if (field === 'rationCopyFile') updateFormData('docRationCopy', true)
      if (field === 'voterCopyFile') updateFormData('docVoterCopy', true)
      if (field === 'bankPassbookFile') updateFormData('docBankPassbookOrCheque', true)
      if (field === 'incomeCertificateFile') updateFormData('docIncomeCertificate', true)
      if (field === 'disabilityCertificateFile') updateFormData('docDisabilityCertificate', true)
      if (field === 'otherDocumentFile') updateFormData('docOther', true)
    }

  const validateForm = (data: SWRFormData = formData): Record<string, string> => {
    const nextErrors: Record<string, string> = {}

    if (isBlank(data.fullName)) nextErrors.fullName = 'पूर्ण नाव आवश्यक आहे.'
    if (isBlank(data.officePrabhag)) nextErrors.officePrabhag = 'झोन निवडणे आवश्यक आहे.'
    if (isBlank(data.dob)) nextErrors.dob = 'जन्मतारीख आवश्यक आहे.'
    if (data.dob && new Date(data.dob) > new Date()) nextErrors.dob = 'जन्मतारीख भविष्यकालीन असू शकत नाही.'
    if (!/^\d{10}$/.test(data.mobileNumber)) nextErrors.mobileNumber = 'वैध 10 अंकी मोबाईल नंबर आवश्यक आहे.'
    if (!/^\d{12}$/.test(data.aadhaarNumber)) nextErrors.aadhaarNumber = 'वैध 12 अंकी आधार क्रमांक आवश्यक आहे.'
    if (!isBlank(data.email) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) nextErrors.email = 'वैध ई-मेल प्रविष्ट करा.'
    if (isBlank(data.rationCardType)) nextErrors.rationCardType = 'रेशन कार्ड प्रकार निवडा.'
    if (data.rationCardType === 'OTHER' && isBlank(data.rationCardTypeOther)) nextErrors.rationCardTypeOther = 'कृपया इतर प्रकार नमूद करा.'

    if (isBlank(data.singleWomanType)) nextErrors.singleWomanType = 'एकल महिला प्रकार निवडा.'
    if (data.singleWomanType === 'OTHER' && isBlank(data.singleWomanTypeOther)) nextErrors.singleWomanTypeOther = 'कृपया इतर प्रकार नमूद करा.'
    if (isBlank(data.isDivyangSingleWoman)) nextErrors.isDivyangSingleWoman = 'दिव्यांग एकल महिला स्थिती निवडा.'

    if (isBlank(data.fullAddress)) nextErrors.fullAddress = 'संपूर्ण पत्ता आवश्यक आहे.'
    if (isBlank(data.cityAreaPrabhag)) nextErrors.cityAreaPrabhag = 'शहर / परिसर / प्रभाग आवश्यक आहे.'
    if (!/^\d{6}$/.test(data.pinCode)) nextErrors.pinCode = 'वैध 6 अंकी पिनकोड आवश्यक आहे.'
    if (isBlank(data.residenceType)) nextErrors.residenceType = 'निवासाचा प्रकार निवडा.'
    if (isBlank(data.landStatus)) nextErrors.landStatus = 'जमिनीचा तपशील निवडा.'
    if (data.landStatus === 'HAS_FARM' && isBlank(data.landAreaAcre)) nextErrors.landAreaAcre = 'शेती क्षेत्र भरा.'
    if (isBlank(data.familyMemberCount)) nextErrors.familyMemberCount = 'कुटुंबातील एकूण सदस्य भरा.'
    if (isBlank(data.isBpl)) nextErrors.isBpl = 'BPL स्थिती निवडा.'

    if (isBlank(data.totalChildren)) nextErrors.totalChildren = 'एकूण मुलांची संख्या भरा.'
    if (isBlank(data.boysCount)) nextErrors.boysCount = 'मुलगे संख्या भरा.'
    if (isBlank(data.girlsCount)) nextErrors.girlsCount = 'मुली संख्या भरा.'
    if (isBlank(data.childrenBelow18Count)) nextErrors.childrenBelow18Count = '१८ वर्षांखालील मुलांची संख्या भरा.'
    if (isBlank(data.childrenInEducation)) nextErrors.childrenInEducation = 'मुले शिक्षण घेत आहेत का हे निवडा.'
    if (isBlank(data.getsBalSangopanScholarship)) nextErrors.getsBalSangopanScholarship = 'बाल संगोपन शिष्यवृत्ती माहिती निवडा.'

    if (isBlank(data.educationQualification)) nextErrors.educationQualification = 'शैक्षणिक पात्रता भरा.'
    if (isBlank(data.currentOccupation)) nextErrors.currentOccupation = 'सध्याचा व्यवसाय / रोजगार भरा.'
    if (isBlank(data.womanMonthlyIncome)) nextErrors.womanMonthlyIncome = 'महिलेचे मासिक उत्पन्न भरा.'
    if (isBlank(data.familyAnnualIncome)) nextErrors.familyAnnualIncome = 'कुटुंबाचे वार्षिक उत्पन्न भरा.'
    if (isBlank(data.isSelfHelpGroupMember)) nextErrors.isSelfHelpGroupMember = 'बचत गट सदस्य स्थिती निवडा.'
    if (data.skills.length === 0) nextErrors.skills = 'किमान एक कौशल्य निवडा.'
    if (data.skills.includes('इतर') && isBlank(data.skillsOther)) nextErrors.skillsOther = 'इतर कौशल्य नमूद करा.'
    if (isBlank(data.wantsSelfEmployment)) nextErrors.wantsSelfEmployment = 'स्वयंरोजगार इच्छा निवडा.'
    if (data.wantsSelfEmployment === 'YES' && isBlank(data.expectedBusinessType)) nextErrors.expectedBusinessType = 'अपेक्षित व्यवसाय प्रकार भरा.'

    if (isBlank(data.isAvailingGovtScheme)) nextErrors.isAvailingGovtScheme = 'सध्याचा शासकीय योजना लाभ निवडा.'
    if (data.isAvailingGovtScheme === 'YES' && isBlank(data.govtSchemeName)) nextErrors.govtSchemeName = 'योजनेचे नाव भरा.'
    if (data.requiredSupport.length === 0) nextErrors.requiredSupport = 'किमान एक आवश्यक सहाय्य निवडा.'
    if (data.requiredSupport.includes('इतर') && isBlank(data.requiredSupportOther)) nextErrors.requiredSupportOther = 'इतर सहाय्य नमूद करा.'

    if (isBlank(data.bankName)) nextErrors.bankName = 'बँकेचे नाव आवश्यक आहे.'
    if (isBlank(data.branchName)) nextErrors.branchName = 'शाखेचे नाव आवश्यक आहे.'
    if (!/^\d{9,18}$/.test(data.accountNumber)) nextErrors.accountNumber = 'खाते क्रमांक 9 ते 18 अंकांचा असावा.'
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(data.ifscCode)) nextErrors.ifscCode = 'वैध IFSC कोड आवश्यक आहे.'
    if (isBlank(data.accountHolderName)) nextErrors.accountHolderName = 'खातेदाराचे नाव आवश्यक आहे.'

    if (!data.singleWomanProofFile) nextErrors.singleWomanProofFile = 'एकल महिला असल्याचा वैध पुरावा अपलोड करणे आवश्यक आहे.'
    if (!data.aadhaarCopyFile) nextErrors.aadhaarCopyFile = 'आधार कार्डची प्रत अपलोड करणे आवश्यक आहे.'
    if (data.otherDocumentFile && isBlank(data.docOtherText)) nextErrors.docOtherText = 'इतर कागदपत्र नमूद करा.'

    if (!data.declarationAccepted) nextErrors.declarationAccepted = 'घोषणा स्वीकारणे आवश्यक आहे.'
    if (isBlank(data.declarationPlace)) nextErrors.declarationPlace = 'ठिकाण आवश्यक आहे.'
    if (isBlank(data.declarationDate)) nextErrors.declarationDate = 'दिनांक आवश्यक आहे.'

    const childRowsHasData = data.children.some((row) => !isBlank(row.childName) || !isBlank(row.age) || !isBlank(row.school) || !isBlank(row.isDivyang))
    if (childRowsHasData) {
      data.children.forEach((row, index) => {
        if (!isBlank(row.childName) || !isBlank(row.age) || !isBlank(row.school) || !isBlank(row.isDivyang)) {
          if (isBlank(row.childName)) nextErrors[`child_${index}_name`] = 'नाव आवश्यक आहे.'
          if (isBlank(row.age)) nextErrors[`child_${index}_age`] = 'वय आवश्यक आहे.'
          if (!isBlank(row.age) && (toNumberOrZero(row.age) < 0 || toNumberOrZero(row.age) > 25)) nextErrors[`child_${index}_age`] = 'वय वैध नाही.'
          if (isBlank(row.school)) nextErrors[`child_${index}_school`] = 'शाळा / शिक्षण माहिती आवश्यक आहे.'
          if (isBlank(row.isDivyang)) nextErrors[`child_${index}_isDivyang`] = 'दिव्यांग स्थिती निवडा.'
        }
      })
    }

    return nextErrors
  }

  const uploadedDocumentCount = useMemo(() => {
    return DOCUMENT_FILE_FIELDS.reduce((count, f) => count + ((formData[f.key] as File | null) ? 1 : 0), 0)
  }, [formData])

  const firstInvalidFieldFocus = (combinedErrors: Record<string, string>) => {
    const firstKey = Object.keys(combinedErrors)[0]
    if (!firstKey || typeof window === 'undefined') return
    const element = document.querySelector(`[data-field="${firstKey}"]`) as HTMLElement | null
    if (!element) return
    element.scrollIntoView({ behavior: 'smooth', block: 'center' })
    if ('focus' in element) {
      setTimeout(() => element.focus(), 180)
    }
  }

  const handleSubmit = async () => {
    const combinedErrors = validateForm(formData)
    if (Object.keys(combinedErrors).length > 0) {
      setErrors(combinedErrors)
      setPopup({
        open: true,
        tone: 'warning',
        title: 'अपूर्ण माहिती',
        description: `कृपया ${Object.keys(combinedErrors).length} आवश्यक/अवैध फील्ड दुरुस्त करा.`,
      })
      firstInvalidFieldFocus(combinedErrors)
      return
    }

    setIsSubmitting(true)
    try {
      const result = await submitSWRRegistration(formData, publicMode)
      if (result.success) {
        const regNo = result.registrationNumber || formData.registrationNumber || '-'
        const submittedAt = new Date().toLocaleString('mr-IN')

        if (publicMode && regNo !== '-') {
          saveSWRPrintableSubmissionSnapshot({
            registrationNumber: regNo,
            submittedAt,
            formData,
          })
        }

        setSubmissionPreview({
          registrationNumber: regNo,
          submittedAt,
          form: { ...formData },
        })
        setPopup({
          open: true,
          tone: 'success',
          title: 'नोंदणी यशस्वी',
          description: `नोंदणी यशस्वीरित्या पूर्ण झाली. नोंदणी क्रमांक: ${regNo}`,
        })
      } else {
        setPopup({
          open: true,
          tone: 'error',
          title: 'नोंदणी अयशस्वी',
          description: result.message || 'नोंदणी करताना त्रुटी आली.',
        })
      }
    } catch {
      setPopup({ open: true, tone: 'error', title: 'त्रुटी', description: 'अपेक्षित त्रुटी आली. पुन्हा प्रयत्न करा.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="wcwc-registration-wrapper">
      <SWRHeader />
      <div className="container py-4 pb-5">
        <div className="card border-0 shadow-sm mb-3">
          <div className="card-body py-3">
            <div className="row g-3 align-items-end">
              <div className="col-lg-4 col-md-6">
                <label className="form-label mb-1">नोंदणी क्र.</label>
                <input className="form-control bg-light" value={formData.registrationNumber || 'ऑटो जनरेट होईल'} readOnly data-field="registrationNumber" />
              </div>
              <div className="col-lg-3 col-md-6">
                <label className="form-label mb-1">दिनांक</label>
                <input className="form-control bg-light" value={toDisplayDate(formData.formDate || TODAY)} readOnly data-field="formDate" />
              </div>
              <div className="col-lg-5 col-md-12">
                <label className="form-label mb-1">झोन / क्षेत्र</label>
                <select className={`form-select ${errors.officePrabhag ? 'is-invalid' : ''}`} value={formData.officePrabhag} onChange={handleInput('officePrabhag')} data-field="officePrabhag">
                  <option value="">झोन निवडा</option>
                  {ZONE_OPTIONS.map((zone) => (
                    <option key={zone} value={zone}>{zone}</option>
                  ))}
                </select>
                {errors.officePrabhag && <div className="invalid-feedback">{errors.officePrabhag}</div>}
              </div>
            </div>
          </div>
        </div>

        <div className="form-group-card">
          <div className="card-label">1. वैयक्तिक माहिती</div>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label">महिलेचे संपूर्ण नाव <span className="required">*</span></label>
              <input className={`form-control ${errors.fullName ? 'is-invalid' : ''}`} value={formData.fullName} onChange={handleInput('fullName')} data-field="fullName" />
              {errors.fullName && <div className="invalid-feedback">{errors.fullName}</div>}
            </div>
            <div className="col-md-4">
              <label className="form-label">जन्म दिनांक <span className="required">*</span></label>
              <input type="date" className={`form-control ${errors.dob ? 'is-invalid' : ''}`} value={formData.dob} onChange={handleInput('dob')} max={TODAY} data-field="dob" />
              {errors.dob && <div className="invalid-feedback">{errors.dob}</div>}
            </div>
            <div className="col-md-2">
              <label className="form-label">वय</label>
              <input className="form-control bg-light" value={formData.age} readOnly />
            </div>
            <div className="col-md-3">
              <label className="form-label">आधार क्रमांक <span className="required">*</span></label>
              <input className={`form-control ${errors.aadhaarNumber ? 'is-invalid' : ''}`} value={formData.aadhaarNumber} onChange={handleInput('aadhaarNumber')} inputMode="numeric" data-field="aadhaarNumber" />
              {errors.aadhaarNumber && <div className="invalid-feedback">{errors.aadhaarNumber}</div>}
            </div>
            <div className="col-md-3">
              <label className="form-label">मोबाईल क्रमांक <span className="required">*</span></label>
              <input className={`form-control ${errors.mobileNumber ? 'is-invalid' : ''}`} value={formData.mobileNumber} onChange={handleInput('mobileNumber')} inputMode="numeric" data-field="mobileNumber" />
              {errors.mobileNumber && <div className="invalid-feedback">{errors.mobileNumber}</div>}
            </div>
            <div className="col-md-4">
              <label className="form-label">रेशन कार्ड क्रमांक</label>
              <input className="form-control" value={formData.rationCardNumber} onChange={handleInput('rationCardNumber')} data-field="rationCardNumber" />
            </div>
            <div className="col-md-4">
              <label className="form-label">मतदार ओळखपत्र क्रमांक</label>
              <input className="form-control" value={formData.voterIdNumber} onChange={handleInput('voterIdNumber')} data-field="voterIdNumber" />
            </div>
            <div className="col-md-4">
              <label className="form-label">रेशन कार्ड प्रकार <span className="required">*</span></label>
              <select className={`form-select ${errors.rationCardType ? 'is-invalid' : ''}`} value={formData.rationCardType} onChange={handleInput('rationCardType')} data-field="rationCardType">
                <option value="">निवडा</option>
                <option value="SHUBHRA">शुभ्र</option>
                <option value="PIVALE">पिवळे</option>
                <option value="KESARI">केशरी</option>
                <option value="OTHER">इतर</option>
              </select>
              {errors.rationCardType && <div className="invalid-feedback">{errors.rationCardType}</div>}
            </div>
            {formData.rationCardType === 'OTHER' && (
              <div className="col-md-4">
                <label className="form-label">इतर रेशन कार्ड प्रकार <span className="required">*</span></label>
                <input className={`form-control ${errors.rationCardTypeOther ? 'is-invalid' : ''}`} value={formData.rationCardTypeOther} onChange={handleInput('rationCardTypeOther')} data-field="rationCardTypeOther" />
                {errors.rationCardTypeOther && <div className="invalid-feedback">{errors.rationCardTypeOther}</div>}
              </div>
            )}
            <div className="col-md-4">
              <label className="form-label">शिक्षण</label>
              <input className="form-control" value={formData.education} onChange={handleInput('education')} data-field="education" />
            </div>
            <div className="col-md-4">
              <label className="form-label">उदरनिर्वाहाचे साधन</label>
              <input className="form-control" value={formData.livelihoodSource} onChange={handleInput('livelihoodSource')} data-field="livelihoodSource" />
            </div>
            <div className="col-md-4">
              <label className="form-label">मासिक उत्पन्न</label>
              <input className="form-control" value={formData.monthlyIncome} onChange={handleInput('monthlyIncome')} data-field="monthlyIncome" />
            </div>
            <div className="col-md-6">
              <label className="form-label">ई-मेल (असल्यास)</label>
              <input className={`form-control ${errors.email ? 'is-invalid' : ''}`} value={formData.email} onChange={handleInput('email')} data-field="email" />
              {errors.email && <div className="invalid-feedback">{errors.email}</div>}
            </div>
          </div>
        </div>

        <div className="form-group-card">
          <div className="card-label">2. एकल महिलेचा प्रकार व पुरावा</div>
          <div className="row g-3">
            <div className="col-12" data-field="singleWomanType">
              <label className="form-label">योग्य पर्याय निवडा <span className="required">*</span></label>
              <div className="d-grid" style={{ gap: 8 }}>
                {SINGLE_WOMAN_TYPES.map((option) => (
                  <label key={option.value} className="form-check custom-radio">
                    <input className="form-check-input" type="radio" name="singleWomanType" value={option.value} checked={formData.singleWomanType === option.value} onChange={handleInput('singleWomanType')} />
                    <span className="form-check-label">{option.label}</span>
                  </label>
                ))}
              </div>
              {errors.singleWomanType && <div className="text-danger small mt-1">{errors.singleWomanType}</div>}
            </div>
            {formData.singleWomanType === 'OTHER' && (
              <div className="col-md-6">
                <label className="form-label">कृपया नमूद करा <span className="required">*</span></label>
                <input className={`form-control ${errors.singleWomanTypeOther ? 'is-invalid' : ''}`} value={formData.singleWomanTypeOther} onChange={handleInput('singleWomanTypeOther')} data-field="singleWomanTypeOther" />
                {errors.singleWomanTypeOther && <div className="invalid-feedback">{errors.singleWomanTypeOther}</div>}
              </div>
            )}
            <div className="col-md-6" data-field="isDivyangSingleWoman">
              <label className="form-label">दिव्यांग एकल महिला आहे का? <span className="required">*</span></label>
              <div className="d-flex gap-3 mt-1">
                <label className="form-check custom-radio"><input className="form-check-input" type="radio" name="isDivyangSingleWoman" value="YES" checked={formData.isDivyangSingleWoman === 'YES'} onChange={handleInput('isDivyangSingleWoman')} /><span className="form-check-label">होय</span></label>
                <label className="form-check custom-radio"><input className="form-check-input" type="radio" name="isDivyangSingleWoman" value="NO" checked={formData.isDivyangSingleWoman === 'NO'} onChange={handleInput('isDivyangSingleWoman')} /><span className="form-check-label">नाही</span></label>
              </div>
              {errors.isDivyangSingleWoman && <div className="text-danger small mt-1">{errors.isDivyangSingleWoman}</div>}
            </div>
            <div className="col-md-6">
              <label className="form-label">कागदपत्र क्रमांक (असल्यास)</label>
              <input className="form-control" value={formData.proofDocumentNumber} onChange={handleInput('proofDocumentNumber')} data-field="proofDocumentNumber" />
            </div>
            <div className="col-md-6">
              <label className="form-label">कागदपत्र दिनांक</label>
              <input type="date" className="form-control" value={formData.proofDocumentDate} onChange={handleInput('proofDocumentDate')} max={TODAY} data-field="proofDocumentDate" />
            </div>
          </div>
        </div>

        <div className="form-group-card">
          <div className="card-label">3. कुटुंब व निवासाचा तपशील</div>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">एकल महिला असल्याचा पुरावा / कागदपत्राचे नाव</label>
              <input className="form-control" value={formData.singleWomanProofName} onChange={handleInput('singleWomanProofName')} data-field="singleWomanProofName" />
            </div>
            <div className="col-12">
              <label className="form-label">संपूर्ण पत्ता <span className="required">*</span></label>
              <textarea className={`form-control ${errors.fullAddress ? 'is-invalid' : ''}`} rows={2} value={formData.fullAddress} onChange={handleInput('fullAddress')} data-field="fullAddress" />
              {errors.fullAddress && <div className="invalid-feedback">{errors.fullAddress}</div>}
            </div>
            <div className="col-md-6">
              <label className="form-label">शहर / परिसर / प्रभाग <span className="required">*</span></label>
              <input className={`form-control ${errors.cityAreaPrabhag ? 'is-invalid' : ''}`} value={formData.cityAreaPrabhag} onChange={handleInput('cityAreaPrabhag')} data-field="cityAreaPrabhag" />
              {errors.cityAreaPrabhag && <div className="invalid-feedback">{errors.cityAreaPrabhag}</div>}
            </div>
            <div className="col-md-3">
              <label className="form-label">पिन कोड <span className="required">*</span></label>
              <input className={`form-control ${errors.pinCode ? 'is-invalid' : ''}`} value={formData.pinCode} onChange={handleInput('pinCode')} inputMode="numeric" data-field="pinCode" />
              {errors.pinCode && <div className="invalid-feedback">{errors.pinCode}</div>}
            </div>
            <div className="col-md-3">
              <label className="form-label">निवासाचा प्रकार <span className="required">*</span></label>
              <select className={`form-select ${errors.residenceType ? 'is-invalid' : ''}`} value={formData.residenceType} onChange={handleInput('residenceType')} data-field="residenceType">
                <option value="">निवडा</option>
                <option value="OWN">स्वतःचे घर</option>
                <option value="RENTED">भाड्याचे घर</option>
                <option value="RELATIVE_OTHER">नातेवाईकांकडे / इतर</option>
                <option value="PLOT">प्लॉट</option>
              </select>
              {errors.residenceType && <div className="invalid-feedback">{errors.residenceType}</div>}
            </div>
            <div className="col-md-6" data-field="landStatus">
              <label className="form-label">जमिनीचा तपशील <span className="required">*</span></label>
              <div className="d-flex gap-3 mt-1">
                <label className="form-check custom-radio"><input className="form-check-input" type="radio" name="landStatus" value="HAS_FARM" checked={formData.landStatus === 'HAS_FARM'} onChange={handleInput('landStatus')} /><span className="form-check-label">शेती आहे</span></label>
                <label className="form-check custom-radio"><input className="form-check-input" type="radio" name="landStatus" value="LANDLESS" checked={formData.landStatus === 'LANDLESS'} onChange={handleInput('landStatus')} /><span className="form-check-label">भूमीहीन</span></label>
              </div>
              {errors.landStatus && <div className="text-danger small mt-1">{errors.landStatus}</div>}
            </div>
            {formData.landStatus === 'HAS_FARM' && (
              <div className="col-md-3">
                <label className="form-label">शेती क्षेत्र (एकर) <span className="required">*</span></label>
                <input className={`form-control ${errors.landAreaAcre ? 'is-invalid' : ''}`} value={formData.landAreaAcre} onChange={handleInput('landAreaAcre')} data-field="landAreaAcre" />
                {errors.landAreaAcre && <div className="invalid-feedback">{errors.landAreaAcre}</div>}
              </div>
            )}
            <div className="col-md-3">
              <label className="form-label">कुटुंबातील एकूण सदस्य <span className="required">*</span></label>
              <input className={`form-control ${errors.familyMemberCount ? 'is-invalid' : ''}`} value={formData.familyMemberCount} onChange={handleInput('familyMemberCount')} data-field="familyMemberCount" />
              {errors.familyMemberCount && <div className="invalid-feedback">{errors.familyMemberCount}</div>}
            </div>
            <div className="col-md-6" data-field="isBpl">
              <label className="form-label">कुटुंब दारिद्र्य रेषेखालील आहे का? <span className="required">*</span></label>
              <div className="d-flex gap-3 mt-1">
                <label className="form-check custom-radio"><input className="form-check-input" type="radio" name="isBpl" value="YES" checked={formData.isBpl === 'YES'} onChange={handleInput('isBpl')} /><span className="form-check-label">होय</span></label>
                <label className="form-check custom-radio"><input className="form-check-input" type="radio" name="isBpl" value="NO" checked={formData.isBpl === 'NO'} onChange={handleInput('isBpl')} /><span className="form-check-label">नाही</span></label>
              </div>
              {errors.isBpl && <div className="text-danger small mt-1">{errors.isBpl}</div>}
            </div>
          </div>
        </div>

        <div className="form-group-card">
          <div className="card-label">4. अपत्यांची माहिती</div>
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label">एकूण मुलांची संख्या <span className="required">*</span></label>
              <input className={`form-control ${errors.totalChildren ? 'is-invalid' : ''}`} value={formData.totalChildren} onChange={handleInput('totalChildren')} data-field="totalChildren" />
              {errors.totalChildren && <div className="invalid-feedback">{errors.totalChildren}</div>}
            </div>
            <div className="col-md-3">
              <label className="form-label">मुलगे <span className="required">*</span></label>
              <input className={`form-control ${errors.boysCount ? 'is-invalid' : ''}`} value={formData.boysCount} onChange={handleInput('boysCount')} data-field="boysCount" />
              {errors.boysCount && <div className="invalid-feedback">{errors.boysCount}</div>}
            </div>
            <div className="col-md-3">
              <label className="form-label">मुली <span className="required">*</span></label>
              <input className={`form-control ${errors.girlsCount ? 'is-invalid' : ''}`} value={formData.girlsCount} onChange={handleInput('girlsCount')} data-field="girlsCount" />
              {errors.girlsCount && <div className="invalid-feedback">{errors.girlsCount}</div>}
            </div>
            <div className="col-md-3">
              <label className="form-label">१८ वर्षांखालील मुले <span className="required">*</span></label>
              <input className={`form-control ${errors.childrenBelow18Count ? 'is-invalid' : ''}`} value={formData.childrenBelow18Count} onChange={handleInput('childrenBelow18Count')} data-field="childrenBelow18Count" />
              {errors.childrenBelow18Count && <div className="invalid-feedback">{errors.childrenBelow18Count}</div>}
            </div>
            <div className="col-md-6" data-field="childrenInEducation">
              <label className="form-label">मुले शिक्षण घेत आहेत का? <span className="required">*</span></label>
              <div className="d-flex gap-3 mt-1">
                <label className="form-check custom-radio"><input className="form-check-input" type="radio" name="childrenInEducation" value="YES" checked={formData.childrenInEducation === 'YES'} onChange={handleInput('childrenInEducation')} /><span className="form-check-label">होय</span></label>
                <label className="form-check custom-radio"><input className="form-check-input" type="radio" name="childrenInEducation" value="NO" checked={formData.childrenInEducation === 'NO'} onChange={handleInput('childrenInEducation')} /><span className="form-check-label">नाही</span></label>
              </div>
              {errors.childrenInEducation && <div className="text-danger small mt-1">{errors.childrenInEducation}</div>}
            </div>
            <div className="col-md-6" data-field="getsBalSangopanScholarship">
              <label className="form-label">बाल संगोपन शिष्यवृत्तीचा लाभ मिळतो का? <span className="required">*</span></label>
              <div className="d-flex gap-3 mt-1">
                <label className="form-check custom-radio"><input className="form-check-input" type="radio" name="getsBalSangopanScholarship" value="YES" checked={formData.getsBalSangopanScholarship === 'YES'} onChange={handleInput('getsBalSangopanScholarship')} /><span className="form-check-label">होय</span></label>
                <label className="form-check custom-radio"><input className="form-check-input" type="radio" name="getsBalSangopanScholarship" value="NO" checked={formData.getsBalSangopanScholarship === 'NO'} onChange={handleInput('getsBalSangopanScholarship')} /><span className="form-check-label">नाही</span></label>
              </div>
              {errors.getsBalSangopanScholarship && <div className="text-danger small mt-1">{errors.getsBalSangopanScholarship}</div>}
            </div>

            <div className="col-12 mt-2">
              <div className="table-responsive">
                <table className="table table-bordered align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: 60 }}>अ.क्र.</th>
                      <th>अपत्याचे नाव</th>
                      <th style={{ width: 110 }}>वय</th>
                      <th>शाळा / महाविद्यालय / शिक्षण</th>
                      <th style={{ width: 160 }}>दिव्यांग?</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.children.map((child, index) => (
                      <tr key={index}>
                        <td>{index + 1}</td>
                        <td>
                          <input
                            className={`form-control ${errors[`child_${index}_name`] ? 'is-invalid' : ''}`}
                            value={child.childName}
                            onChange={(e) => updateChild(index, 'childName', e.target.value)}
                            data-field={`child_${index}_name`}
                          />
                          {errors[`child_${index}_name`] && <div className="invalid-feedback d-block">{errors[`child_${index}_name`]}</div>}
                        </td>
                        <td>
                          <input
                            className={`form-control ${errors[`child_${index}_age`] ? 'is-invalid' : ''}`}
                            value={child.age}
                            onChange={(e) => updateChild(index, 'age', e.target.value)}
                            data-field={`child_${index}_age`}
                          />
                          {errors[`child_${index}_age`] && <div className="invalid-feedback d-block">{errors[`child_${index}_age`]}</div>}
                        </td>
                        <td>
                          <input
                            className={`form-control ${errors[`child_${index}_school`] ? 'is-invalid' : ''}`}
                            value={child.school}
                            onChange={(e) => updateChild(index, 'school', e.target.value)}
                            data-field={`child_${index}_school`}
                          />
                          {errors[`child_${index}_school`] && <div className="invalid-feedback d-block">{errors[`child_${index}_school`]}</div>}
                        </td>
                        <td data-field={`child_${index}_isDivyang`}>
                          <div className="d-flex gap-2">
                            <label className="form-check custom-radio"><input className="form-check-input" type="radio" name={`childDivyang_${index}`} checked={child.isDivyang === 'YES'} onChange={() => updateChild(index, 'isDivyang', 'YES')} /><span className="form-check-label">होय</span></label>
                            <label className="form-check custom-radio"><input className="form-check-input" type="radio" name={`childDivyang_${index}`} checked={child.isDivyang === 'NO'} onChange={() => updateChild(index, 'isDivyang', 'NO')} /><span className="form-check-label">नाही</span></label>
                          </div>
                          {errors[`child_${index}_isDivyang`] && <div className="text-danger small">{errors[`child_${index}_isDivyang`]}</div>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="form-group-card">
          <div className="card-label">5. शैक्षणिक, कौशल्य व रोजगाराची माहिती</div>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">शैक्षणिक पात्रता <span className="required">*</span></label>
              <input className={`form-control ${errors.educationQualification ? 'is-invalid' : ''}`} value={formData.educationQualification} onChange={handleInput('educationQualification')} data-field="educationQualification" />
              {errors.educationQualification && <div className="invalid-feedback">{errors.educationQualification}</div>}
            </div>
            <div className="col-md-6">
              <label className="form-label">सध्याचा व्यवसाय / रोजगार <span className="required">*</span></label>
              <input className={`form-control ${errors.currentOccupation ? 'is-invalid' : ''}`} value={formData.currentOccupation} onChange={handleInput('currentOccupation')} data-field="currentOccupation" />
              {errors.currentOccupation && <div className="invalid-feedback">{errors.currentOccupation}</div>}
            </div>
            <div className="col-md-4">
              <label className="form-label">महिलेचे मासिक उत्पन्न (रु.) <span className="required">*</span></label>
              <input className={`form-control ${errors.womanMonthlyIncome ? 'is-invalid' : ''}`} value={formData.womanMonthlyIncome} onChange={handleInput('womanMonthlyIncome')} data-field="womanMonthlyIncome" />
              {errors.womanMonthlyIncome && <div className="invalid-feedback">{errors.womanMonthlyIncome}</div>}
            </div>
            <div className="col-md-4">
              <label className="form-label">कुटुंबाचे वार्षिक उत्पन्न (रु.) <span className="required">*</span></label>
              <input className={`form-control ${errors.familyAnnualIncome ? 'is-invalid' : ''}`} value={formData.familyAnnualIncome} onChange={handleInput('familyAnnualIncome')} data-field="familyAnnualIncome" />
              {errors.familyAnnualIncome && <div className="invalid-feedback">{errors.familyAnnualIncome}</div>}
            </div>
            <div className="col-md-4" data-field="isSelfHelpGroupMember">
              <label className="form-label">बचत गटाची सदस्य आहे का? <span className="required">*</span></label>
              <div className="d-flex gap-3 mt-1">
                <label className="form-check custom-radio"><input className="form-check-input" type="radio" name="isSelfHelpGroupMember" value="YES" checked={formData.isSelfHelpGroupMember === 'YES'} onChange={handleInput('isSelfHelpGroupMember')} /><span className="form-check-label">होय</span></label>
                <label className="form-check custom-radio"><input className="form-check-input" type="radio" name="isSelfHelpGroupMember" value="NO" checked={formData.isSelfHelpGroupMember === 'NO'} onChange={handleInput('isSelfHelpGroupMember')} /><span className="form-check-label">नाही</span></label>
              </div>
              {errors.isSelfHelpGroupMember && <div className="text-danger small mt-1">{errors.isSelfHelpGroupMember}</div>}
            </div>

            <div className="col-12" data-field="skills">
              <label className="form-label">महिलेकडे असलेले कौशल्य <span className="required">*</span></label>
              <div className="row g-2">
                {SKILL_OPTIONS.map((skill) => (
                  <div key={skill} className="col-lg-3 col-md-4 col-sm-6">
                    <label className="form-check custom-checkbox">
                      <input className="form-check-input" type="checkbox" checked={formData.skills.includes(skill)} onChange={(e) => toggleListValue('skills', skill, e.target.checked)} />
                      <span className="form-check-label">{skill}</span>
                    </label>
                  </div>
                ))}
              </div>
              {errors.skills && <div className="text-danger small mt-1">{errors.skills}</div>}
            </div>
            {formData.skills.includes('इतर') && (
              <div className="col-md-6">
                <label className="form-label">इतर कौशल्य</label>
                <input className={`form-control ${errors.skillsOther ? 'is-invalid' : ''}`} value={formData.skillsOther} onChange={handleInput('skillsOther')} data-field="skillsOther" />
                {errors.skillsOther && <div className="invalid-feedback">{errors.skillsOther}</div>}
              </div>
            )}

            <div className="col-md-6" data-field="wantsSelfEmployment">
              <label className="form-label">स्वयंरोजगार सुरू करण्याची इच्छा आहे का? <span className="required">*</span></label>
              <div className="d-flex gap-3 mt-1">
                <label className="form-check custom-radio"><input className="form-check-input" type="radio" name="wantsSelfEmployment" value="YES" checked={formData.wantsSelfEmployment === 'YES'} onChange={handleInput('wantsSelfEmployment')} /><span className="form-check-label">होय</span></label>
                <label className="form-check custom-radio"><input className="form-check-input" type="radio" name="wantsSelfEmployment" value="NO" checked={formData.wantsSelfEmployment === 'NO'} onChange={handleInput('wantsSelfEmployment')} /><span className="form-check-label">नाही</span></label>
              </div>
              {errors.wantsSelfEmployment && <div className="text-danger small mt-1">{errors.wantsSelfEmployment}</div>}
            </div>
            {formData.wantsSelfEmployment === 'YES' && (
              <div className="col-md-6">
                <label className="form-label">अपेक्षित व्यवसायाचा प्रकार <span className="required">*</span></label>
                <input className={`form-control ${errors.expectedBusinessType ? 'is-invalid' : ''}`} value={formData.expectedBusinessType} onChange={handleInput('expectedBusinessType')} data-field="expectedBusinessType" />
                {errors.expectedBusinessType && <div className="invalid-feedback">{errors.expectedBusinessType}</div>}
              </div>
            )}
          </div>
        </div>

        <div className="form-group-card">
          <div className="card-label">6. शासनाच्या योजनांचा लाभ व आवश्यक सहाय्य</div>
          <div className="row g-3">
            <div className="col-md-6" data-field="isAvailingGovtScheme">
              <label className="form-label">सध्या कोणत्याही शासकीय योजनेचा लाभ घेत आहे का? <span className="required">*</span></label>
              <div className="d-flex gap-3 mt-1">
                <label className="form-check custom-radio"><input className="form-check-input" type="radio" name="isAvailingGovtScheme" value="YES" checked={formData.isAvailingGovtScheme === 'YES'} onChange={handleInput('isAvailingGovtScheme')} /><span className="form-check-label">होय</span></label>
                <label className="form-check custom-radio"><input className="form-check-input" type="radio" name="isAvailingGovtScheme" value="NO" checked={formData.isAvailingGovtScheme === 'NO'} onChange={handleInput('isAvailingGovtScheme')} /><span className="form-check-label">नाही</span></label>
              </div>
              {errors.isAvailingGovtScheme && <div className="text-danger small mt-1">{errors.isAvailingGovtScheme}</div>}
            </div>
            {formData.isAvailingGovtScheme === 'YES' && (
              <div className="col-md-6">
                <label className="form-label">योजनेचे नाव <span className="required">*</span></label>
                <input className={`form-control ${errors.govtSchemeName ? 'is-invalid' : ''}`} value={formData.govtSchemeName} onChange={handleInput('govtSchemeName')} data-field="govtSchemeName" />
                {errors.govtSchemeName && <div className="invalid-feedback">{errors.govtSchemeName}</div>}
              </div>
            )}

            <div className="col-12" data-field="requiredSupport">
              <label className="form-label">कोणत्या प्रकारचे सहाय्य आवश्यक आहे? <span className="required">*</span></label>
              <div className="row g-2">
                {SUPPORT_OPTIONS.map((option) => (
                  <div key={option} className="col-lg-4 col-md-6">
                    <label className="form-check custom-checkbox">
                      <input className="form-check-input" type="checkbox" checked={formData.requiredSupport.includes(option)} onChange={(e) => toggleListValue('requiredSupport', option, e.target.checked)} />
                      <span className="form-check-label">{option}</span>
                    </label>
                  </div>
                ))}
              </div>
              {errors.requiredSupport && <div className="text-danger small mt-1">{errors.requiredSupport}</div>}
            </div>
            {formData.requiredSupport.includes('इतर') && (
              <div className="col-md-6">
                <label className="form-label">इतर सहाय्य</label>
                <input className={`form-control ${errors.requiredSupportOther ? 'is-invalid' : ''}`} value={formData.requiredSupportOther} onChange={handleInput('requiredSupportOther')} data-field="requiredSupportOther" />
                {errors.requiredSupportOther && <div className="invalid-feedback">{errors.requiredSupportOther}</div>}
              </div>
            )}
          </div>
        </div>

        <div className="form-group-card">
          <div className="card-label">7. बँक खात्याचा तपशील</div>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">बँकेचे नाव <span className="required">*</span></label>
              <input className={`form-control ${errors.bankName ? 'is-invalid' : ''}`} value={formData.bankName} onChange={handleInput('bankName')} data-field="bankName" />
              {errors.bankName && <div className="invalid-feedback">{errors.bankName}</div>}
            </div>
            <div className="col-md-4">
              <label className="form-label">शाखेचे नाव <span className="required">*</span></label>
              <input className={`form-control ${errors.branchName ? 'is-invalid' : ''}`} value={formData.branchName} onChange={handleInput('branchName')} data-field="branchName" />
              {errors.branchName && <div className="invalid-feedback">{errors.branchName}</div>}
            </div>
            <div className="col-md-4">
              <label className="form-label">खाते क्रमांक <span className="required">*</span></label>
              <input className={`form-control ${errors.accountNumber ? 'is-invalid' : ''}`} value={formData.accountNumber} onChange={handleInput('accountNumber')} data-field="accountNumber" />
              {errors.accountNumber && <div className="invalid-feedback">{errors.accountNumber}</div>}
            </div>
            <div className="col-md-4">
              <label className="form-label">IFSC Code <span className="required">*</span></label>
              <input className={`form-control ${errors.ifscCode ? 'is-invalid' : ''}`} value={formData.ifscCode} onChange={handleInput('ifscCode')} data-field="ifscCode" />
              {errors.ifscCode && <div className="invalid-feedback">{errors.ifscCode}</div>}
            </div>
            <div className="col-md-8">
              <label className="form-label">खातेदाराचे नाव <span className="required">*</span></label>
              <input className={`form-control ${errors.accountHolderName ? 'is-invalid' : ''}`} value={formData.accountHolderName} onChange={handleInput('accountHolderName')} data-field="accountHolderName" />
              {errors.accountHolderName && <div className="invalid-feedback">{errors.accountHolderName}</div>}
            </div>
          </div>
        </div>

        <div className="form-group-card">
          <div className="card-label">8. आवश्यक कागदपत्रे अपलोड</div>
          <div className="small text-muted mb-2">खालील संबंधित कागदपत्रांच्या फाइल्स अपलोड करा. <span className="required">*</span> चिन्ह असलेली कागदपत्रे अनिवार्य आहेत.</div>
          <div className="row g-3">
            {formData.otherDocumentFile && (
              <div className="col-md-6">
                <label className="form-label">इतर कागदपत्र तपशील</label>
                <input className={`form-control ${errors.docOtherText ? 'is-invalid' : ''}`} value={formData.docOtherText} onChange={handleInput('docOtherText')} data-field="docOtherText" />
                {errors.docOtherText && <div className="invalid-feedback">{errors.docOtherText}</div>}
              </div>
            )}
            <div className="col-12">
              <div className="row g-2">
                {DOCUMENT_FILE_FIELDS.map((f) => (
                  <div className="col-lg-6" key={f.key}>
                    <label className="form-label mb-1">{f.label} {REQUIRED_DOCUMENT_FIELDS.includes(f.key) && <span className="required">*</span>}</label>
                    <input type="file" className={`form-control ${errors[f.key] ? 'is-invalid' : ''}`} onChange={handleFile(f.key)} data-field={f.key} />
                    {errors[f.key] && <div className="invalid-feedback">{errors[f.key]}</div>}
                    {(formData[f.key] as File | null)?.name && <div className="small text-muted mt-1">निवडलेली फाइल: {(formData[f.key] as File | null)?.name}</div>}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="small text-muted mt-2">एकूण अपलोड केलेली कागदपत्रे: {uploadedDocumentCount}</div>
        </div>

        <div className="form-group-card">
          <div className="card-label">9. महिलेची प्रमुख गरज / अपेक्षित सहाय्य</div>
          <textarea className="form-control" rows={3} value={formData.majorNeedSupport} onChange={handleInput('majorNeedSupport')} placeholder="कृपया गरज थोडक्यात नमूद करा" data-field="majorNeedSupport" />
        </div>

        <div className="form-group-card">
          <div className="card-label">10. घोषणा</div>
          <p className="mb-3" style={{ color: 'var(--ink-soft)' }}>
            मी या अर्जामध्ये दिलेली माहिती माझ्या माहितीनुसार खरी व अचूक आहे. आवश्यकतेनुसार संबंधित कागदपत्रे सादर करण्यास मी तयार आहे.
          </p>
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">ठिकाण <span className="required">*</span></label>
              <input className={`form-control ${errors.declarationPlace ? 'is-invalid' : ''}`} value={formData.declarationPlace} onChange={handleInput('declarationPlace')} data-field="declarationPlace" />
              {errors.declarationPlace && <div className="invalid-feedback">{errors.declarationPlace}</div>}
            </div>
            <div className="col-md-4">
              <label className="form-label">दिनांक <span className="required">*</span></label>
              <input type="date" className={`form-control ${errors.declarationDate ? 'is-invalid' : ''}`} value={formData.declarationDate} onChange={handleInput('declarationDate')} max={TODAY} data-field="declarationDate" />
              {errors.declarationDate && <div className="invalid-feedback">{errors.declarationDate}</div>}
            </div>
            <div className="col-md-4">
              <label className="form-label">अर्जदार महिलेचे नाव / सही</label>
              <input className="form-control" value={formData.applicantSignatureName} onChange={handleInput('applicantSignatureName')} data-field="applicantSignatureName" />
            </div>
            <div className="col-12" data-field="declarationAccepted">
              <label className="form-check custom-checkbox">
                <input className="form-check-input" type="checkbox" checked={formData.declarationAccepted} onChange={handleInput('declarationAccepted')} />
                <span className="form-check-label">मी वरील घोषणेशी सहमत आहे <span className="required">*</span></span>
              </label>
              {errors.declarationAccepted && <div className="text-danger small mt-1">{errors.declarationAccepted}</div>}
            </div>
          </div>
        </div>

        <div className="d-flex flex-wrap gap-2 justify-content-end mt-4">
          <button type="button" className="btn btn-outline-secondary" onClick={resetForm} disabled={isSubmitting}>Clear</button>
          <button type="button" className="btn btn-success" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? <><span className="spinner-border spinner-border-sm me-2" />नोंदणी होत आहे...</> : <>नोंदणी करा</>}
          </button>
        </div>
      </div>

      {popup.open && (
        <ErpPopup
          tone={popup.tone}
          title={popup.title}
          description={popup.description}
          onClose={closePopup}
          closeOnBackdrop={true}
          actions={popup.tone === 'success'
            ? [
                { label: 'View Form', onClick: () => openPrintSubmissionPreview('print'), variant: 'secondary' },
                { label: 'Print / PDF', onClick: () => openPrintSubmissionPreview('download'), variant: 'secondary' },
                { label: 'Close', onClick: closePopup, variant: 'primary' },
              ]
            : undefined}
        >
          {popup.tone === 'success' && submissionPreview ? (
            <div style={{ display: 'grid', gap: 10, maxHeight: '55vh', overflowY: 'auto', paddingRight: 4 }}>
              <div className="row g-2">
                <div className="col-md-6"><strong>नोंदणी क्र.:</strong> {submissionPreview.registrationNumber}</div>
                <div className="col-md-6"><strong>दिनांक:</strong> {submissionPreview.submittedAt}</div>
                <div className="col-md-6"><strong>नाव:</strong> {submissionPreview.form.fullName || '—'}</div>
                <div className="col-md-6"><strong>मोबाईल:</strong> {submissionPreview.form.mobileNumber || '—'}</div>
              </div>
              <div>
                <div className="small text-muted mb-1">अपलोड कागदपत्रे चेकलिस्ट</div>
                <div className="row g-1">
                  {DOCUMENT_FILE_FIELDS.map((doc) => {
                    const file = submissionPreview.form[doc.key] as File | null
                    return (
                      <div className="col-12" key={doc.key}>
                        <span style={{ color: file ? '#117a5d' : '#9ca3af', fontWeight: 700, marginRight: 6 }}>{file ? '✓' : '✗'}</span>
                        <span>{doc.label}</span>
                        {file ? <span className="small text-muted"> - {file.name}</span> : null}
                      </div>
                    )
                  })}
                </div>
              </div>
              <div className="small text-muted">टीप: Print / PDF बटनवर क्लिक केल्यावर थेट प्रिंट प्रीव्ह्यू उघडेल.</div>
            </div>
          ) : null}
        </ErpPopup>
      )}
    </div>
  )
}
