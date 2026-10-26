'use client'

import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { DEPARTMENTS } from '@smkc/types'
import DeptSidebar from '@/app/components/DeptSidebar'
import ErpPopup from '@/app/components/ErpPopup'
import {
  getSWRRegistration,
  updateSWRRegistration,
} from '../../../single-women-registration/services/api'
import { SWRFormData, initialFormData } from '../../../single-women-registration/types/formTypes'

type PopupTone = 'success' | 'error' | 'info' | 'warning' | 'confirm'

type RegistrationRow = Record<string, unknown>

type DocumentSnapshot = {
  documents: Record<string, boolean>
  files: Record<string, string>
  otherText: string
}

const DOCUMENT_CHECKLIST_ITEMS: Array<{
  key: string
  label: string
  fileKey: string
  documentCode: string
  flagField: keyof SWRFormData
  uploadField: keyof SWRFormData
  existingFileField: keyof SWRFormData
}> = [
  { key: 'singleWomanProof', label: 'एकल महिला असल्याचा वैध पुरावा', fileKey: 'singleWomanProofFileName', documentCode: 'SWR_SINGLE_WOMAN_PROOF', flagField: 'docSingleWomanProof', uploadField: 'singleWomanProofFile', existingFileField: 'existingSingleWomanProofFileName' },
  { key: 'aadhaarCopy', label: 'आधार कार्डची प्रत', fileKey: 'aadhaarCopyFileName', documentCode: 'SWR_AADHAAR_COPY', flagField: 'docAadhaarCopy', uploadField: 'aadhaarCopyFile', existingFileField: 'existingAadhaarCopyFileName' },
  { key: 'rationCopy', label: 'रेशन कार्डची प्रत', fileKey: 'rationCopyFileName', documentCode: 'SWR_RATION_COPY', flagField: 'docRationCopy', uploadField: 'rationCopyFile', existingFileField: 'existingRationCopyFileName' },
  { key: 'voterCopy', label: 'मतदार ओळखपत्राची प्रत', fileKey: 'voterCopyFileName', documentCode: 'SWR_VOTER_COPY', flagField: 'docVoterCopy', uploadField: 'voterCopyFile', existingFileField: 'existingVoterCopyFileName' },
  { key: 'bankPassbookOrCheque', label: 'बँक पासबुक / रद्द केलेला धनादेश', fileKey: 'bankPassbookFileName', documentCode: 'SWR_BANK_PASSBOOK', flagField: 'docBankPassbookOrCheque', uploadField: 'bankPassbookFile', existingFileField: 'existingBankPassbookFileName' },
  { key: 'incomeCertificate', label: 'उत्पन्नाचा दाखला (लागू असल्यास)', fileKey: 'incomeCertificateFileName', documentCode: 'SWR_INCOME_CERTIFICATE', flagField: 'docIncomeCertificate', uploadField: 'incomeCertificateFile', existingFileField: 'existingIncomeCertificateFileName' },
  { key: 'disabilityCertificate', label: 'दिव्यांगत्व प्रमाणपत्र (लागू असल्यास)', fileKey: 'disabilityCertificateFileName', documentCode: 'SWR_DISABILITY_CERTIFICATE', flagField: 'docDisabilityCertificate', uploadField: 'disabilityCertificateFile', existingFileField: 'existingDisabilityCertificateFileName' },
  { key: 'other', label: 'इतर संबंधित कागदपत्र', fileKey: 'otherDocumentFileName', documentCode: 'SWR_OTHER_DOCUMENT', flagField: 'docOther', uploadField: 'otherDocumentFile', existingFileField: 'existingOtherDocumentFileName' },
]

const FIELD_CHAR_LIMITS: Partial<Record<keyof SWRFormData, number>> = {
  fullName: 80,
  rationCardNumber: 24,
  voterIdNumber: 24,
  rationCardTypeOther: 40,
  email: 80,
  livelihoodSource: 40,
  fullAddress: 250,
  cityAreaPrabhag: 80,
  landAreaAcre: 10,
  familyMemberCount: 3,
  totalChildren: 3,
  childrenBelow18Count: 3,
  currentOccupation: 40,
  womanMonthlyIncome: 12,
  familyAnnualIncome: 12,
  expectedBusinessType: 40,
  govtSchemeName: 40,
  bankName: 40,
  branchName: 40,
  accountHolderName: 40,
  majorNeedSupport: 120,
  declarationPlace: 40,
  applicantSignatureName: 60,
}

function trimToLimit(value: string, max?: number): string {
  if (!max || max <= 0) return value
  return value.length <= max ? value : value.slice(0, max)
}

function docDownloadUrl(registrationNo: string, documentCode: string, fileName?: string): string {
  const params = new URLSearchParams()
  params.set('registrationNumber', registrationNo)
  params.set('documentCode', documentCode)
  if (fileName && fileName.trim()) {
    params.set('fileName', fileName.trim())
  }
  return `/api/women-child-welfare/single-women/documents/download?${params.toString()}`
}

function emptyDocumentSnapshot(): DocumentSnapshot {
  return {
    documents: {},
    files: {},
    otherText: '',
  }
}

function normalizeRow(item: unknown): RegistrationRow {
  const row = item as Record<string, unknown>
  const normalized: RegistrationRow = {}
  for (const k of Object.keys(row)) normalized[k.toUpperCase()] = row[k]
  return normalized
}

function getByKeys(row: RegistrationRow, keys: string[]): string {
  for (const key of keys) {
    const value = row[key]
    if (value !== null && value !== undefined && String(value).trim().length > 0) {
      return String(value)
    }
  }
  return ''
}

function parseOtherInfo(raw: unknown): Record<string, unknown> {
  const expandCompact = (obj: Record<string, unknown>): Record<string, unknown> => {
    const pickDefined = (input: Record<string, unknown>): Record<string, unknown> => {
      const out: Record<string, unknown> = {}
      for (const key of Object.keys(input)) {
        const value = input[key]
        if (value !== undefined) out[key] = value
      }
      return out
    }

    const compactProfile = (obj.p as Record<string, unknown> | undefined) || {}
    const compactDetails = (obj.d as Record<string, unknown> | undefined) || {}
    const compactDocuments = (obj.documents as Record<string, unknown> | undefined) || {}
    const compactFiles = (compactDocuments.f as Record<string, unknown> | undefined) || {}

    const hasCompactProfile = Object.keys(compactProfile).length > 0
    const hasCompactDetails = Object.keys(compactDetails).length > 0
    const hasCompactDocuments = [
      'sf',
      'af',
      'rf',
      'vf',
      'bf',
      'inf',
      'dif',
      'of',
      'ot',
      'f',
    ].some((k) => Object.prototype.hasOwnProperty.call(compactDocuments, k))

    if (!hasCompactProfile && !hasCompactDetails && !hasCompactDocuments) {
      return obj
    }

    const expandedProfile = pickDefined({
      fullAddress: compactProfile.a,
      pinCode: compactProfile.p,
      cityAreaPrabhag: compactProfile.c,
      officePrabhag: compactProfile.o,
    })

    const expandedDetails = pickDefined({
      email: compactDetails.e,
      education: compactDetails.ed,
      monthlyIncome: compactDetails.mi,
      rationCardType: compactDetails.rt,
      rationCardTypeOther: compactDetails.rto,
      livelihoodSource: compactDetails.ls,
      isDivyangSingleWoman: compactDetails.dw,
      residenceType: compactDetails.rs,
      landStatus: compactDetails.lds,
      landAreaAcre: compactDetails.la,
      familyMemberCount: compactDetails.fm,
      isBpl: compactDetails.bpl,
      totalChildren: compactDetails.tc,
      boysCount: compactDetails.bc,
      girlsCount: compactDetails.gc,
      childrenBelow18Count: compactDetails.cb18,
      childrenInEducation: compactDetails.cedu,
      getsBalSangopanScholarship: compactDetails.bss,
      children: Array.isArray(compactDetails.ch)
        ? (compactDetails.ch as Array<Record<string, unknown>>).map((child) => ({
          childName: child.n,
          age: child.a,
          school: child.s,
          isDivyang: child.d,
        }))
        : undefined,
      currentOccupation: compactDetails.oc,
      educationQualification: compactDetails.eq,
      womanMonthlyIncome: compactDetails.wmi,
      familyAnnualIncome: compactDetails.fai,
      skills: compactDetails.sk,
      skillsOther: compactDetails.sko,
      isSelfHelpGroupMember: compactDetails.shg,
      requiredSupport: compactDetails.rsup,
      requiredSupportOther: compactDetails.rso,
      wantsSelfEmployment: compactDetails.wse,
      expectedBusinessType: compactDetails.eb,
      isAvailingGovtScheme: compactDetails.ags,
      govtSchemeName: compactDetails.gsn,
      accountHolderName: compactDetails.ah,
      majorNeedSupport: compactDetails.mns,
      declarationPlace: compactDetails.dp,
      declarationDate: compactDetails.dd,
      applicantSignatureName: compactDetails.asn,
      singleWomanProofName: compactDetails.spn,
      proofDocumentNumber: compactDetails.pn,
      proofDocumentDate: compactDetails.pd,
      rationCardNumber: compactDetails.rn,
      voterIdNumber: compactDetails.vn,
      bankName: compactDetails.bn,
      branchName: compactDetails.brn,
      accountNumber: compactDetails.an,
      ifscCode: compactDetails.if,
    })

    const expandedDocuments = pickDefined({
      singleWomanProof: compactDocuments.sf,
      aadhaarCopy: compactDocuments.af,
      rationCopy: compactDocuments.rf,
      voterCopy: compactDocuments.vf,
      bankPassbookOrCheque: compactDocuments.bf,
      incomeCertificate: compactDocuments.inf,
      disabilityCertificate: compactDocuments.dif,
      other: compactDocuments.of,
      otherText: compactDocuments.ot,
    })

    const expandedDocumentFiles = pickDefined({
      singleWomanProofFileName: compactFiles.swp,
      aadhaarCopyFileName: compactFiles.aad,
      rationCopyFileName: compactFiles.rat,
      voterCopyFileName: compactFiles.vot,
      bankPassbookFileName: compactFiles.bnk,
      incomeCertificateFileName: compactFiles.inc,
      disabilityCertificateFileName: compactFiles.dis,
      otherDocumentFileName: compactFiles.oth,
    })

    const originalProfile = (obj.profile as Record<string, unknown> | undefined) || {}
    const originalDetails = (obj.details as Record<string, unknown> | undefined) || {}
    const originalDocuments = (obj.documents as Record<string, unknown> | undefined) || {}
    const originalDocumentFiles = (originalDocuments.files as Record<string, unknown> | undefined) || {}

    return {
      ...obj,
      profile: {
        ...expandedProfile,
        ...originalProfile,
      },
      details: {
        ...expandedDetails,
        ...originalDetails,
      },
      documents: {
        ...expandedDocuments,
        ...originalDocuments,
        files: {
          ...expandedDocumentFiles,
          ...originalDocumentFiles,
        },
      },
    }
  }

  if (!raw) return {}
  if (typeof raw === 'object') return expandCompact(raw as Record<string, unknown>)
  const text = String(raw)
  try {
    return expandCompact(JSON.parse(text) as Record<string, unknown>)
  } catch {
    const result: Record<string, unknown> = {}
    const profile: Record<string, unknown> = {}
    const docs: Record<string, unknown> = {}
    const files: Record<string, unknown> = {}

    const matchField = (field: string): string => {
      const regex = new RegExp(`"${field}"\\s*:\\s*"([^\"]*)"`, 'i')
      const match = text.match(regex)
      return match?.[1] || ''
    }

    const matchBoolean = (field: string): boolean | undefined => {
      const regex = new RegExp(`"${field}"\\s*:\\s*(true|false)`, 'i')
      const match = text.match(regex)
      if (!match) return undefined
      return match[1].toLowerCase() === 'true'
    }

    const fullAddress = matchField('fullAddress') || matchField('full_address')
    const pinCode = matchField('pinCode') || matchField('pin_code')
    const cityAreaPrabhag = matchField('cityAreaPrabhag') || matchField('city_area_prabhag')
    const officePrabhag = matchField('officePrabhag') || matchField('office_prabhag')

    if (fullAddress) profile.fullAddress = fullAddress
    if (pinCode) profile.pinCode = pinCode
    if (cityAreaPrabhag) profile.cityAreaPrabhag = cityAreaPrabhag
    if (officePrabhag) profile.officePrabhag = officePrabhag

    const documentFlags = [
      'singleWomanProof',
      'aadhaarCopy',
      'rationCopy',
      'voterCopy',
      'bankPassbookOrCheque',
      'incomeCertificate',
      'disabilityCertificate',
      'other',
    ]
    const documentFiles = [
      'singleWomanProofFileName',
      'aadhaarCopyFileName',
      'rationCopyFileName',
      'voterCopyFileName',
      'bankPassbookFileName',
      'incomeCertificateFileName',
      'disabilityCertificateFileName',
      'otherDocumentFileName',
      'otherText',
    ]

    for (const key of documentFlags) {
      const value = matchBoolean(key)
      if (value !== undefined) docs[key] = value
    }

    for (const key of documentFiles) {
      const value = matchField(key)
      if (value) {
        if (key === 'otherText') {
          docs.otherText = value
        } else {
          files[key] = value
        }
      }
    }

    if (Object.keys(profile).length > 0) result.profile = profile
    if (Object.keys(docs).length > 0 || Object.keys(files).length > 0) {
      if (Object.keys(docs).length > 0) result.documents = docs
      if (Object.keys(files).length > 0) {
        const currentDocs = result.documents as Record<string, unknown> | undefined
        if (currentDocs) currentDocs.files = files
        else result.documents = { files }
      }
    }

    return Object.keys(result).length > 0 ? result : {}
  }
}

function extractFieldsFromRawOtherInfo(raw: unknown): Record<string, unknown> {
  if (!raw) return {}
  const text = typeof raw === 'string' ? raw : JSON.stringify(raw)
  if (!text) return {}

  const result: Record<string, unknown> = {}
  const scalarKeys = [
    'formDate',
    'officePrabhag',
    'fullAddress',
    'pinCode',
    'cityAreaPrabhag',
    'rationCardNumber',
    'voterIdNumber',
    'rationCardType',
    'rationCardTypeOther',
    'email',
    'residenceType',
    'landStatus',
    'landAreaAcre',
    'familyMemberCount',
    'isBpl',
    'totalChildren',
    'boysCount',
    'girlsCount',
    'childrenBelow18Count',
    'childrenInEducation',
    'getsBalSangopanScholarship',
    'education',
    'educationQualification',
    'currentOccupation',
    'monthlyIncome',
    'womanMonthlyIncome',
    'familyAnnualIncome',
    'isSelfHelpGroupMember',
    'skillsOther',
    'wantsSelfEmployment',
    'expectedBusinessType',
    'isAvailingGovtScheme',
    'govtSchemeName',
    'requiredSupportOther',
    'bankName',
    'branchName',
    'accountNumber',
    'ifscCode',
    'accountHolderName',
    'majorNeedSupport',
    'declarationPlace',
    'declarationDate',
    'applicantSignatureName',
    'singleWomanTypeOther',
    'singleWomanProofName',
    'proofDocumentNumber',
    'proofDocumentDate',
    'otherText',
  ]

  for (const key of scalarKeys) {
    const match = text.match(new RegExp(`"${key}"\\s*:\\s*"([^\"]*)"`, 'i'))
    if (match && match[1]) result[key] = match[1]
  }

  const parseStringArray = (key: string): string[] => {
    const match = text.match(new RegExp(`"${key}"\\s*:\\s*\\[([^\\]]*)\\]`, 'i'))
    if (!match || !match[1]) return []
    return match[1]
      .split(',')
      .map((item) => item.replace(/^\s*"|"\s*$/g, '').trim())
      .filter(Boolean)
  }

  const skills = parseStringArray('skills')
  if (skills.length > 0) result.skills = skills

  const requiredSupport = parseStringArray('requiredSupport')
  if (requiredSupport.length > 0) result.requiredSupport = requiredSupport

  return result
}

function toYesNo(v: unknown): SWRFormData['isBpl'] {
  const s = String(v || '').toUpperCase().trim()
  if (s === 'YES' || s === 'Y' || s === 'TRUE' || s === 'HOY' || s === 'होय'.toUpperCase()) return 'YES'
  if (s === 'NO' || s === 'N' || s === 'FALSE' || s === 'NAHI' || s === 'नाही'.toUpperCase()) return 'NO'
  return ''
}

function fromLegacyCategory(v: unknown): SWRFormData['singleWomanType'] {
  const raw = String(v || '').trim()
  const s = raw.toUpperCase()
  if (s === 'WIDOW') return 'WIDOW'
  if (s === 'DESERTED') return 'DESERTED'
  if (s === 'DIVORCED') return 'DIVORCED'
  if (s === 'UNMARRIED_35_PLUS') return 'UNMARRIED_35_PLUS'
  if (s === 'OTHER') return 'OTHER'
  if (raw.includes('विधवा')) return 'WIDOW'
  if (raw.includes('परित्यक्ता')) return 'DESERTED'
  if (raw.includes('घटस्फोट')) return 'DIVORCED'
  if (raw.includes('अविवाहित')) return 'UNMARRIED_35_PLUS'
  return ''
}

function normalizeRationCardType(v: unknown): SWRFormData['rationCardType'] {
  const raw = String(v || '').trim()
  const s = raw.toUpperCase()
  if (s === 'SHUBHRA' || raw.includes('शुभ्र')) return 'SHUBHRA'
  if (s === 'PIVALE' || raw.includes('पिवळ')) return 'PIVALE'
  if (s === 'KESARI' || raw.includes('केशर')) return 'KESARI'
  if (s === 'OTHER' || raw.includes('इतर')) return 'OTHER'
  return ''
}

function normalizeResidenceType(v: unknown): SWRFormData['residenceType'] {
  const raw = String(v || '').trim()
  const s = raw.toUpperCase()
  if (s === 'OWN' || raw.includes('स्वतःचे घर')) return 'OWN'
  if (s === 'RENTED' || raw.includes('भाड')) return 'RENTED'
  if (s === 'RELATIVE_OTHER' || raw.includes('नातेवाईक') || raw.includes('इतर')) return 'RELATIVE_OTHER'
  if (s === 'PLOT' || raw.includes('प्लॉट')) return 'PLOT'
  return ''
}

function normalizeLandStatus(v: unknown): SWRFormData['landStatus'] {
  const raw = String(v || '').trim()
  const s = raw.toUpperCase()
  if (s === 'HAS_FARM' || raw.includes('शेती')) return 'HAS_FARM'
  if (s === 'LANDLESS' || raw.includes('भूमीहीन')) return 'LANDLESS'
  return ''
}

function parseStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return []
  return v.map((x) => String(x || '').trim()).filter(Boolean)
}

function parseChildrenArray(v: unknown): Array<Record<string, unknown>> {
  if (Array.isArray(v)) return v as Array<Record<string, unknown>>
  if (typeof v === 'string' && v.trim()) {
    try {
      const parsed = JSON.parse(v)
      if (Array.isArray(parsed)) return parsed as Array<Record<string, unknown>>
    } catch {
      return []
    }
  }
  return []
}

function asStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return []
  return v.map((x) => String(x || ''))
}

function toNumberString(v: unknown): string {
  if (v === null || v === undefined || String(v).trim() === '') return ''
  const n = Number(v)
  if (!Number.isFinite(n)) return ''
  return String(Math.max(0, Math.trunc(n)))
}

function readLooseString(obj: Record<string, unknown>, keys: string[]): string {
  if (!obj) return ''
  for (const key of keys) {
    const direct = obj[key]
    if (direct !== null && direct !== undefined && String(direct).trim().length > 0) {
      return String(direct)
    }
  }

  const normalizedMap = new Map<string, unknown>()
  for (const k of Object.keys(obj)) {
    normalizedMap.set(k.replace(/[^a-z0-9]/gi, '').toLowerCase(), obj[k])
  }

  for (const key of keys) {
    const normalizedKey = key.replace(/[^a-z0-9]/gi, '').toLowerCase()
    const value = normalizedMap.get(normalizedKey)
    if (value !== null && value !== undefined && String(value).trim().length > 0) {
      return String(value)
    }
  }

  return ''
}

function mapToForm(row: RegistrationRow, extra: Record<string, unknown>): SWRFormData {
  const form: SWRFormData = { ...initialFormData }
  const profile = ((extra.profile as Record<string, unknown> | undefined) || {})
  const details = ((extra.details as Record<string, unknown> | undefined) || {})

  form.registrationNumber = getByKeys(row, ['REGISTRATION_NUMBER', 'REGISTRATION_NO', 'REG_NO', 'REG_NUMBER'])
  form.formDate = String(readLooseString(extra, ['formDate', 'form_date']) || '').split('T')[0]
  form.officePrabhag = String(
    readLooseString(extra, ['officePrabhag', 'office_prabhag']) ||
    readLooseString(profile, ['officePrabhag', 'office_prabhag']) ||
    getByKeys(row, ['WARD', 'WARD_NO']) ||
    ''
  )

  form.fullName = String(extra.fullName || getByKeys(row, ['FULL_NAME']) || '')
  form.dob = String(extra.dob || getByKeys(row, ['DOB']) || '').split('T')[0]
  form.age = String(extra.age || '')
  form.aadhaarNumber = String(extra.aadhaarNumber || getByKeys(row, ['AADHAAR_NUMBER']) || '')
  form.mobileNumber = String(extra.mobileNumber || getByKeys(row, ['MOBILE_NUMBER']) || '')
  form.rationCardNumber = String(readLooseString(extra, ['rationCardNumber', 'ration_card_number']) || readLooseString(details, ['rationCardNumber', 'ration_card_number']) || '')
  form.voterIdNumber = String(readLooseString(extra, ['voterIdNumber', 'voter_id_number']) || readLooseString(details, ['voterIdNumber', 'voter_id_number']) || '')
  const rationType = String(readLooseString(extra, ['rationCardType', 'ration_card_type']) || readLooseString(details, ['rationCardType', 'ration_card_type']) || '')
  form.rationCardType = normalizeRationCardType(rationType)
  form.rationCardTypeOther = String(readLooseString(extra, ['rationCardTypeOther', 'ration_card_type_other']) || readLooseString(details, ['rationCardTypeOther', 'ration_card_type_other']) || '')
  form.education = String(
    readLooseString(extra, ['education']) ||
    readLooseString(details, ['education']) ||
    getByKeys(row, ['EDUCATION']) ||
    readLooseString(extra, ['educationQualification', 'education_qualification']) ||
    readLooseString(details, ['educationQualification', 'education_qualification']) ||
    getByKeys(row, ['EDUCATION_QUALIFICATION']) ||
    ''
  )
  form.livelihoodSource = String(readLooseString(extra, ['livelihoodSource', 'livelihood_source']) || readLooseString(details, ['livelihoodSource', 'livelihood_source']) || getByKeys(row, ['OCCUPATION']) || '')
  form.monthlyIncome = String(readLooseString(extra, ['monthlyIncome', 'monthly_income']) || readLooseString(details, ['monthlyIncome', 'monthly_income']) || '')
  form.email = String(readLooseString(extra, ['email']) || readLooseString(details, ['email']) || '')

  form.singleWomanType = fromLegacyCategory(getByKeys(row, ['WOMEN_CATEGORY']) || extra.singleWomanType)
  form.isDivyangSingleWoman = toYesNo(readLooseString(extra, ['isDivyangSingleWoman', 'is_divyang_single_woman']) || readLooseString(details, ['isDivyangSingleWoman', 'is_divyang_single_woman']))
  form.singleWomanTypeOther = String(readLooseString(extra, ['singleWomanTypeOther', 'single_woman_type_other']) || readLooseString(details, ['singleWomanTypeOther', 'single_woman_type_other']) || '')
  form.proofDocumentNumber = String(
    readLooseString(extra, ['proofDocumentNumber', 'proof_document_number']) ||
    readLooseString(details, ['proofDocumentNumber', 'proof_document_number']) ||
    getByKeys(row, ['PROOF_DOCUMENT_NUMBER']) ||
    ''
  )
  form.proofDocumentDate = String(
    readLooseString(extra, ['proofDocumentDate', 'proof_document_date']) ||
    readLooseString(details, ['proofDocumentDate', 'proof_document_date']) ||
    getByKeys(row, ['PROOF_DOCUMENT_DATE']) ||
    ''
  ).split('T')[0]

  form.singleWomanProofName = String(readLooseString(extra, ['singleWomanProofName', 'single_woman_proof_name']) || readLooseString(details, ['singleWomanProofName', 'single_woman_proof_name']) || getByKeys(row, ['SINGLE_WOMAN_PROOF_NAME']) || '')
  form.fullAddress = String(
    readLooseString(extra, ['fullAddress', 'full_address', 'address', 'fulladdress']) ||
    readLooseString(profile, ['fullAddress', 'full_address', 'address', 'fulladdress']) ||
    getByKeys(row, ['FULL_ADDRESS', 'ADDRESS', 'FULLADDR']) ||
    ''
  )
  form.cityAreaPrabhag = String(
    readLooseString(extra, ['cityAreaPrabhag', 'city_area_prabhag']) ||
    readLooseString(profile, ['cityAreaPrabhag', 'city_area_prabhag']) ||
    getByKeys(row, ['VILLAGE']) ||
    ''
  )
  form.pinCode = String(
    readLooseString(extra, ['pinCode', 'pin_code', 'pincode']) ||
    readLooseString(profile, ['pinCode', 'pin_code', 'pincode']) ||
    getByKeys(row, ['PIN_CODE', 'PINCODE', 'PIN']) ||
    ''
  )
  const residenceType = String(readLooseString(extra, ['residenceType', 'residence_type']) || readLooseString(details, ['residenceType', 'residence_type']) || '')
  form.residenceType = normalizeResidenceType(residenceType)
  const landStatus = String(readLooseString(extra, ['landStatus', 'land_status']) || readLooseString(details, ['landStatus', 'land_status']) || '')
  form.landStatus = normalizeLandStatus(landStatus)
  form.landAreaAcre = String(readLooseString(extra, ['landAreaAcre', 'land_area_acre']) || readLooseString(details, ['landAreaAcre', 'land_area_acre']) || '')
  form.familyMemberCount = String(
    readLooseString(extra, ['familyMemberCount', 'family_member_count']) ||
    readLooseString(details, ['familyMemberCount', 'family_member_count']) ||
    getByKeys(row, ['FAMILY_MEMBER_COUNT']) ||
    ''
  )
  form.isBpl = toYesNo(readLooseString(extra, ['isBpl', 'is_bpl']) || readLooseString(details, ['isBpl', 'is_bpl']))

  form.totalChildren = String(readLooseString(extra, ['totalChildren', 'total_children']) || readLooseString(details, ['totalChildren', 'total_children']) || '')
  form.boysCount = String(
    readLooseString(extra, ['boysCount', 'boys_count']) ||
    readLooseString(details, ['boysCount', 'boys_count']) ||
    getByKeys(row, ['BOYS_COUNT']) ||
    ''
  )
  form.girlsCount = String(
    readLooseString(extra, ['girlsCount', 'girls_count']) ||
    readLooseString(details, ['girlsCount', 'girls_count']) ||
    getByKeys(row, ['GIRLS_COUNT']) ||
    ''
  )
  form.childrenBelow18Count = String(readLooseString(extra, ['childrenBelow18Count', 'children_below18_count']) || readLooseString(details, ['childrenBelow18Count', 'children_below18_count']) || '')
  form.childrenInEducation = toYesNo(
    readLooseString(extra, ['childrenInEducation', 'children_in_education']) ||
    readLooseString(details, ['childrenInEducation', 'children_in_education']) ||
    getByKeys(row, ['CHILDREN_IN_EDUCATION'])
  )
  form.getsBalSangopanScholarship = toYesNo(
    readLooseString(extra, ['getsBalSangopanScholarship', 'gets_bal_sangopan_scholarship']) ||
    readLooseString(details, ['getsBalSangopanScholarship', 'gets_bal_sangopan_scholarship']) ||
    getByKeys(row, ['GETS_BAL_SANGOPAN_SCHOLARSHIP'])
  )

  const below6 = toNumberString(getByKeys(row, ['CHILDREN_BELOW6']))
  const sixTo14 = toNumberString(getByKeys(row, ['CHILDREN_6TO14']))
  if (!form.totalChildren && (below6 || sixTo14)) {
    form.totalChildren = String((Number(below6 || 0) + Number(sixTo14 || 0)))
  }
  if (!form.childrenBelow18Count && (below6 || sixTo14)) {
    form.childrenBelow18Count = String((Number(below6 || 0) + Number(sixTo14 || 0)))
  }

  const childrenFromExtra = parseChildrenArray(extra.children)
  const childrenFromDetails = parseChildrenArray(details.children)
  const childrenFromDedicated = parseChildrenArray(getByKeys(row, ['CHILDREN_JSON']))
  const childrenRaw = childrenFromExtra.length > 0
    ? childrenFromExtra
    : childrenFromDetails.length > 0
      ? childrenFromDetails
      : childrenFromDedicated

  form.children = childrenRaw.slice(0, 4).map((child) => ({
    childName: String(child.childName || child.name || child.n || ''),
    age: String(child.age || child.childAge || child.a || ''),
    school: String(child.school || child.schoolName || child.s || ''),
    isDivyang: toYesNo(child.isDivyang ?? child.divyang ?? child.d),
  }))
  while (form.children.length < 4) form.children.push({ childName: '', age: '', school: '', isDivyang: '' })

  form.educationQualification = String(
    readLooseString(extra, ['educationQualification', 'education_qualification']) ||
    readLooseString(details, ['educationQualification', 'education_qualification']) ||
    getByKeys(row, ['EDUCATION_QUALIFICATION']) ||
    ''
  )
  form.currentOccupation = String(readLooseString(extra, ['currentOccupation', 'current_occupation']) || readLooseString(details, ['currentOccupation', 'current_occupation']) || getByKeys(row, ['OCCUPATION']) || '')
  form.womanMonthlyIncome = String(
    readLooseString(extra, ['womanMonthlyIncome', 'woman_monthly_income', 'monthlyIncome', 'monthly_income']) ||
    readLooseString(details, ['womanMonthlyIncome', 'woman_monthly_income', 'monthlyIncome', 'monthly_income']) ||
    ''
  )
  form.familyAnnualIncome = String(readLooseString(extra, ['familyAnnualIncome', 'family_annual_income']) || readLooseString(details, ['familyAnnualIncome', 'family_annual_income']) || getByKeys(row, ['ANNUAL_INCOME']) || '')
  form.isSelfHelpGroupMember = toYesNo(
    readLooseString(extra, ['isSelfHelpGroupMember', 'is_self_help_group_member']) ||
    readLooseString(details, ['isSelfHelpGroupMember', 'is_self_help_group_member']) ||
    getByKeys(row, ['IS_SELF_HELP_GROUP_MEMBER'])
  )

  form.skills = parseStringArray((extra.skills as unknown) || (details.skills as unknown))
  form.skillsOther = String(readLooseString(extra, ['skillsOther', 'skills_other']) || readLooseString(details, ['skillsOther', 'skills_other']) || '')
  form.wantsSelfEmployment = toYesNo(readLooseString(extra, ['wantsSelfEmployment', 'wants_self_employment']) || readLooseString(details, ['wantsSelfEmployment', 'wants_self_employment']))
  form.expectedBusinessType = String(readLooseString(extra, ['expectedBusinessType', 'expected_business_type']) || readLooseString(details, ['expectedBusinessType', 'expected_business_type']) || '')

  form.isAvailingGovtScheme = toYesNo(readLooseString(extra, ['isAvailingGovtScheme', 'is_availing_govt_scheme']) || readLooseString(details, ['isAvailingGovtScheme', 'is_availing_govt_scheme']))
  form.govtSchemeName = String(readLooseString(extra, ['govtSchemeName', 'govt_scheme_name']) || readLooseString(details, ['govtSchemeName', 'govt_scheme_name']) || '')
  form.requiredSupport = parseStringArray((extra.requiredSupport as unknown) || (details.requiredSupport as unknown))
  form.requiredSupportOther = String(readLooseString(extra, ['requiredSupportOther', 'required_support_other']) || readLooseString(details, ['requiredSupportOther', 'required_support_other']) || '')

  form.bankName = String(
    readLooseString(extra, ['bankName', 'bank_name']) ||
    readLooseString(details, ['bankName', 'bank_name']) ||
    getByKeys(row, ['BANK_NAME']) ||
    ''
  )
  form.branchName = String(
    readLooseString(extra, ['branchName', 'branch_name']) ||
    readLooseString(details, ['branchName', 'branch_name']) ||
    getByKeys(row, ['BRANCH_NAME']) ||
    ''
  )
  form.accountNumber = String(
    readLooseString(extra, ['accountNumber', 'account_number']) ||
    readLooseString(details, ['accountNumber', 'account_number']) ||
    getByKeys(row, ['ACCOUNT_NUMBER']) ||
    ''
  )
  form.ifscCode = String(
    readLooseString(extra, ['ifscCode', 'ifsc_code']) ||
    readLooseString(details, ['ifscCode', 'ifsc_code']) ||
    getByKeys(row, ['IFSC_CODE']) ||
    ''
  )
  form.accountHolderName = String(
    readLooseString(extra, ['accountHolderName', 'account_holder_name']) ||
    readLooseString(details, ['accountHolderName', 'account_holder_name']) ||
    getByKeys(row, ['ACCOUNT_HOLDER_NAME']) ||
    ''
  )

  form.docSingleWomanProof = Boolean(extra.documents && (extra.documents as Record<string, unknown>).singleWomanProof)
  form.docAadhaarCopy = Boolean(extra.documents && (extra.documents as Record<string, unknown>).aadhaarCopy)
  form.docRationCopy = Boolean(extra.documents && (extra.documents as Record<string, unknown>).rationCopy)
  form.docVoterCopy = Boolean(extra.documents && (extra.documents as Record<string, unknown>).voterCopy)
  form.docBankPassbookOrCheque = Boolean(extra.documents && (extra.documents as Record<string, unknown>).bankPassbookOrCheque)
  form.docIncomeCertificate = Boolean(extra.documents && (extra.documents as Record<string, unknown>).incomeCertificate)
  form.docDisabilityCertificate = Boolean(extra.documents && (extra.documents as Record<string, unknown>).disabilityCertificate)
  form.docOther = Boolean(extra.documents && (extra.documents as Record<string, unknown>).other)
  form.docOtherText = String(extra.documents && (extra.documents as Record<string, unknown>).otherText || '')

  const files = ((extra.documents as Record<string, unknown> | undefined)?.files as Record<string, unknown> | undefined) || {}
  form.existingSingleWomanProofFileName = String(files.singleWomanProofFileName || '')
  form.existingAadhaarCopyFileName = String(files.aadhaarCopyFileName || '')
  form.existingRationCopyFileName = String(files.rationCopyFileName || '')
  form.existingVoterCopyFileName = String(files.voterCopyFileName || '')
  form.existingBankPassbookFileName = String(files.bankPassbookFileName || '')
  form.existingIncomeCertificateFileName = String(files.incomeCertificateFileName || '')
  form.existingDisabilityCertificateFileName = String(files.disabilityCertificateFileName || '')
  form.existingOtherDocumentFileName = String(files.otherDocumentFileName || '')

  form.majorNeedSupport = String(readLooseString(extra, ['majorNeedSupport', 'major_need_support']) || readLooseString(details, ['majorNeedSupport', 'major_need_support']) || '')

  form.declarationAccepted = true
  form.declarationPlace = String(readLooseString(extra, ['declarationPlace', 'declaration_place']) || readLooseString(details, ['declarationPlace', 'declaration_place']) || '')
  form.declarationDate = String(readLooseString(extra, ['declarationDate', 'declaration_date']) || readLooseString(details, ['declarationDate', 'declaration_date']) || '').split('T')[0]
  form.applicantSignatureName = String(readLooseString(extra, ['applicantSignatureName', 'applicant_signature_name']) || readLooseString(details, ['applicantSignatureName', 'applicant_signature_name']) || '')

  return form
}

function deriveAge(dob: string): string {
  if (!dob) return ''
  const birth = new Date(dob)
  if (Number.isNaN(birth.getTime())) return ''
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age -= 1
  return age >= 0 ? String(age) : ''
}

function isBlank(v: string): boolean {
  return !v || v.trim().length === 0
}

function parseDocumentSnapshot(extra: Record<string, unknown>): DocumentSnapshot {
  const docs = (extra.documents as Record<string, unknown> | undefined) || {}
  const files = (docs.files as Record<string, unknown> | undefined) || {}
  const compactFiles = (docs.f as Record<string, unknown> | undefined) || {}

  const fileName = (fullKey: string, compactKey: string, aliases: string[] = []): string => {
    const candidates: unknown[] = [
      files[fullKey],
      ...aliases.map((k) => files[k]),
      docs[fullKey],
      ...aliases.map((k) => docs[k]),
      compactFiles[compactKey],
      files[compactKey],
      docs[compactKey],
    ]

    for (const value of candidates) {
      if (typeof value === 'string' && value.trim()) return value.trim()
    }
    return ''
  }

  const flag = (fullKey: string, compactKey: string): boolean => {
    const value = docs[fullKey]
    if (value !== null && value !== undefined) return Boolean(value)
    return Boolean(docs[compactKey])
  }

  return {
    documents: {
      singleWomanProof: flag('singleWomanProof', 'sf'),
      aadhaarCopy: flag('aadhaarCopy', 'af'),
      rationCopy: flag('rationCopy', 'rf'),
      voterCopy: flag('voterCopy', 'vf'),
      bankPassbookOrCheque: flag('bankPassbookOrCheque', 'bf'),
      incomeCertificate: flag('incomeCertificate', 'inf'),
      disabilityCertificate: flag('disabilityCertificate', 'dif'),
      other: flag('other', 'of'),
    },
    files: {
      singleWomanProofFileName: fileName('singleWomanProofFileName', 'swp', ['singleWomanProofFilename', 'singleWomanProofFile']),
      aadhaarCopyFileName: fileName('aadhaarCopyFileName', 'aad', ['aadharCopyFileName', 'aadhaarCopyFilename', 'aadhaarCopyFile']),
      rationCopyFileName: fileName('rationCopyFileName', 'rat', ['rationCardCopyFileName', 'rationCopyFilename', 'rationCopyFile']),
      voterCopyFileName: fileName('voterCopyFileName', 'vot', ['voterIdCopyFileName', 'voterCopyFilename', 'voterCopyFile']),
      bankPassbookFileName: fileName('bankPassbookFileName', 'bnk', ['bankPassbookOrChequeFileName', 'bankPassbookFilename', 'bankPassbookFile']),
      incomeCertificateFileName: fileName('incomeCertificateFileName', 'inc', ['incomeCertificateFilename', 'incomeCertificateFile']),
      disabilityCertificateFileName: fileName('disabilityCertificateFileName', 'dis', ['divyangCertificateFileName', 'disabilityCertificateFilename', 'disabilityCertificateFile']),
      otherDocumentFileName: fileName('otherDocumentFileName', 'oth', ['otherFileName', 'otherDocumentFilename', 'otherDocumentFile']),
    },
    otherText: String(docs.otherText || docs.ot || ''),
  }
}

const STATUS_META: Record<string, { label: string; bg: string; fg: string }> = {
  DRAFT: { label: 'ड्राफ्ट', bg: '#6c757d', fg: '#fff' },
  SUBMITTED: { label: 'नवीन', bg: '#0f5fa8', fg: '#fff' },
  UNDER_REVIEW: { label: 'आढाव्याधीन', bg: '#d97706', fg: '#fff' },
  APPROVED: { label: 'मंजूर', bg: '#117a5d', fg: '#fff' },
  REJECTED: { label: 'नाकारले', bg: '#c63b31', fg: '#fff' },
  DUPLICATE: { label: 'डुप्लिकेट', bg: '#7c3aed', fg: '#fff' },
  CANCELLED: { label: 'रद्द', bg: '#6c757d', fg: '#fff' },
}

function StatusBadge({ value }: { value: string }) {
  const key = (value || '').toUpperCase()
  const meta = STATUS_META[key] || { label: key || 'UNKNOWN', bg: '#6c757d', fg: '#fff' }
  return (
    <span style={{
      display: 'inline-block',
      padding: '3px 10px',
      borderRadius: 18,
      fontSize: '0.76rem',
      fontWeight: 600,
      background: meta.bg,
      color: meta.fg,
    }}>
      {meta.label}
    </span>
  )
}

export default function EditSingleWomenRegistrationPage() {
  const params = useParams()
  const router = useRouter()
  const identifier = decodeURIComponent(params.id as string)

  const dept = DEPARTMENTS.find((d) => d.key === 'women-child-welfare')!

  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [pageLoading, setPageLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [currentStatus, setCurrentStatus] = useState('')
  const [formData, setFormData] = useState<SWRFormData>({ ...initialFormData })
  const [documentSnapshot, setDocumentSnapshot] = useState<DocumentSnapshot>(emptyDocumentSnapshot())
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [popup, setPopup] = useState<{ open: boolean; tone: PopupTone; title: string; description: string }>({
    open: false,
    tone: 'info',
    title: '',
    description: '',
  })

  const load = useCallback(async () => {
    setPageLoading(true)
    const res = await getSWRRegistration(identifier)
    if (!res.success) {
      setPopup({ open: true, tone: 'error', title: 'तपशील मिळाले नाहीत', description: res.message || 'नोंदणी आढळली नाही.' })
      setPageLoading(false)
      return
    }

    const row = normalizeRow(res.data)
    const otherInfoRaw = String(getByKeys(row, ['OTHER_INFO', 'OTHERINFO', 'other_info', 'otherInfo']) || '')
    const parsedOtherInfo = parseOtherInfo(otherInfoRaw)
    const rawFieldFallback = extractFieldsFromRawOtherInfo(otherInfoRaw)
    const extra = {
      ...rawFieldFallback,
      ...parsedOtherInfo,
    }
    const mapped = mapToForm(row, extra)
    const snapshot = parseDocumentSnapshot(extra)
    mapped.singleWomanProofName = snapshot.files.singleWomanProofFileName || mapped.singleWomanProofName
    mapped.docOtherText = snapshot.otherText || mapped.docOtherText
    setDocumentSnapshot(snapshot)
    mapped.age = deriveAge(mapped.dob)
    setFormData(mapped)
    setCurrentStatus(getByKeys(row, ['STATUS']) || '')
    setPageLoading(false)
  }, [identifier])

  useEffect(() => {
    load()
  }, [load])

  const age = useMemo(() => deriveAge(formData.dob), [formData.dob])

  useEffect(() => {
    if (age !== formData.age) {
      setFormData((prev) => ({ ...prev, age }))
    }
  }, [age, formData.age])

  const setField = <K extends keyof SWRFormData>(field: K, value: SWRFormData[K]) => {
    const boundedValue = typeof value === 'string'
      ? trimToLimit(value, FIELD_CHAR_LIMITS[field]) as SWRFormData[K]
      : value

    setFormData((prev) => {
      const next = { ...prev, [field]: boundedValue }
      if (field === 'singleWomanType' && value !== 'OTHER') next.singleWomanTypeOther = ''
      if (field === 'rationCardType' && value !== 'OTHER') next.rationCardTypeOther = ''
      if (field === 'landStatus' && value !== 'HAS_FARM') next.landAreaAcre = ''
      if (field === 'wantsSelfEmployment' && value !== 'YES') next.expectedBusinessType = ''
      if (field === 'isAvailingGovtScheme' && value !== 'YES') next.govtSchemeName = ''
      if (field === 'docOther' && value !== true) next.docOtherText = ''
      return next
    })
    setErrors((prev) => {
      if (!prev[field as string]) return prev
      const next = { ...prev }
      delete next[field as string]
      return next
    })
  }

  const setChildField = (index: number, field: 'childName' | 'age' | 'school' | 'isDivyang', value: string) => {
    setFormData((prev) => {
      const safeChildren = Array.isArray(prev.children) ? prev.children : []
      const children = [...safeChildren]
      while (children.length < 4) {
        children.push({ childName: '', age: '', school: '', isDivyang: '' })
      }
      children[index] = {
        ...children[index],
        [field]:
          field === 'age'
            ? value.replace(/\D/g, '').slice(0, 2)
            : field === 'childName'
              ? trimToLimit(value, 30)
              : field === 'school'
                ? trimToLimit(value, 30)
                : value,
      }
      return { ...prev, children }
    })
  }

  const toggleList = (field: 'skills' | 'requiredSupport', value: string, checked: boolean) => {
    const currentValues = asStringArray(formData[field])
    const set = new Set(currentValues)
    if (checked) set.add(value)
    else set.delete(value)
    setField(field, Array.from(set) as SWRFormData[typeof field])
  }

  const validate = (): boolean => {
    const e: Record<string, string> = {}

    if (isBlank(formData.fullName)) e.fullName = 'पूर्ण नाव आवश्यक आहे.'
    if (!/^\d{10}$/.test(formData.mobileNumber)) e.mobileNumber = 'वैध 10 अंकी मोबाईल नंबर आवश्यक आहे.'
    if (!/^\d{12}$/.test(formData.aadhaarNumber)) e.aadhaarNumber = 'वैध 12 अंकी आधार क्रमांक आवश्यक आहे.'
    if (!formData.dob) e.dob = 'जन्मतारीख आवश्यक आहे.'
    else if (new Date(formData.dob) > new Date()) e.dob = 'जन्मतारीख भविष्यकालीन असू शकत नाही.'

    if (isBlank(formData.singleWomanType)) e.singleWomanType = 'एकल महिला प्रकार निवडा.'
    if (formData.singleWomanType === 'OTHER' && isBlank(formData.singleWomanTypeOther)) e.singleWomanTypeOther = 'इतर प्रकार नमूद करा.'

    if (isBlank(formData.fullAddress)) e.fullAddress = 'संपूर्ण पत्ता आवश्यक आहे.'
    if (!/^\d{6}$/.test(formData.pinCode || '')) e.pinCode = 'वैध 6 अंकी पिनकोड आवश्यक आहे.'

    if (formData.accountNumber && !/^\d{9,18}$/.test(formData.accountNumber)) e.accountNumber = 'खाते क्रमांक 9 ते 18 अंकांचा असावा.'
    if (formData.ifscCode && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.ifscCode)) e.ifscCode = 'वैध IFSC कोड आवश्यक आहे.'

    formData.children.forEach((row, index) => {
    })

    if (!formData.declarationAccepted) e.declarationAccepted = 'घोषणा स्वीकारणे आवश्यक आहे.'

    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async () => {
    if (!validate()) {
      setPopup({ open: true, tone: 'warning', title: 'अपूर्ण माहिती', description: 'कृपया आवश्यक फील्ड दुरुस्त करा.' })
      return
    }

    setSaving(true)
    const res = await updateSWRRegistration(identifier, formData)
    setSaving(false)

    if (!res.success) {
      setPopup({ open: true, tone: 'error', title: 'अद्यतन अयशस्वी', description: res.message || 'माहिती जतन झाली नाही.' })
      return
    }

    setPopup({ open: true, tone: 'success', title: 'यशस्वी', description: 'नोंदणी माहिती यशस्वीरित्या अद्यतनित झाली.' })
  }

  const handleDocumentFileChange = (item: typeof DOCUMENT_CHECKLIST_ITEMS[number]) =>
    (event: ChangeEvent<HTMLInputElement>) => {
      const selected = event.target.files?.[0] ?? null
      setFormData((prev) => {
        const next: SWRFormData = { ...prev }
        ;(next[item.uploadField] as File | null) = selected
        ;(next[item.flagField] as boolean) = Boolean(selected) || Boolean(documentSnapshot.documents[item.key])
        ;(next[item.existingFileField] as string) = selected?.name || String(documentSnapshot.files[item.fileKey] || '')
        return next
      })
    }

  if (pageLoading) {
    return (
      <div className="dept-layout">
        <DeptSidebar deptKey={dept.key} isOpen={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} />
        <main className="erp-main">
          <div className="erp-content text-center py-5 text-muted">
            <span className="spinner-border spinner-border-sm me-2" />तपशील लोड होत आहेत...
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey={dept.key} isOpen={sidebarOpen} onToggle={() => setSidebarOpen((v) => !v)} />

      <main className="erp-main">
        <div className="erp-content">
          <div className="dash-breadcrumb">
            <span>महिला व बालकल्याण विभाग</span>
            <i className="bi bi-chevron-right" aria-hidden="true" />
            <span>Single Women Registration Management</span>
            <i className="bi bi-chevron-right" aria-hidden="true" />
            <span>Edit</span>
          </div>

          <div className="dash-dept-header">
            <div>
              <h2 className="dash-title mb-1">एकल महिला नोंदणी संपादन</h2>
              <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>
                नोंदणी क्रमांक: <strong>{formData.registrationNumber || identifier}</strong>
                {' '}| स्थिती: <StatusBadge value={currentStatus} />
              </p>
            </div>
            <div className="d-flex gap-2">
              <Link
                href={`/women-child-welfare/single-women-registrations/${encodeURIComponent(formData.registrationNumber || identifier)}/print?download=1`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                <i className="bi bi-download me-1" />अर्ज डाउनलोड करा
              </Link>
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => router.push('/women-child-welfare/single-women-registrations')}>
                <i className="bi bi-arrow-left me-1" />Back to List
              </button>
              <button type="button" className="btn btn-outline-primary btn-sm" onClick={load}>
                <i className="bi bi-arrow-repeat me-1" />Reload
              </button>
            </div>
          </div>

          <div className="form-group-card mt-3">
            <div className="card-label">1. वैयक्तिक माहिती</div>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">महिलेचे संपूर्ण नाव *</label>
                <input className={`form-control ${errors.fullName ? 'is-invalid' : ''}`} value={formData.fullName} onChange={(e) => setField('fullName', e.target.value)} />
                {errors.fullName && <div className="invalid-feedback">{errors.fullName}</div>}
              </div>
              <div className="col-md-3">
                <label className="form-label">जन्म दिनांक *</label>
                <input type="date" className={`form-control ${errors.dob ? 'is-invalid' : ''}`} value={formData.dob} onChange={(e) => setField('dob', e.target.value)} />
                {errors.dob && <div className="invalid-feedback">{errors.dob}</div>}
              </div>
              <div className="col-md-3">
                <label className="form-label">वय</label>
                <input className="form-control bg-light" value={formData.age} readOnly />
              </div>

              <div className="col-md-4">
                <label className="form-label">मोबाईल क्रमांक *</label>
                <input className={`form-control ${errors.mobileNumber ? 'is-invalid' : ''}`} value={formData.mobileNumber} onChange={(e) => setField('mobileNumber', e.target.value.replace(/\D/g, '').slice(0, 10))} />
                {errors.mobileNumber && <div className="invalid-feedback">{errors.mobileNumber}</div>}
              </div>
              <div className="col-md-4">
                <label className="form-label">आधार क्रमांक *</label>
                <input className={`form-control ${errors.aadhaarNumber ? 'is-invalid' : ''}`} value={formData.aadhaarNumber} onChange={(e) => setField('aadhaarNumber', e.target.value.replace(/\D/g, '').slice(0, 12))} />
                {errors.aadhaarNumber && <div className="invalid-feedback">{errors.aadhaarNumber}</div>}
              </div>
              <div className="col-md-4">
                <label className="form-label">ई-मेल</label>
                <input className="form-control" value={formData.email} onChange={(e) => setField('email', e.target.value)} />
              </div>
              <div className="col-md-4">
                <label className="form-label">शिक्षण</label>
                <input className="form-control" value={formData.education} onChange={(e) => setField('education', e.target.value)} />
              </div>

              <div className="col-md-3">
                <label className="form-label">रेशन कार्ड क्रमांक</label>
                <input className="form-control" value={formData.rationCardNumber} onChange={(e) => setField('rationCardNumber', e.target.value)} />
              </div>
              <div className="col-md-3">
                <label className="form-label">मतदार ओळखपत्र</label>
                <input className="form-control" value={formData.voterIdNumber} onChange={(e) => setField('voterIdNumber', e.target.value)} />
              </div>
              <div className="col-md-3">
                <label className="form-label">रेशन कार्ड प्रकार</label>
                <select className="form-select" value={formData.rationCardType} onChange={(e) => setField('rationCardType', e.target.value as SWRFormData['rationCardType'])}>
                  <option value="">निवडा</option>
                  <option value="SHUBHRA">शुभ्र</option>
                  <option value="PIVALE">पिवळे</option>
                  <option value="KESARI">केशरी</option>
                  <option value="OTHER">इतर</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">उदरनिर्वाहाचे साधन</label>
                <input className="form-control" value={formData.livelihoodSource} onChange={(e) => setField('livelihoodSource', e.target.value)} />
              </div>

              <div className="col-md-4">
                <label className="form-label">एकल महिला प्रकार *</label>
                <select className={`form-select ${errors.singleWomanType ? 'is-invalid' : ''}`} value={formData.singleWomanType} onChange={(e) => setField('singleWomanType', e.target.value as SWRFormData['singleWomanType'])}>
                  <option value="">निवडा</option>
                  <option value="WIDOW">विधवा</option>
                  <option value="DESERTED">परित्यक्ता</option>
                  <option value="DIVORCED">घटस्फोटित</option>
                  <option value="UNMARRIED_35_PLUS">अविवाहित 35+</option>
                  <option value="OTHER">इतर</option>
                </select>
                {errors.singleWomanType && <div className="invalid-feedback">{errors.singleWomanType}</div>}
              </div>
              {formData.singleWomanType === 'OTHER' && (
                <div className="col-md-4">
                  <label className="form-label">इतर प्रकार *</label>
                  <input className={`form-control ${errors.singleWomanTypeOther ? 'is-invalid' : ''}`} value={formData.singleWomanTypeOther} onChange={(e) => setField('singleWomanTypeOther', e.target.value)} />
                  {errors.singleWomanTypeOther && <div className="invalid-feedback">{errors.singleWomanTypeOther}</div>}
                </div>
              )}
              <div className="col-md-4">
                <label className="form-label">दिव्यांग एकल महिला?</label>
                <select className="form-select" value={formData.isDivyangSingleWoman} onChange={(e) => setField('isDivyangSingleWoman', e.target.value as SWRFormData['isDivyangSingleWoman'])}>
                  <option value="">निवडा</option>
                  <option value="YES">होय</option>
                  <option value="NO">नाही</option>
                </select>
              </div>
            </div>
          </div>

          <div className="form-group-card mt-3">
            <div className="card-label">2. पत्ता, कुटुंब व अपत्ये</div>
            <div className="row g-3">
              <div className="col-md-8">
                <label className="form-label">संपूर्ण पत्ता *</label>
                <textarea className={`form-control ${errors.fullAddress ? 'is-invalid' : ''}`} rows={2} value={formData.fullAddress} onChange={(e) => setField('fullAddress', e.target.value)} />
                {errors.fullAddress && <div className="invalid-feedback">{errors.fullAddress}</div>}
              </div>
              <div className="col-md-4">
                <label className="form-label">शहर/परिसर/प्रभाग</label>
                <input className="form-control" value={formData.cityAreaPrabhag} onChange={(e) => setField('cityAreaPrabhag', e.target.value)} />
              </div>

              <div className="col-md-3">
                <label className="form-label">पिनकोड *</label>
                <input className={`form-control ${errors.pinCode ? 'is-invalid' : ''}`} value={formData.pinCode} onChange={(e) => setField('pinCode', e.target.value.replace(/\D/g, '').slice(0, 6))} />
                {errors.pinCode && <div className="invalid-feedback">{errors.pinCode}</div>}
              </div>
              <div className="col-md-3">
                <label className="form-label">निवास प्रकार</label>
                <select className="form-select" value={formData.residenceType} onChange={(e) => setField('residenceType', e.target.value as SWRFormData['residenceType'])}>
                  <option value="">निवडा</option>
                  <option value="OWN">स्वतःचे घर</option>
                  <option value="RENTED">भाड्याचे घर</option>
                  <option value="RELATIVE_OTHER">नातेवाईक / इतर</option>
                  <option value="PLOT">प्लॉट</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">जमिनीचा तपशील</label>
                <select className="form-select" value={formData.landStatus} onChange={(e) => setField('landStatus', e.target.value as SWRFormData['landStatus'])}>
                  <option value="">निवडा</option>
                  <option value="HAS_FARM">शेती आहे</option>
                  <option value="LANDLESS">भूमीहीन</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">शेती क्षेत्र (एकर)</label>
                <input className="form-control" value={formData.landAreaAcre} onChange={(e) => setField('landAreaAcre', e.target.value.replace(/[^\d.]/g, ''))} />
              </div>

              <div className="col-md-3">
                <label className="form-label">कुटुंब सदस्य</label>
                <input className="form-control" value={formData.familyMemberCount} onChange={(e) => setField('familyMemberCount', e.target.value.replace(/\D/g, '').slice(0, 3))} />
              </div>
              <div className="col-md-3">
                <label className="form-label">BPL?</label>
                <select className="form-select" value={formData.isBpl} onChange={(e) => setField('isBpl', e.target.value as SWRFormData['isBpl'])}>
                  <option value="">निवडा</option>
                  <option value="YES">होय</option>
                  <option value="NO">नाही</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label">एकूण मुले</label>
                <input className="form-control" value={formData.totalChildren} onChange={(e) => setField('totalChildren', e.target.value.replace(/\D/g, '').slice(0, 3))} />
              </div>
              <div className="col-md-3">
                <label className="form-label">१८ खाली मुले</label>
                <input className="form-control" value={formData.childrenBelow18Count} onChange={(e) => setField('childrenBelow18Count', e.target.value.replace(/\D/g, '').slice(0, 3))} />
              </div>

              <div className="col-12">
                <label className="form-label mb-1">अपत्य तपशील</label>
                <div className="table-responsive">
                  <table className="table table-sm table-bordered align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th style={{ width: 60 }}>अ.क्र.</th>
                        <th>नाव</th>
                        <th style={{ width: 120 }}>वय</th>
                        <th>शिक्षण</th>
                        <th style={{ width: 170 }}>दिव्यांग?</th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.children.map((child, idx) => (
                        <tr key={idx}>
                          <td>{idx + 1}</td>
                          <td><input className="form-control form-control-sm" value={child.childName} onChange={(e) => setChildField(idx, 'childName', e.target.value)} /></td>
                          <td><input className="form-control form-control-sm" value={child.age} onChange={(e) => setChildField(idx, 'age', e.target.value)} /></td>
                          <td><input className="form-control form-control-sm" value={child.school} onChange={(e) => setChildField(idx, 'school', e.target.value)} /></td>
                          <td>
                            <select className="form-select form-select-sm" value={child.isDivyang} onChange={(e) => setChildField(idx, 'isDivyang', e.target.value)}>
                              <option value="">निवडा</option>
                              <option value="YES">होय</option>
                              <option value="NO">नाही</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <div className="form-group-card mt-3">
            <div className="card-label">3. रोजगार, योजना, बँक व घोषणा</div>
            <div className="row g-3">
              <div className="col-md-4">
                <label className="form-label">व्यवसाय</label>
                <input className="form-control" value={formData.currentOccupation} onChange={(e) => setField('currentOccupation', e.target.value)} />
              </div>
              <div className="col-md-4">
                <label className="form-label">महिला मासिक उत्पन्न</label>
                <input className="form-control" value={formData.womanMonthlyIncome} onChange={(e) => setField('womanMonthlyIncome', e.target.value.replace(/[^\d.]/g, ''))} />
              </div>
              <div className="col-md-4">
                <label className="form-label">कुटुंब वार्षिक उत्पन्न</label>
                <input className="form-control" value={formData.familyAnnualIncome} onChange={(e) => setField('familyAnnualIncome', e.target.value.replace(/[^\d.]/g, ''))} />
              </div>

              <div className="col-md-6">
                <label className="form-label">कौशल्य (multi-select)</label>
                <div className="row g-2">
                  {['शिवणकाम', 'ब्युटी पार्लर', 'खाद्यपदार्थ निर्मिती', 'संगणक', 'हस्तकला', 'शेतीपूरक व्यवसाय', 'इतर'].map((skill) => (
                    <div className="col-6" key={skill}>
                      <label className="form-check custom-checkbox mb-0">
                        <input className="form-check-input" type="checkbox" checked={formData.skills.includes(skill)} onChange={(e) => toggleList('skills', skill, e.target.checked)} />
                        <span className="form-check-label">{skill}</span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
              <div className="col-md-6">
                <label className="form-label">आवश्यक सहाय्य (multi-select)</label>
                <div className="row g-2">
                  {['आर्थिक सहाय्य', 'घरकुल', 'रोजगार / स्वयंरोजगार', 'कौशल्य प्रशिक्षण', 'शैक्षणिक सहाय्य', 'आरोग्य सुविधा', 'बचत गट / स्वयं-सहायता गट', 'इतर'].map((support) => (
                    <div className="col-6" key={support}>
                      <label className="form-check custom-checkbox mb-0">
                        <input className="form-check-input" type="checkbox" checked={formData.requiredSupport.includes(support)} onChange={(e) => toggleList('requiredSupport', support, e.target.checked)} />
                        <span className="form-check-label">{support}</span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-md-4">
                <label className="form-label">बँकेचे नाव</label>
                <input className="form-control" value={formData.bankName} onChange={(e) => setField('bankName', e.target.value)} />
              </div>
              <div className="col-md-4">
                <label className="form-label">शाखा</label>
                <input className="form-control" value={formData.branchName} onChange={(e) => setField('branchName', e.target.value)} />
              </div>
              <div className="col-md-4">
                <label className="form-label">खातेदार</label>
                <input className="form-control" value={formData.accountHolderName} onChange={(e) => setField('accountHolderName', e.target.value)} />
              </div>

              <div className="col-md-6">
                <label className="form-label">खाते क्रमांक</label>
                <input className={`form-control ${errors.accountNumber ? 'is-invalid' : ''}`} value={formData.accountNumber} onChange={(e) => setField('accountNumber', e.target.value.replace(/\D/g, '').slice(0, 18))} />
                {errors.accountNumber && <div className="invalid-feedback">{errors.accountNumber}</div>}
              </div>
              <div className="col-md-6">
                <label className="form-label">IFSC</label>
                <input className={`form-control ${errors.ifscCode ? 'is-invalid' : ''}`} value={formData.ifscCode} onChange={(e) => setField('ifscCode', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11))} />
                {errors.ifscCode && <div className="invalid-feedback">{errors.ifscCode}</div>}
              </div>

              <div className="col-12">
                <label className="form-label">महिलेची प्रमुख गरज / अपेक्षित सहाय्य</label>
                <textarea className="form-control" rows={2} value={formData.majorNeedSupport} onChange={(e) => setField('majorNeedSupport', e.target.value)} />
              </div>

              <div className="col-md-4">
                <label className="form-label">घोषणा ठिकाण</label>
                <input className="form-control" value={formData.declarationPlace} onChange={(e) => setField('declarationPlace', e.target.value)} />
              </div>
              <div className="col-md-4">
                <label className="form-label">घोषणा दिनांक</label>
                <input type="date" className="form-control" value={formData.declarationDate} onChange={(e) => setField('declarationDate', e.target.value)} />
              </div>
              <div className="col-md-4">
                <label className="form-label">अर्जदाराचे नाव/सही</label>
                <input className="form-control" value={formData.applicantSignatureName} onChange={(e) => setField('applicantSignatureName', e.target.value)} />
              </div>

              <div className="col-12">
                <label className="form-check custom-checkbox">
                  <input className="form-check-input" type="checkbox" checked={formData.declarationAccepted} onChange={(e) => setField('declarationAccepted', e.target.checked)} />
                  <span className="form-check-label">घोषणा स्वीकारली *</span>
                </label>
                {errors.declarationAccepted && <div className="text-danger small mt-1">{errors.declarationAccepted}</div>}
              </div>
            </div>
          </div>

          <div className="form-group-card mt-3">
            <div className="card-label">4. जतन केलेली कागदपत्रे</div>
            <div className="small text-muted mb-2">सध्याची कागदपत्रे पहा आणि हरवलेली/नवीन कागदपत्रे पुन्हा अपलोड करा.</div>
            <div className="row g-2">
              {DOCUMENT_CHECKLIST_ITEMS.map((item) => {
                const selectedFile = formData[item.uploadField] as File | null
                const currentFileName = String(documentSnapshot.files[item.fileKey] || formData[item.existingFileField] || '')
                const hasStoredFile = currentFileName.trim().length > 0
                const checked =
                  Boolean(selectedFile) ||
                  hasStoredFile ||
                  Boolean(documentSnapshot.documents[item.key]) ||
                  Boolean(formData[item.flagField])
                const displayFileName = selectedFile?.name || currentFileName
                return (
                  <div className="col-md-6" key={item.key}>
                    <div style={{ border: '1px solid #e5e7eb', borderRadius: 10, padding: '10px 12px', background: '#f8fafc' }}>
                      <div className="d-flex align-items-start gap-2">
                        <span style={{ width: 18, color: checked ? '#117a5d' : '#9ca3af', fontWeight: 700 }}>{checked ? '✓' : '✗'}</span>
                        <div>
                          <div style={{ fontWeight: 600 }}>{item.label}</div>
                          <div className="small text-muted">{displayFileName ? `फाइल: ${displayFileName}` : 'फाइल उपलब्ध नाही'}</div>
                          {hasStoredFile ? (
                            <a
                              className="btn btn-sm btn-outline-primary mt-2"
                              href={docDownloadUrl(formData.registrationNumber || identifier, item.documentCode, currentFileName)}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <i className="bi bi-download me-1" />डाउनलोड
                            </a>
                          ) : null}
                          <div className="mt-2">
                            <label className="form-label small mb-1">नवीन फाइल अपलोड</label>
                            <input
                              type="file"
                              className="form-control form-control-sm"
                              accept=".pdf,.jpg,.jpeg,.png"
                              onChange={handleDocumentFileChange(item)}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            {documentSnapshot.otherText ? (
              <div className="small text-muted mt-2">इतर कागदपत्र तपशील: {documentSnapshot.otherText}</div>
            ) : null}
          </div>

          <div className="d-flex gap-2 justify-content-end mt-4 mb-4">
            <button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={() => router.push('/women-child-welfare/single-women-registrations')}>
              Cancel
            </button>
            <button type="button" className="btn btn-outline-primary" disabled={saving} onClick={load}>
              Reload
            </button>
            <button type="button" className="btn btn-success" disabled={saving} onClick={submit}>
              {saving ? <><span className="spinner-border spinner-border-sm me-2" />Saving...</> : 'Save Changes'}
            </button>
          </div>
        </div>
      </main>

      {popup.open && (
        <ErpPopup
          tone={popup.tone}
          title={popup.title}
          description={popup.description}
          onClose={() => setPopup((p) => ({ ...p, open: false }))}
        />
      )}
    </div>
  )
}
