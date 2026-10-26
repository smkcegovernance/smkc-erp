'use client'

import type { SWRFormData, ApiResponse } from '../types/formTypes'

const BASE = '/api/women-child-welfare/single-women'
const PUBLIC_BASE = '/api/public/single-women-registration'
const TIMEOUT_MS = 15_000
const OTHER_INFO_MAX_LEN = 2000000
export const SWR_OTHER_INFO_MAX_LEN = OTHER_INFO_MAX_LEN

export type SWROtherInfoSizeCheck = {
  withinLimit: boolean
  size: number
  limit: number
  overBy: number
  suggestions: string[]
}

function normalizeRecordIdentifier(identifier: string): string {
  const raw = String(identifier || '').trim()
  if (!raw) return ''

  // Some Oracle numeric IDs can flow as decimal-like strings (e.g. "8.0").
  const numericLike = raw.match(/^(\d+)(?:\.0+)?$/)
  if (numericLike) return numericLike[1]

  return raw
}

function extractRowsFromListPayload(data: unknown): Array<Record<string, unknown>> {
  if (!data) return []
  if (Array.isArray(data)) return data as Array<Record<string, unknown>>

  const obj = data as Record<string, unknown>
  const firstArray = Object.keys(obj).find((k) => Array.isArray(obj[k]))
  if (!firstArray) return []
  return (obj[firstArray] as unknown[]).filter((item) => typeof item === 'object' && item !== null) as Array<Record<string, unknown>>
}

async function safeFetch(p: string, options: RequestInit = {}): Promise<ApiResponse> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(p, { ...options, signal: controller.signal })
    clearTimeout(timer)
    let data: ApiResponse
    try { data = await res.json() as ApiResponse } catch {
      return { success: false, errorCode: 'SERVER_ERROR', message: 'सर्व्हरकडून अवैध प्रतिसाद आला.' }
    }
    if (!res.ok && !data.message) data.message = 'विनंती अयशस्वी झाली.'
    return data
  } catch (err) {
    clearTimeout(timer)
    if (err instanceof Error && err.name === 'AbortError')
      return { success: false, errorCode: 'GATEWAY_TIMEOUT', message: 'सर्व्हर प्रतिसाद देत नाही.' }
    if (typeof navigator !== 'undefined' && !navigator.onLine)
      return { success: false, errorCode: 'NO_INTERNET', message: 'इंटरनेट कनेक्शन नाही.' }
    return { success: false, errorCode: 'SERVER_UNREACHABLE', message: 'सर्व्हरशी संपर्क होत नाही.' }
  }
}

function toLegacyCategory(singleWomanType: SWRFormData['singleWomanType']): string {
  switch (singleWomanType) {
    case 'WIDOW':
      return 'WIDOW'
    case 'DESERTED':
      return 'DESERTED'
    case 'DIVORCED':
      return 'DIVORCED'
    case 'UNMARRIED_35_PLUS':
      return 'UNMARRIED_35_PLUS'
    case 'OTHER':
      return 'OTHER'
    default:
      return ''
  }
}

function toLegacyAgeGroup(age: number): string {
  if (Number.isNaN(age) || age <= 0) return ''
  if (age <= 29) return '18-29'
  if (age <= 44) return '30-44'
  if (age <= 54) return '45-54'
  return '55-64+'
}

function sumChildAgesInBand(children: SWRFormData['children'], min: number, max: number): number {
  return children.reduce((count, child) => {
    const age = Number(child.age)
    if (!Number.isFinite(age)) return count
    return age >= min && age <= max ? count + 1 : count
  }, 0)
}

function buildSchemes(formData: SWRFormData): string[] {
  const schemes: string[] = []
  const add = (code: string) => schemes.push(`${code}|Y`)

  if (formData.isAvailingGovtScheme === 'YES') add('GOVT_SCHEME')
  if (formData.requiredSupport.includes('आर्थिक सहाय्य')) add('SUPPORT_FINANCIAL')
  if (formData.requiredSupport.includes('घरकुल')) add('SUPPORT_HOUSING')
  if (formData.requiredSupport.includes('रोजगार / स्वयंरोजगार')) add('SUPPORT_EMPLOYMENT')
  if (formData.requiredSupport.includes('कौशल्य प्रशिक्षण')) add('SUPPORT_SKILL')
  if (formData.requiredSupport.includes('शैक्षणिक सहाय्य')) add('SUPPORT_EDUCATION')
  if (formData.requiredSupport.includes('आरोग्य सुविधा')) add('SUPPORT_HEALTH')
  if (formData.requiredSupport.includes('बचत गट / स्वयं-सहायता गट')) add('SUPPORT_SHG')
  if (formData.requiredSupport.includes('इतर')) add('SUPPORT_OTHER')

  return schemes
}

function buildOtherInfo(formData: SWRFormData, options?: { disableCompaction?: boolean }): string {
  const pruneEmpty = (value: unknown): unknown => {
    if (Array.isArray(value)) {
      const pruned = value
        .map((item) => pruneEmpty(item))
        .filter((item) => item !== undefined)
      return pruned.length > 0 ? pruned : undefined
    }

    if (value && typeof value === 'object') {
      const out: Record<string, unknown> = {}
      for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
        const next = pruneEmpty(val)
        if (next !== undefined) out[key] = next
      }
      return Object.keys(out).length > 0 ? out : undefined
    }

    if (typeof value === 'string') {
      const trimmed = value.trim()
      return trimmed ? trimmed : undefined
    }

    if (typeof value === 'boolean') {
      return value ? true : undefined
    }

    if (value === null || value === undefined) {
      return undefined
    }

    return value
  }

  const payload: Record<string, unknown> = {
    profile: {
      fullAddress: formData.fullAddress || '',
      pinCode: formData.pinCode || '',
      cityAreaPrabhag: formData.cityAreaPrabhag || '',
      officePrabhag: formData.officePrabhag || '',
    },
    details: {
      rationCardNumber: formData.rationCardNumber || '',
      voterIdNumber: formData.voterIdNumber || '',
      rationCardType: formData.rationCardType || '',
      rationCardTypeOther: formData.rationCardTypeOther || '',
      email: formData.email || '',
      livelihoodSource: formData.livelihoodSource || '',
      isDivyangSingleWoman: formData.isDivyangSingleWoman || '',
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
      educationQualification: formData.educationQualification || '',
      currentOccupation: formData.currentOccupation || '',
      monthlyIncome: formData.monthlyIncome || '',
      womanMonthlyIncome: formData.womanMonthlyIncome || '',
      familyAnnualIncome: formData.familyAnnualIncome || '',
      children: formData.children || [],
      isSelfHelpGroupMember: formData.isSelfHelpGroupMember || '',
      bankName: formData.bankName || '',
      branchName: formData.branchName || '',
      accountNumber: formData.accountNumber || '',
      ifscCode: formData.ifscCode || '',
      accountHolderName: formData.accountHolderName || '',
      skills: formData.skills || [],
      skillsOther: formData.skillsOther || '',
      requiredSupport: formData.requiredSupport || [],
      requiredSupportOther: formData.requiredSupportOther || '',
      isAvailingGovtScheme: formData.isAvailingGovtScheme || '',
      govtSchemeName: formData.govtSchemeName || '',
      wantsSelfEmployment: formData.wantsSelfEmployment || '',
      expectedBusinessType: formData.expectedBusinessType || '',
      majorNeedSupport: formData.majorNeedSupport || '',
      declarationPlace: formData.declarationPlace || '',
      declarationDate: formData.declarationDate || '',
      applicantSignatureName: formData.applicantSignatureName || '',
    },
    documents: {
      singleWomanProof: !!formData.singleWomanProofFile || !!formData.docSingleWomanProof,
      aadhaarCopy: !!formData.aadhaarCopyFile || !!formData.docAadhaarCopy,
      rationCopy: !!formData.rationCopyFile || !!formData.docRationCopy,
      voterCopy: !!formData.voterCopyFile || !!formData.docVoterCopy,
      bankPassbookOrCheque: !!formData.bankPassbookFile || !!formData.docBankPassbookOrCheque,
      incomeCertificate: !!formData.incomeCertificateFile || !!formData.docIncomeCertificate,
      disabilityCertificate: !!formData.disabilityCertificateFile || !!formData.docDisabilityCertificate,
      other: !!formData.otherDocumentFile || !!formData.docOther,
      otherText: formData.docOtherText || '',
      files: {
        singleWomanProofFileName: formData.existingSingleWomanProofFileName || '',
        aadhaarCopyFileName: formData.existingAadhaarCopyFileName || '',
        rationCopyFileName: formData.existingRationCopyFileName || '',
        voterCopyFileName: formData.existingVoterCopyFileName || '',
        bankPassbookFileName: formData.existingBankPassbookFileName || '',
        incomeCertificateFileName: formData.existingIncomeCertificateFileName || '',
        disabilityCertificateFileName: formData.existingDisabilityCertificateFileName || '',
        otherDocumentFileName: formData.existingOtherDocumentFileName || '',
      },
    },
  }

  const prunedPayload = (pruneEmpty(payload) as Record<string, unknown> | undefined) || {}
  const safePayload = Object.keys(prunedPayload).length > 0 ? prunedPayload : payload
  const initialProfile = { ...(((safePayload.profile as Record<string, unknown> | undefined) || {})) }
  const initialDetails = { ...(((safePayload.details as Record<string, unknown> | undefined) || {})) }

  const toJson = () => JSON.stringify(safePayload)
  const fits = () => toJson().length <= OTHER_INFO_MAX_LEN

  const shouldCompact = typeof window !== 'undefined'
    && Boolean((window as unknown as { __SWR_ENABLE_COMPACTION__?: boolean }).__SWR_ENABLE_COMPACTION__)

  if (!shouldCompact) {
    return toJson()
  }

  if (options?.disableCompaction) {
    return toJson()
  }

  const toCompactJson = (): string => {
    const profile = ((safePayload.profile as Record<string, unknown> | undefined) || {})
    const details = ((safePayload.details as Record<string, unknown> | undefined) || {})
    const documents = ((safePayload.documents as Record<string, unknown> | undefined) || {})
    const files = ((documents.files as Record<string, unknown> | undefined) || {})
    const compactChildren = Array.isArray(details.children)
      ? (details.children as Array<Record<string, unknown>>)
        .slice(0, 4)
        .map((child) => ({
          n: String(child.childName || '').slice(0, 28),
          a: String(child.age || '').slice(0, 2),
          s: String(child.school || '').slice(0, 24),
          d: String(child.isDivyang || '').slice(0, 3),
        }))
      : []

    const compactPayload: Record<string, unknown> = {
      p: {
        a: profile.fullAddress || '',
        p: profile.pinCode || '',
        c: profile.cityAreaPrabhag || '',
        o: profile.officePrabhag || '',
      },
      d: {
        e: details.email || '',
        ed: details.education || '',
        mi: details.monthlyIncome || '',
        rt: details.rationCardType || '',
        rto: details.rationCardTypeOther || '',
        ls: details.livelihoodSource || '',
        dw: details.isDivyangSingleWoman || '',
        rs: details.residenceType || '',
        lds: details.landStatus || '',
        la: details.landAreaAcre || '',
        fm: details.familyMemberCount || '',
        bpl: details.isBpl || '',
        tc: details.totalChildren || '',
        bc: details.boysCount || '',
        gc: details.girlsCount || '',
        cb18: details.childrenBelow18Count || '',
        cedu: details.childrenInEducation || '',
        bss: details.getsBalSangopanScholarship || '',
        oc: details.currentOccupation || '',
        eq: details.educationQualification || '',
        fai: details.familyAnnualIncome || '',
        wmi: details.womanMonthlyIncome || '',
        ch: compactChildren,
        sk: Array.isArray(details.skills) ? details.skills : [],
        sko: details.skillsOther || '',
        shg: details.isSelfHelpGroupMember || '',
        rsup: Array.isArray(details.requiredSupport) ? details.requiredSupport : [],
        rso: details.requiredSupportOther || '',
        wse: details.wantsSelfEmployment || '',
        eb: details.expectedBusinessType || '',
        ags: details.isAvailingGovtScheme || '',
        gsn: details.govtSchemeName || '',
        ah: details.accountHolderName || '',
        mns: details.majorNeedSupport || '',
        dp: details.declarationPlace || '',
        dd: details.declarationDate || '',
        asn: details.applicantSignatureName || '',
        spn: details.singleWomanProofName || '',
        pn: details.proofDocumentNumber || '',
        pd: details.proofDocumentDate || '',
        rn: details.rationCardNumber || '',
        vn: details.voterIdNumber || '',
        bn: details.bankName || '',
        brn: details.branchName || '',
        an: details.accountNumber || '',
        if: details.ifscCode || '',
      },
    }

    if (hasDocumentFileNames()) {
      compactPayload.documents = {
        sf: !!documents.singleWomanProof,
        af: !!documents.aadhaarCopy,
        rf: !!documents.rationCopy,
        vf: !!documents.voterCopy,
        bf: !!documents.bankPassbookOrCheque,
        inf: !!documents.incomeCertificate,
        dif: !!documents.disabilityCertificate,
        of: !!documents.other,
        f: {
          swp: files.singleWomanProofFileName || '',
          aad: files.aadhaarCopyFileName || '',
          rat: files.rationCopyFileName || '',
          vot: files.voterCopyFileName || '',
          bnk: files.bankPassbookFileName || '',
          inc: files.incomeCertificateFileName || '',
          dis: files.disabilityCertificateFileName || '',
          oth: files.otherDocumentFileName || '',
        },
      }
    }

    const compactPruned = (pruneEmpty(compactPayload) as Record<string, unknown> | undefined) || {}
    return JSON.stringify(compactPruned)
  }

  const hasDocumentFileNames = (): boolean => {
    const docs = (safePayload.documents as Record<string, unknown> | undefined) || {}
    const files = (docs.files as Record<string, unknown> | undefined) || {}
    return Object.values(files).some((value) => String(value || '').trim().length > 0)
  }

  if (!fits()) {
    const compactEarly = toCompactJson()
    if (compactEarly.length <= OTHER_INFO_MAX_LEN) {
      return compactEarly
    }
  }

  if (hasDocumentFileNames()) {
    const compactWithDocs = toCompactJson()
    if (compactWithDocs.length <= OTHER_INFO_MAX_LEN) {
      return compactWithDocs
    }
  }

  if (!fits()) {
    const docs = (safePayload.documents as Record<string, unknown> | undefined)
    if (docs) {
      delete docs.otherText
    }
  }

  if (!fits()) {
    const details = (safePayload.details as Record<string, unknown> | undefined)
    if (!details) return JSON.stringify(safePayload)
    delete details.requiredSupportOther
    delete details.educationQualification
    delete details.isSelfHelpGroupMember
    delete details.wantsSelfEmployment
    delete details.isAvailingGovtScheme
  }

  if (!fits()) {
    const details = (safePayload.details as Record<string, unknown> | undefined)
    if (!details) return JSON.stringify(safePayload)
    delete details.skillsOther
    if (Array.isArray(details.children)) {
      details.children = (details.children as unknown[]).slice(0, 2)
    }
    if (Array.isArray(details.skills)) {
      details.skills = (details.skills as unknown[]).slice(0, 2)
    }
    if (Array.isArray(details.requiredSupport)) {
      details.requiredSupport = (details.requiredSupport as unknown[]).slice(0, 2)
    }
  }

  if (!fits()) {
    const details = (safePayload.details as Record<string, unknown> | undefined)
    if (!details) return JSON.stringify(safePayload)
    details.majorNeedSupport = String(details.majorNeedSupport || '').slice(0, 120)
    details.expectedBusinessType = String(details.expectedBusinessType || '').slice(0, 60)
    details.declarationPlace = String(details.declarationPlace || '').slice(0, 60)
    details.applicantSignatureName = String(details.applicantSignatureName || '').slice(0, 60)
  }

  if (!fits()) {
    const profile = (safePayload.profile as Record<string, unknown> | undefined)
    if (!profile) return JSON.stringify(safePayload)
    profile.fullAddress = String(profile.fullAddress || '').slice(0, 120)
  }

  if (!fits()) {
    const details = (safePayload.details as Record<string, unknown> | undefined) || {}
    safePayload.details = {
      email: details.email || '',
      rationCardType: details.rationCardType || '',
      livelihoodSource: details.livelihoodSource || '',
      isDivyangSingleWoman: details.isDivyangSingleWoman || '',
      residenceType: details.residenceType || '',
      landStatus: details.landStatus || '',
      landAreaAcre: details.landAreaAcre || '',
      familyMemberCount: details.familyMemberCount || '',
      isBpl: details.isBpl || '',
      womanMonthlyIncome: details.womanMonthlyIncome || '',
      accountHolderName: details.accountHolderName || '',
      majorNeedSupport: details.majorNeedSupport || '',
      declarationPlace: details.declarationPlace || '',
      declarationDate: details.declarationDate || '',
      applicantSignatureName: details.applicantSignatureName || '',
      rationCardNumber: details.rationCardNumber || '',
      voterIdNumber: details.voterIdNumber || '',
      bankName: details.bankName || '',
      branchName: details.branchName || '',
      accountNumber: details.accountNumber || '',
      ifscCode: details.ifscCode || '',
      familyAnnualIncome: details.familyAnnualIncome || '',
      currentOccupation: details.currentOccupation || '',
      totalChildren: details.totalChildren || '',
      boysCount: details.boysCount || '',
      girlsCount: details.girlsCount || '',
      childrenBelow18Count: details.childrenBelow18Count || '',
      childrenInEducation: details.childrenInEducation || '',
      getsBalSangopanScholarship: details.getsBalSangopanScholarship || '',
      children: Array.isArray(details.children) ? (details.children as unknown[]).slice(0, 2) : [],
      skills: Array.isArray(details.skills) ? details.skills : [],
      requiredSupport: Array.isArray(details.requiredSupport) ? details.requiredSupport : [],
      expectedBusinessType: details.expectedBusinessType || '',
      govtSchemeName: details.govtSchemeName || '',
      singleWomanProofName: details.singleWomanProofName || '',
      proofDocumentNumber: details.proofDocumentNumber || '',
      proofDocumentDate: details.proofDocumentDate || '',
    }
  }

  if (!fits()) {
    const compactJson = toCompactJson()
    if (compactJson.length <= OTHER_INFO_MAX_LEN) {
      return compactJson
    }
  }

  if (!fits()) {
    const profile = (safePayload.profile as Record<string, unknown> | undefined) || {}
    safePayload.profile = {
      pinCode: String(profile.pinCode || '').slice(0, 12),
      cityAreaPrabhag: String(profile.cityAreaPrabhag || '').slice(0, 24),
      officePrabhag: String(profile.officePrabhag || '').slice(0, 24),
    }
  }

  if (!fits()) {
    const details = (safePayload.details as Record<string, unknown> | undefined) || {}
    safePayload.details = {
      email: String(details.email || '').slice(0, 60),
      rationCardType: details.rationCardType || '',
      isDivyangSingleWoman: details.isDivyangSingleWoman || '',
      residenceType: details.residenceType || '',
      landStatus: details.landStatus || '',
      isBpl: details.isBpl || '',
      rationCardNumber: String(details.rationCardNumber || '').slice(0, 32),
      voterIdNumber: String(details.voterIdNumber || '').slice(0, 32),
      bankName: String(details.bankName || '').slice(0, 40),
      branchName: String(details.branchName || '').slice(0, 40),
      accountNumber: String(details.accountNumber || '').slice(0, 24),
      ifscCode: String(details.ifscCode || '').slice(0, 11),
      currentOccupation: String(details.currentOccupation || '').slice(0, 60),
      womanMonthlyIncome: String(details.womanMonthlyIncome || '').slice(0, 16),
      familyAnnualIncome: String(details.familyAnnualIncome || '').slice(0, 16),
      accountHolderName: String(details.accountHolderName || '').slice(0, 60),
      declarationDate: details.declarationDate || '',
      skills: Array.isArray(details.skills) ? (details.skills as unknown[]).slice(0, 3) : [],
      requiredSupport: Array.isArray(details.requiredSupport) ? (details.requiredSupport as unknown[]).slice(0, 2) : [],
      expectedBusinessType: String(details.expectedBusinessType || '').slice(0, 40),
      govtSchemeName: String(details.govtSchemeName || '').slice(0, 40),
      singleWomanProofName: String(details.singleWomanProofName || '').slice(0, 28),
      proofDocumentNumber: String(details.proofDocumentNumber || '').slice(0, 20),
      proofDocumentDate: String(details.proofDocumentDate || '').slice(0, 12),
      children: Array.isArray(details.children) ? (details.children as unknown[]).slice(0, 2) : [],
    }
  }

  if (!fits()) {
    const details = (safePayload.details as Record<string, unknown> | undefined) || {}
    safePayload.details = {
      rationCardType: details.rationCardType || '',
      isDivyangSingleWoman: details.isDivyangSingleWoman || '',
      residenceType: details.residenceType || '',
      landStatus: details.landStatus || '',
      isBpl: details.isBpl || '',
      bankName: details.bankName || '',
      branchName: details.branchName || '',
      accountNumber: details.accountNumber || '',
      ifscCode: details.ifscCode || '',
      currentOccupation: details.currentOccupation || '',
      familyAnnualIncome: details.familyAnnualIncome || '',
      expectedBusinessType: details.expectedBusinessType || '',
      govtSchemeName: details.govtSchemeName || '',
      proofDocumentNumber: details.proofDocumentNumber || '',
      proofDocumentDate: details.proofDocumentDate || '',
      singleWomanProofName: details.singleWomanProofName || '',
      requiredSupport: Array.isArray(details.requiredSupport) ? (details.requiredSupport as unknown[]) : [],
      skills: Array.isArray(details.skills) ? (details.skills as unknown[]) : [],
      children: Array.isArray(details.children) ? (details.children as unknown[]) : [],
    }
  }

  if (!fits()) {
    const docs = (safePayload.documents as Record<string, unknown> | undefined) || {}
    const files = (docs.files as Record<string, unknown> | undefined) || {}
    docs.files = {
      singleWomanProofFileName: files.singleWomanProofFileName || '',
      aadhaarCopyFileName: files.aadhaarCopyFileName || '',
    }
    safePayload.documents = docs
  }

  if (!fits()) {
    const profile = (safePayload.profile as Record<string, unknown> | undefined) || {}
    delete profile.fullAddress
    safePayload.profile = profile
  }

  if (!fits()) {
    const details = (safePayload.details as Record<string, unknown> | undefined) || {}
    const profile = (safePayload.profile as Record<string, unknown> | undefined) || {}
    const docs = (safePayload.documents as Record<string, unknown> | undefined) || {}
    const files = (docs.files as Record<string, unknown> | undefined) || {}

    const from = (current: Record<string, unknown>, initial: Record<string, unknown>, key: string) => {
      const cur = current[key]
      const base = initial[key]
      if (Array.isArray(cur) && cur.length > 0) {
        if (Array.isArray(base) && base.length > cur.length) return base
        return cur
      }
      if (typeof cur === 'string' && cur.trim()) return cur
      if (Array.isArray(base) && base.length > 0) return base
      if (typeof base === 'string' && base.trim()) return base
      return cur ?? base ?? ''
    }

    const compactCritical: Record<string, unknown> = {
      d: {
        e: String(from(details, initialDetails, 'email') || '').slice(0, 60),
        rn: String(from(details, initialDetails, 'rationCardNumber') || '').slice(0, 24),
        vn: String(from(details, initialDetails, 'voterIdNumber') || '').slice(0, 24),
        fm: String(from(details, initialDetails, 'familyMemberCount') || '').slice(0, 4),
        bn: String(from(details, initialDetails, 'bankName') || '').slice(0, 32),
        brn: String(from(details, initialDetails, 'branchName') || '').slice(0, 32),
        an: String(from(details, initialDetails, 'accountNumber') || '').slice(0, 24),
        if: String(from(details, initialDetails, 'ifscCode') || '').slice(0, 11),
        rt: String(from(details, initialDetails, 'rationCardType') || '').slice(0, 8),
        dw: String(from(details, initialDetails, 'isDivyangSingleWoman') || '').slice(0, 3),
        rs: String(from(details, initialDetails, 'residenceType') || '').slice(0, 14),
        lds: String(from(details, initialDetails, 'landStatus') || '').slice(0, 10),
        bpl: String(from(details, initialDetails, 'isBpl') || '').slice(0, 3),
        cedu: String(from(details, initialDetails, 'childrenInEducation') || '').slice(0, 3),
        bss: String(from(details, initialDetails, 'getsBalSangopanScholarship') || '').slice(0, 3),
        shg: String(from(details, initialDetails, 'isSelfHelpGroupMember') || '').slice(0, 3),
        wse: String(from(details, initialDetails, 'wantsSelfEmployment') || '').slice(0, 3),
        ags: String(from(details, initialDetails, 'isAvailingGovtScheme') || '').slice(0, 3),
        wmi: String(from(details, initialDetails, 'womanMonthlyIncome') || '').slice(0, 12),
        eb: String(from(details, initialDetails, 'expectedBusinessType') || '').slice(0, 40),
        gsn: String(from(details, initialDetails, 'govtSchemeName') || '').slice(0, 40),
        spn: String(from(details, initialDetails, 'singleWomanProofName') || '').slice(0, 24),
        pn: String(from(details, initialDetails, 'proofDocumentNumber') || '').slice(0, 20),
        pd: String(from(details, initialDetails, 'proofDocumentDate') || '').slice(0, 12),
        sk: Array.isArray(from(details, initialDetails, 'skills'))
          ? ((from(details, initialDetails, 'skills') as unknown[]).map((v) => String(v || '').slice(0, 20)).slice(0, 2))
          : [],
        ah: String(from(details, initialDetails, 'accountHolderName') || '').slice(0, 40),
        mns: String(from(details, initialDetails, 'majorNeedSupport') || '').slice(0, 90),
        rsup: Array.isArray(from(details, initialDetails, 'requiredSupport'))
          ? ((from(details, initialDetails, 'requiredSupport') as unknown[]).map((v) => String(v || '').slice(0, 24)).slice(0, 4))
          : [],
        ch: Array.isArray(from(details, initialDetails, 'children'))
          ? ((from(details, initialDetails, 'children') as Array<Record<string, unknown>>).slice(0, 4).map((child) => ({
            n: String(child.childName || '').slice(0, 16),
            a: String(child.age || '').slice(0, 2),
            s: String(child.school || '').slice(0, 12),
            d: String(child.isDivyang || '').slice(0, 3),
          })))
          : [],
        dp: String(from(details, initialDetails, 'declarationPlace') || '').slice(0, 40),
        dd: String(from(details, initialDetails, 'declarationDate') || '').slice(0, 10),
        asn: String(from(details, initialDetails, 'applicantSignatureName') || '').slice(0, 28),
      },
      documents: {
        sf: !!docs.singleWomanProof,
        af: !!docs.aadhaarCopy,
        rf: !!docs.rationCopy,
        vf: !!docs.voterCopy,
        bf: !!docs.bankPassbookOrCheque,
        inf: !!docs.incomeCertificate,
        dif: !!docs.disabilityCertificate,
        of: !!docs.other,
        f: {
          swp: String(files.singleWomanProofFileName || '').slice(0, 64),
          aad: String(files.aadhaarCopyFileName || '').slice(0, 64),
          rat: String(files.rationCopyFileName || '').slice(0, 64),
          vot: String(files.voterCopyFileName || '').slice(0, 64),
          bnk: String(files.bankPassbookFileName || '').slice(0, 64),
          inc: String(files.incomeCertificateFileName || '').slice(0, 64),
          dis: String(files.disabilityCertificateFileName || '').slice(0, 64),
          oth: String(files.otherDocumentFileName || '').slice(0, 64),
        },
      },
    }

    const asJson = (obj: Record<string, unknown>) => JSON.stringify((pruneEmpty(obj) as Record<string, unknown> | undefined) || {})

    let compactJson = asJson(compactCritical)
    if (compactJson.length <= OTHER_INFO_MAX_LEN) return compactJson

    const compactDoc = (compactCritical.documents as Record<string, unknown> | undefined) || {}
    delete compactDoc.f
    compactCritical.documents = compactDoc
    compactJson = asJson(compactCritical)
    if (compactJson.length <= OTHER_INFO_MAX_LEN) return compactJson

    const compactDetails = (compactCritical.d as Record<string, unknown> | undefined) || {}
    compactDetails.mns = String(compactDetails.mns || '').slice(0, 40)
    compactDetails.ah = String(compactDetails.ah || '').slice(0, 24)
    compactCritical.d = compactDetails
    compactJson = asJson(compactCritical)
    if (compactJson.length <= OTHER_INFO_MAX_LEN) return compactJson

    const compactProfile = {
      o: String((profile.officePrabhag || initialProfile.officePrabhag || '')).slice(0, 24),
      c: String((profile.cityAreaPrabhag || initialProfile.cityAreaPrabhag || '')).slice(0, 24),
      p: String((profile.pinCode || initialProfile.pinCode || '')).slice(0, 12),
      a: String((profile.fullAddress || initialProfile.fullAddress || '')).slice(0, 50),
    }

    const finalPayload: Record<string, unknown> = {
      p: compactProfile,
      d: {
        rn: compactDetails.rn,
        e: compactDetails.e,
        vn: compactDetails.vn,
        fm: compactDetails.fm,
        bn: compactDetails.bn,
        brn: compactDetails.brn,
        an: compactDetails.an,
        if: compactDetails.if,
        rt: compactDetails.rt,
        dw: compactDetails.dw,
        rs: compactDetails.rs,
        lds: compactDetails.lds,
        bpl: compactDetails.bpl,
        cedu: compactDetails.cedu,
        bss: compactDetails.bss,
        shg: compactDetails.shg,
        wse: compactDetails.wse,
        ags: compactDetails.ags,
        wmi: compactDetails.wmi,
        ah: compactDetails.ah,
        mns: compactDetails.mns,
        eb: compactDetails.eb,
        gsn: compactDetails.gsn,
        spn: compactDetails.spn,
        pn: compactDetails.pn,
        pd: compactDetails.pd,
        sk: compactDetails.sk,
        rsup: compactDetails.rsup,
        ch: compactDetails.ch,
        dp: compactDetails.dp,
        dd: compactDetails.dd,
        asn: compactDetails.asn,
      },
      documents: compactCritical.documents,
    }

    let finalJson = asJson(finalPayload)
    if (finalJson.length <= OTHER_INFO_MAX_LEN) return finalJson

    const finalDetails = (finalPayload.d as Record<string, unknown> | undefined) || {}
    const finalDocuments = (finalPayload.documents as Record<string, unknown> | undefined) || {}

    const trimmedChildren = Array.isArray(finalDetails.ch)
      ? (finalDetails.ch as Array<Record<string, unknown>>).slice(0, 4).map((child) => ({
        n: String(child.n || '').slice(0, 10),
        a: String(child.a || '').slice(0, 2),
        s: String(child.s || '').slice(0, 8),
        d: String(child.d || '').slice(0, 3),
      }))
      : []
    finalDetails.ch = trimmedChildren
    finalPayload.d = finalDetails
    finalJson = asJson(finalPayload)
    if (finalJson.length <= OTHER_INFO_MAX_LEN) return finalJson

    const finalDocFiles = (finalDocuments.f as Record<string, unknown> | undefined) || {}
    for (const key of Object.keys(finalDocFiles)) {
      finalDocFiles[key] = String(finalDocFiles[key] || '').slice(0, 24)
    }
    finalDocuments.f = finalDocFiles
    finalPayload.documents = finalDocuments
    finalJson = asJson(finalPayload)
    if (finalJson.length <= OTHER_INFO_MAX_LEN) return finalJson

    const optionalDropOrder = [
      'rsup',
      'eb',
      'gsn',
      'spn',
      'pn',
      'pd',
      'dp',
      'dd',
      'asn',
      'mns',
      'fm',
      'vn',
      'e',
      'rn',
      'bn',
      'brn',
      'sk',
      'ch',
      'an',
      'if',
    ]

    for (const key of optionalDropOrder) {
      if (!(key in finalDetails)) continue
      delete finalDetails[key]
      finalPayload.d = finalDetails
      finalJson = asJson(finalPayload)
      if (finalJson.length <= OTHER_INFO_MAX_LEN) return finalJson
    }

    delete finalDocuments.f
    finalPayload.documents = finalDocuments
    finalJson = asJson(finalPayload)
    if (finalJson.length <= OTHER_INFO_MAX_LEN) return finalJson

    const minimalDetails: Record<string, unknown> = {
      rt: compactDetails.rt,
      dw: compactDetails.dw,
      rs: compactDetails.rs,
      lds: compactDetails.lds,
      bpl: compactDetails.bpl,
      wmi: compactDetails.wmi,
      ah: compactDetails.ah,
      an: compactDetails.an,
      if: compactDetails.if,
      sk: Array.isArray(compactDetails.sk) ? (compactDetails.sk as unknown[]).slice(0, 2) : [],
      bn: compactDetails.bn,
      brn: compactDetails.brn,
      ch: Array.isArray(compactDetails.ch) ? (compactDetails.ch as Array<Record<string, unknown>>).slice(0, 2).map((child) => ({
        n: String(child.n || '').slice(0, 8),
        a: String(child.a || '').slice(0, 2),
        s: String(child.s || '').slice(0, 6),
        d: String(child.d || '').slice(0, 3),
      })) : [],
    }

    const minimalPayload = {
      p: compactProfile,
      d: minimalDetails,
      documents: finalDocuments,
    }

    let minimalJson = asJson(minimalPayload)
    if (minimalJson.length <= OTHER_INFO_MAX_LEN) return minimalJson

    delete minimalDetails.ch
    minimalPayload.d = minimalDetails
    minimalJson = asJson(minimalPayload)
    if (minimalJson.length <= OTHER_INFO_MAX_LEN) return minimalJson

    delete minimalDetails.sk
    minimalPayload.d = minimalDetails
    minimalJson = asJson(minimalPayload)
    if (minimalJson.length <= OTHER_INFO_MAX_LEN) return minimalJson

    delete minimalDetails.brn
    minimalPayload.d = minimalDetails
    minimalJson = asJson(minimalPayload)
    if (minimalJson.length <= OTHER_INFO_MAX_LEN) return minimalJson

    delete minimalDetails.if
    minimalPayload.d = minimalDetails
    minimalJson = asJson(minimalPayload)
    if (minimalJson.length <= OTHER_INFO_MAX_LEN) return minimalJson

    delete minimalDetails.an
    minimalPayload.d = minimalDetails
    minimalJson = asJson(minimalPayload)
    if (minimalJson.length <= OTHER_INFO_MAX_LEN) return minimalJson

    delete minimalDetails.bn
    minimalPayload.d = minimalDetails
    minimalJson = asJson(minimalPayload)
    if (minimalJson.length <= OTHER_INFO_MAX_LEN) return minimalJson

    return asJson({
      p: compactProfile,
      d: {
        rt: compactDetails.rt,
        dw: compactDetails.dw,
        rs: compactDetails.rs,
        lds: compactDetails.lds,
        bpl: compactDetails.bpl,
        wmi: compactDetails.wmi,
        ah: compactDetails.ah,
      },
      documents: finalDocuments,
    })
  }

  return toJson()
}

export async function submitSWRRegistration(formData: SWRFormData, isPublic = false): Promise<ApiResponse> {
  const endpoint = isPublic ? `${PUBLIC_BASE}` : `${BASE}/register`

  if (hasAnyNewUpload(formData)) {
    return safeFetch(endpoint, {
      method: 'POST',
      body: buildMultipartSubmission(formData),
    })
  }

  return safeFetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildSubmissionBody(formData)),
  })
}

function buildSubmissionBody(formData: SWRFormData) {
  const age = Number(formData.age)
  const childrenBelow6 = sumChildAgesInBand(formData.children, 0, 5)
  const children6To14 = sumChildAgesInBand(formData.children, 6, 14)

  return {
    applicationMode: 'ONLINE',
    fullName:        formData.fullName,
    dob:             formData.dob,
    mobileNumber:    formData.mobileNumber,
    aadhaarNumber:   formData.aadhaarNumber,
    district:        'Sangli',
    village:         formData.cityAreaPrabhag,
    ward:            formData.officePrabhag,
    womenCategory:   toLegacyCategory(formData.singleWomanType),
    ageGroup:        toLegacyAgeGroup(age),
    occupation:      formData.currentOccupation || formData.livelihoodSource,
    annualIncome:    formData.familyAnnualIncome || formData.womanMonthlyIncome,
    childrenBelow6:  String(childrenBelow6),
    children6To14:   String(children6To14),
    officePrabhag:   formData.officePrabhag,
    fullAddress:     formData.fullAddress,
    cityAreaPrabhag: formData.cityAreaPrabhag,
    pinCode:         formData.pinCode,
    singleWomanProofName: formData.singleWomanProofName,
    proofDocumentNumber:  formData.proofDocumentNumber,
    proofDocumentDate:    formData.proofDocumentDate,
    majorNeedSupport:     formData.majorNeedSupport,
    declarationPlace:     formData.declarationPlace,
    declarationDate:      formData.declarationDate,
    applicantSignatureName: formData.applicantSignatureName,
    requiredSupportSummary: (formData.requiredSupport || []).join('|'),
    bankName: formData.bankName,
    branchName: formData.branchName,
    accountNumber: formData.accountNumber,
    ifscCode: formData.ifscCode,
    accountHolderName: formData.accountHolderName,
    familyMemberCount: formData.familyMemberCount,
    rationCardNumber: formData.rationCardNumber,
    voterIdNumber: formData.voterIdNumber,
    rationCardType: formData.rationCardType,
    rationCardTypeOther: formData.rationCardTypeOther,
    email: formData.email,
    livelihoodSource: formData.livelihoodSource,
    isDivyangSingleWoman: formData.isDivyangSingleWoman,
    residenceType: formData.residenceType,
    landStatus: formData.landStatus,
    landAreaAcre: formData.landAreaAcre,
    isBpl: formData.isBpl,
    totalChildren: formData.totalChildren,
    boysCount: formData.boysCount,
    girlsCount: formData.girlsCount,
    childrenBelow18Count: formData.childrenBelow18Count,
    childrenInEducation: formData.childrenInEducation,
    getsBalSangopanScholarship: formData.getsBalSangopanScholarship,
    educationQualification: formData.educationQualification,
    currentOccupation: formData.currentOccupation,
    monthlyIncome: formData.monthlyIncome,
    womanMonthlyIncome: formData.womanMonthlyIncome,
    familyAnnualIncome: formData.familyAnnualIncome,
    isSelfHelpGroupMember: formData.isSelfHelpGroupMember,
    requiredSupportOther: formData.requiredSupportOther,
    isAvailingGovtScheme: formData.isAvailingGovtScheme,
    govtSchemeName: formData.govtSchemeName,
    wantsSelfEmployment: formData.wantsSelfEmployment,
    expectedBusinessType: formData.expectedBusinessType,
    skillsJson: JSON.stringify(formData.skills || []),
    requiredSupportJson: JSON.stringify(formData.requiredSupport || []),
    otherInfo:       buildOtherInfo(formData),
    schemes:         buildSchemes(formData),
  }
}

function buildMultipartSubmission(formData: SWRFormData): FormData {
  const multipart = new FormData()
  multipart.append('payload', JSON.stringify(buildSubmissionBody(formData)))

  const fileFields: Array<keyof SWRFormData> = [
    'singleWomanProofFile',
    'aadhaarCopyFile',
    'rationCopyFile',
    'voterCopyFile',
    'bankPassbookFile',
    'incomeCertificateFile',
    'disabilityCertificateFile',
    'otherDocumentFile',
  ]

  for (const field of fileFields) {
    const file = formData[field]
    if (file instanceof File) {
      multipart.append(String(field), file, file.name)
    }
  }

  return multipart
}

function hasAnyNewUpload(formData: SWRFormData): boolean {
  const fileFields: Array<keyof SWRFormData> = [
    'singleWomanProofFile',
    'aadhaarCopyFile',
    'rationCopyFile',
    'voterCopyFile',
    'bankPassbookFile',
    'incomeCertificateFile',
    'disabilityCertificateFile',
    'otherDocumentFile',
  ]

  return fileFields.some((field) => formData[field] instanceof File)
}

export function getSWROtherInfoSizeCheck(formData: SWRFormData): SWROtherInfoSizeCheck {
  const serialized = buildOtherInfo(formData, { disableCompaction: true })
  const size = serialized.length
  const overBy = Math.max(0, size - OTHER_INFO_MAX_LEN)
  const withinLimit = overBy === 0

  if (withinLimit) {
    return {
      withinLimit,
      size,
      limit: OTHER_INFO_MAX_LEN,
      overBy,
      suggestions: [],
    }
  }

  const measured: Array<{ label: string; len: number; advice: string }> = [
    { label: 'संपूर्ण पत्ता', len: String(formData.fullAddress || '').trim().length, advice: 'थोडक्यात लिहा' },
    { label: 'प्रमुख गरज / सहाय्य', len: String(formData.majorNeedSupport || '').trim().length, advice: 'लहान करा' },
    { label: 'सध्याची योजना नाव', len: String(formData.govtSchemeName || '').trim().length, advice: 'संक्षिप्त करा' },
    { label: 'अपेक्षित व्यवसाय प्रकार', len: String(formData.expectedBusinessType || '').trim().length, advice: 'संक्षिप्त करा' },
    { label: 'खातेदाराचे नाव', len: String(formData.accountHolderName || '').trim().length, advice: 'लहान करा' },
    { label: 'बँकेचे नाव', len: String(formData.bankName || '').trim().length, advice: 'लहान करा' },
    { label: 'शाखेचे नाव', len: String(formData.branchName || '').trim().length, advice: 'लहान करा' },
    { label: 'घोषणा ठिकाण', len: String(formData.declarationPlace || '').trim().length, advice: 'संक्षिप्त करा' },
    { label: 'स्वाक्षरीतील नाव', len: String(formData.applicantSignatureName || '').trim().length, advice: 'लहान करा' },
    { label: 'कौशल्य-इतर मजकूर', len: String(formData.skillsOther || '').trim().length, advice: 'लहान करा' },
    { label: 'सहाय्य-इतर मजकूर', len: String(formData.requiredSupportOther || '').trim().length, advice: 'लहान करा' },
    {
      label: 'मुलांची माहिती (नाव/शाळा)',
      len: (formData.children || []).reduce((sum, child) => {
        const nameLen = String(child.childName || '').trim().length
        const schoolLen = String(child.school || '').trim().length
        return sum + nameLen + schoolLen
      }, 0),
      advice: 'नाव/शाळा लहान करा',
    },
    {
      label: 'डॉक्युमेंट file names',
      len:
        String(formData.existingSingleWomanProofFileName || '').trim().length +
        String(formData.existingAadhaarCopyFileName || '').trim().length +
        String(formData.existingRationCopyFileName || '').trim().length +
        String(formData.existingVoterCopyFileName || '').trim().length +
        String(formData.existingBankPassbookFileName || '').trim().length +
        String(formData.existingIncomeCertificateFileName || '').trim().length +
        String(formData.existingDisabilityCertificateFileName || '').trim().length +
        String(formData.existingOtherDocumentFileName || '').trim().length,
      advice: 'लांब file names टाळा',
    },
  ]

  const suggestions = measured
    .filter((item) => item.len > 0)
    .sort((a, b) => b.len - a.len)
    .slice(0, 6)
    .map((item) => `${item.label}: ${item.advice} (${item.len} chars)`)

  return {
    withinLimit,
    size,
    limit: OTHER_INFO_MAX_LEN,
    overBy,
    suggestions,
  }
}

export async function getSWRRegistration(identifier: string): Promise<ApiResponse> {
  const normalized = normalizeRecordIdentifier(identifier)
  if (!normalized) {
    return { success: false, errorCode: 'INVALID_INPUT', message: 'नोंदणी ओळख क्रमांक उपलब्ध नाही.' }
  }

  const direct = await safeFetch(`${BASE}/register/${encodeURIComponent(normalized)}`)
  if (direct.success) return direct

  // Backward-compatible fallback: if caller passed registration number, resolve reg_id from list/search.
  const maybeRegNo = normalized.includes('/') || /[a-z]/i.test(normalized)
  if (!maybeRegNo) return direct

  const search = await safeFetch(`${BASE}/register?q=${encodeURIComponent(normalized)}`)
  if (!search.success) return direct

  const rows = extractRowsFromListPayload(search.data)
  const wanted = normalized.toUpperCase()
  const matched = rows.find((row) => {
    const regNo = String(row.reg_number ?? row.REG_NUMBER ?? row.REGISTRATION_NUMBER ?? '').trim().toUpperCase()
    return regNo === wanted
  })

  if (!matched) return direct

  const resolvedId = normalizeRecordIdentifier(String(matched.reg_id ?? matched.REG_ID ?? matched.id ?? matched.ID ?? ''))
  if (!resolvedId) return direct

  return safeFetch(`${BASE}/register/${encodeURIComponent(resolvedId)}`)
}

export async function searchSWRRegistrations(params: {
  q?: string
  status?: string
  applicationMode?: string
} = {}): Promise<ApiResponse> {
  const search = new URLSearchParams()
  if (params.q && params.q.trim()) search.set('q', params.q.trim())
  if (params.status && params.status !== 'ALL') search.set('status', params.status)
  if (params.applicationMode && params.applicationMode !== 'ALL') search.set('applicationMode', params.applicationMode)
  const query = search.toString()
  return safeFetch(`${BASE}/register${query ? `?${query}` : ''}`)
}

export async function updateSWRRegistration(identifier: string, formData: SWRFormData): Promise<ApiResponse> {
  if (!hasAnyNewUpload(formData)) {
    return safeFetch(`${BASE}/register/${encodeURIComponent(identifier)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildSubmissionBody(formData)),
    })
  }

  return safeFetch(`${BASE}/register/${encodeURIComponent(identifier)}`, {
    method: 'PUT',
    body: buildMultipartSubmission(formData),
  })
}

export async function updateSWRRegistrationStatus(
  identifier: string,
  status: string,
  remarks = ''
): Promise<ApiResponse> {
  return safeFetch(`${BASE}/register/${encodeURIComponent(identifier)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, remarks }),
  })
}

export async function deleteSWRRegistration(
  identifier: string,
  remarks = ''
): Promise<ApiResponse> {
  return safeFetch(`${BASE}/register/${encodeURIComponent(identifier)}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ remarks }),
  })
}

export async function getSWRApplicationStatus(regNumber: string): Promise<ApiResponse> {
  return safeFetch(`${BASE}/register/${encodeURIComponent(regNumber)}`)
}
