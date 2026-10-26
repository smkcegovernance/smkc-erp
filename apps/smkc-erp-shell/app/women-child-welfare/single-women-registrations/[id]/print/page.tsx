'use client'

import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { getSWRRegistration } from '../../../single-women-registration/services/api'
import type { ApiResponse } from '../../../single-women-registration/types/formTypes'

type RegistrationRow = Record<string, unknown>

const DOCUMENT_ITEMS = [
  { key: 'singleWomanProof', fileKey: 'singleWomanProofFileName', compactFileKey: 'swp', label: 'एकल महिला असल्याचा वैध पुरावा' },
  { key: 'aadhaarCopy', fileKey: 'aadhaarCopyFileName', compactFileKey: 'aad', label: 'आधार कार्डची प्रत' },
  { key: 'rationCopy', fileKey: 'rationCopyFileName', compactFileKey: 'rat', label: 'रेशन कार्डची प्रत' },
  { key: 'voterCopy', fileKey: 'voterCopyFileName', compactFileKey: 'vot', label: 'मतदार ओळखपत्राची प्रत' },
  { key: 'bankPassbookOrCheque', fileKey: 'bankPassbookFileName', compactFileKey: 'bnk', label: 'बँक पासबुक / रद्द केलेला धनादेश' },
  { key: 'incomeCertificate', fileKey: 'incomeCertificateFileName', compactFileKey: 'inc', label: 'उत्पन्नाचा दाखला (लागू असल्यास)' },
  { key: 'disabilityCertificate', fileKey: 'disabilityCertificateFileName', compactFileKey: 'dis', label: 'दिव्यांगत्व प्रमाणपत्र (लागू असल्यास)' },
  { key: 'other', fileKey: 'otherDocumentFileName', compactFileKey: 'oth', label: 'इतर संबंधित कागदपत्र' },
] as const

function normalizeRow(item: unknown): RegistrationRow {
  const row = item as Record<string, unknown>
  const normalized: RegistrationRow = {}
  for (const key of Object.keys(row)) normalized[key.toUpperCase()] = row[key]
  return normalized
}

function parseOtherInfo(raw: unknown): Record<string, unknown> {
  if (!raw) return {}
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

    const hasCompactDocuments = [
      'sf', 'af', 'rf', 'vf', 'bf', 'inf', 'dif', 'of', 'ot', 'f',
    ].some((k) => Object.prototype.hasOwnProperty.call(compactDocuments, k))

    if (Object.keys(compactProfile).length === 0 && Object.keys(compactDetails).length === 0 && !hasCompactDocuments) {
      return obj
    }

    const expandedProfile: Record<string, unknown> = {
      fullAddress: compactProfile.a,
      pinCode: compactProfile.p,
      cityAreaPrabhag: compactProfile.c,
      officePrabhag: compactProfile.o,
    }

    const expandedDetails: Record<string, unknown> = {
      email: compactDetails.e,
      rationCardType: compactDetails.rt,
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
      children: compactDetails.ch,
      educationQualification: compactDetails.eq,
      currentOccupation: compactDetails.oc,
      womanMonthlyIncome: compactDetails.wmi,
      monthlyIncome: compactDetails.mi,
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
      education: compactDetails.ed,
      rationCardTypeOther: compactDetails.rto,
    }

    const expandedDocuments: Record<string, unknown> = pickDefined({
      singleWomanProof: compactDocuments.sf,
      aadhaarCopy: compactDocuments.af,
      rationCopy: compactDocuments.rf,
      voterCopy: compactDocuments.vf,
      bankPassbookOrCheque: compactDocuments.bf,
      incomeCertificate: compactDocuments.inf,
      disabilityCertificate: compactDocuments.dif,
      other: compactDocuments.of,
      otherText: compactDocuments.ot,
      files: pickDefined({
        singleWomanProofFileName: compactFiles.swp,
        aadhaarCopyFileName: compactFiles.aad,
        rationCopyFileName: compactFiles.rat,
        voterCopyFileName: compactFiles.vot,
        bankPassbookFileName: compactFiles.bnk,
        incomeCertificateFileName: compactFiles.inc,
        disabilityCertificateFileName: compactFiles.dis,
        otherDocumentFileName: compactFiles.oth,
      }),
    })

    return {
      ...obj,
      profile: {
        ...((obj.profile as Record<string, unknown> | undefined) || {}),
        ...expandedProfile,
      },
      details: {
        ...((obj.details as Record<string, unknown> | undefined) || {}),
        ...expandedDetails,
      },
      documents: {
        ...((obj.documents as Record<string, unknown> | undefined) || {}),
        ...expandedDocuments,
      },
    }
  }

  if (typeof raw === 'object') return expandCompact(raw as Record<string, unknown>)
  try {
    return expandCompact(JSON.parse(String(raw)) as Record<string, unknown>)
  } catch {
    return {}
  }
}

function getRawByKeys(row: RegistrationRow, keys: string[]): unknown {
  for (const key of keys) {
    const value = row[key]
    if (value === null || value === undefined) continue
    if (typeof value === 'string' && value.trim().length === 0) continue
    return value
  }
  return undefined
}

function readLooseString(obj: Record<string, unknown> | undefined, keys: string[]): string {
  if (!obj) return ''
  for (const key of keys) {
    const value = obj[key]
    if (value !== null && value !== undefined && String(value).trim().length > 0) {
      return String(value)
    }
  }
  return ''
}

function parseStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item || '').trim()).filter(Boolean)
  }
  if (typeof value === 'string') {
    const text = value.trim()
    if (!text) return []
    if (text.startsWith('[') && text.endsWith(']')) {
      try {
        const parsed = JSON.parse(text) as unknown
        if (Array.isArray(parsed)) return parsed.map((item) => String(item || '').trim()).filter(Boolean)
      } catch {
      }
    }
    return text.split('|').map((item) => item.trim()).filter(Boolean)
  }
  return []
}

type ParsedChild = { childName: string; age: string; school: string; isDivyang: string }

function parseChildren(value: unknown): ParsedChild[] {
  if (!value) return []
  let source: unknown = value
  if (typeof value === 'string') {
    const text = value.trim()
    if (!text) return []
    try {
      source = JSON.parse(text)
    } catch {
      return []
    }
  }
  if (!Array.isArray(source)) return []
  return source.map((item) => {
    const child = (item || {}) as Record<string, unknown>
    return {
      childName: String(child.childName || child.name || child.n || '').trim(),
      age: String(child.age || child.childAge || child.a || '').trim(),
      school: String(child.school || child.schoolName || child.s || '').trim(),
      isDivyang: String(child.isDivyang || child.divyang || child.d || '').trim(),
    }
  }).filter((child) => child.childName || child.age || child.school || child.isDivyang)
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

function formatDate(value: unknown): string {
  if (!value) return '—'
  const text = String(value)
  const parsed = new Date(text)
  if (Number.isNaN(parsed.getTime())) return text
  return new Intl.DateTimeFormat('mr-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(parsed)
}

function formatLabel(value: unknown): string {
  const text = String(value || '').trim()
  if (!text) return '—'
  if (text === 'YES') return 'होय'
  if (text === 'NO') return 'नाही'
  if (text === 'WIDOW') return 'विधवा'
  if (text === 'DESERTED') return 'परित्यक्ता'
  if (text === 'DIVORCED') return 'घटस्फोटित'
  if (text === 'UNMARRIED_35_PLUS') return 'अविवाहित 35+'
  return text
}

function displayArray(value: unknown): string {
  if (!Array.isArray(value)) return '—'
  const values = value.map((x) => String(x || '').trim()).filter(Boolean)
  return values.length ? values.join(', ') : '—'
}

function findFileNameInRaw(raw: unknown, key: string): string {
  if (!raw) return ''
  const text = typeof raw === 'string' ? raw : JSON.stringify(raw)
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = text.match(new RegExp(`"${escaped}"\\s*:\\s*"([^\\"]*)"`, 'i'))
  return match && match[1] ? String(match[1]).trim() : ''
}

function valueOrDash(value: unknown): string {
  const text = String(value || '').trim()
  return text || '—'
}

export default function SingleWomenPrintableFormPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const contentRef = useRef<HTMLDivElement>(null)

  const [loading, setLoading] = useState(true)
  const [isDownloading, setIsDownloading] = useState(false)
  const [response, setResponse] = useState<ApiResponse | null>(null)

  const identifier = useMemo(() => {
    const raw = params?.id
    if (Array.isArray(raw)) return decodeURIComponent(raw[0] ?? '')
    return decodeURIComponent(raw ?? '')
  }, [params])

  useEffect(() => {
    let disposed = false

    async function load() {
      setLoading(true)
      const result = await getSWRRegistration(identifier)
      if (!disposed) {
        setResponse(result)
        setLoading(false)
      }
    }

    load()
    return () => {
      disposed = true
    }
  }, [identifier])

  const row = useMemo(() => {
    if (!response?.success || !response.data) return null
    return normalizeRow(response.data)
  }, [response])

  const extra = useMemo(() => {
    if (!row) return {}
    const rawOtherInfo = getRawByKeys(row, ['OTHER_INFO', 'OTHERINFO', 'other_info', 'otherInfo'])
    return parseOtherInfo(rawOtherInfo)
  }, [row])

  const printable = useMemo(() => {
    if (!row) return null
    const rawOtherInfo = getRawByKeys(row, ['OTHER_INFO', 'OTHERINFO', 'other_info', 'otherInfo'])
    const profile = (extra.profile as Record<string, unknown> | undefined) || {}
    const details = (extra.details as Record<string, unknown> | undefined) || {}
    const docs = (extra.documents as Record<string, unknown> | undefined) || {}
    const files = (docs.files as Record<string, unknown> | undefined) || {}

    const children = (() => {
      const fromExtra = parseChildren(extra.children)
      if (fromExtra.length > 0) return fromExtra
      const fromDetails = parseChildren(details.children)
      if (fromDetails.length > 0) return fromDetails
      return parseChildren(getByKeys(row, ['CHILDREN_JSON']))
    })()

    const docRows = DOCUMENT_ITEMS.map((item) => {
      const fileName = String(
        files[item.fileKey] ||
        files[item.compactFileKey] ||
        docs[item.fileKey] ||
        findFileNameInRaw(rawOtherInfo, item.fileKey) ||
        findFileNameInRaw(rawOtherInfo, item.compactFileKey) ||
        ''
      ).trim()
      const checked = Boolean(docs[item.key]) || Boolean(fileName)
      const value = checked
        ? fileName
          ? `होय (${fileName})`
          : 'होय'
        : 'नाही'
      return { label: item.label, value }
    })

    return {
      registrationNo: getByKeys(row, ['REGISTRATION_NUMBER', 'REGISTRATION_NO', 'REG_NO', 'REG_NUMBER']) || identifier,
      applicantName: readLooseString(extra, ['fullName']) || getByKeys(row, ['FULL_NAME']) || '—',
      submittedAt: formatDate(row.CREATED_AT || row.CREATED_DATE || row.ENTRY_DATE),
      status: getByKeys(row, ['STATUS']) || '—',
      formDate: String(readLooseString(extra, ['formDate', 'form_date']) || '').split('T')[0],
      officePrabhag: readLooseString(extra, ['officePrabhag', 'office_prabhag']) || readLooseString(profile, ['officePrabhag', 'office_prabhag']) || getByKeys(row, ['WARD', 'WARD_NO']),
      fullName: readLooseString(extra, ['fullName']) || getByKeys(row, ['FULL_NAME']),
      dob: readLooseString(extra, ['dob']) || getByKeys(row, ['DOB']),
      age: readLooseString(extra, ['age']) || '',
      aadhaar: readLooseString(extra, ['aadhaarNumber']) || getByKeys(row, ['AADHAAR_NUMBER']),
      mobile: readLooseString(extra, ['mobileNumber']) || getByKeys(row, ['MOBILE_NUMBER']),
      email: readLooseString(extra, ['email']) || readLooseString(details, ['email']) || getByKeys(row, ['EMAIL']),
      rationCardNo: readLooseString(extra, ['rationCardNumber', 'ration_card_number']) || readLooseString(details, ['rationCardNumber', 'ration_card_number']) || getByKeys(row, ['RATION_CARD_NUMBER']),
      voterIdNo: readLooseString(extra, ['voterIdNumber', 'voter_id_number']) || readLooseString(details, ['voterIdNumber', 'voter_id_number']) || getByKeys(row, ['VOTER_ID_NUMBER']),
      rationType: readLooseString(extra, ['rationCardType', 'ration_card_type']) || readLooseString(details, ['rationCardType', 'ration_card_type']) || getByKeys(row, ['RATION_CARD_TYPE']),
      rationTypeOther: readLooseString(extra, ['rationCardTypeOther', 'ration_card_type_other']) || readLooseString(details, ['rationCardTypeOther', 'ration_card_type_other']) || getByKeys(row, ['RATION_CARD_TYPE_OTHER']),
      education: readLooseString(extra, ['education']) || readLooseString(details, ['education']) || getByKeys(row, ['EDUCATION']) || readLooseString(extra, ['educationQualification', 'education_qualification']) || readLooseString(details, ['educationQualification', 'education_qualification']) || getByKeys(row, ['EDUCATION_QUALIFICATION']),
      educationQualification: readLooseString(extra, ['educationQualification', 'education_qualification']) || readLooseString(details, ['educationQualification', 'education_qualification']) || getByKeys(row, ['EDUCATION_QUALIFICATION']),
      livelihood: readLooseString(extra, ['livelihoodSource', 'livelihood_source']) || readLooseString(details, ['livelihoodSource', 'livelihood_source']) || getByKeys(row, ['LIVELIHOOD_SOURCE']),
      currentOccupation: readLooseString(extra, ['currentOccupation', 'current_occupation']) || readLooseString(details, ['currentOccupation', 'current_occupation']) || getByKeys(row, ['CURRENT_OCCUPATION', 'OCCUPATION']),
      monthlyIncome: readLooseString(extra, ['monthlyIncome', 'monthly_income']) || readLooseString(details, ['monthlyIncome', 'monthly_income']) || getByKeys(row, ['MONTHLY_INCOME']),
      womanMonthlyIncome: readLooseString(extra, ['womanMonthlyIncome', 'woman_monthly_income']) || readLooseString(details, ['womanMonthlyIncome', 'woman_monthly_income']) || getByKeys(row, ['WOMAN_MONTHLY_INCOME']),
      annualIncome: readLooseString(extra, ['familyAnnualIncome', 'family_annual_income']) || readLooseString(details, ['familyAnnualIncome', 'family_annual_income']) || getByKeys(row, ['FAMILY_ANNUAL_INCOME', 'ANNUAL_INCOME']),
      singleWomanType: readLooseString(extra, ['singleWomanType']) || getByKeys(row, ['WOMEN_CATEGORY']),
      singleWomanTypeOther: readLooseString(extra, ['singleWomanTypeOther', 'single_woman_type_other']) || readLooseString(details, ['singleWomanTypeOther', 'single_woman_type_other']),
      isDivyangSingleWoman: readLooseString(extra, ['isDivyangSingleWoman', 'is_divyang_single_woman']) || readLooseString(details, ['isDivyangSingleWoman', 'is_divyang_single_woman']) || getByKeys(row, ['IS_DIVYANG_SINGLE_WOMAN']),
      singleWomanProofName: readLooseString(extra, ['singleWomanProofName', 'single_woman_proof_name']) || readLooseString(details, ['singleWomanProofName', 'single_woman_proof_name']) || getByKeys(row, ['SINGLE_WOMAN_PROOF_NAME']),
      proofNo: readLooseString(extra, ['proofDocumentNumber', 'proof_document_number']) || readLooseString(details, ['proofDocumentNumber', 'proof_document_number']) || getByKeys(row, ['PROOF_DOCUMENT_NUMBER']),
      proofDate: readLooseString(extra, ['proofDocumentDate', 'proof_document_date']) || readLooseString(details, ['proofDocumentDate', 'proof_document_date']) || getByKeys(row, ['PROOF_DOCUMENT_DATE']),
      fullAddress: readLooseString(extra, ['fullAddress', 'full_address']) || readLooseString(profile, ['fullAddress', 'full_address']) || getByKeys(row, ['FULL_ADDRESS', 'ADDRESS']),
      cityPrabhag: readLooseString(extra, ['cityAreaPrabhag', 'city_area_prabhag']) || readLooseString(profile, ['cityAreaPrabhag', 'city_area_prabhag']) || getByKeys(row, ['CITY_AREA_PRABHAG', 'VILLAGE', 'WARD']),
      pinCode: readLooseString(extra, ['pinCode', 'pin_code', 'pincode']) || readLooseString(profile, ['pinCode', 'pin_code', 'pincode']) || getByKeys(row, ['PIN_CODE', 'PINCODE']),
      residenceType: readLooseString(extra, ['residenceType', 'residence_type']) || readLooseString(details, ['residenceType', 'residence_type']) || getByKeys(row, ['RESIDENCE_TYPE']),
      landStatus: readLooseString(extra, ['landStatus', 'land_status']) || readLooseString(details, ['landStatus', 'land_status']) || getByKeys(row, ['LAND_STATUS']),
      landAreaAcre: readLooseString(extra, ['landAreaAcre', 'land_area_acre']) || readLooseString(details, ['landAreaAcre', 'land_area_acre']) || getByKeys(row, ['LAND_AREA_ACRE']),
      isBpl: readLooseString(extra, ['isBpl', 'is_bpl']) || readLooseString(details, ['isBpl', 'is_bpl']) || getByKeys(row, ['IS_BPL']),
      familyMemberCount: readLooseString(extra, ['familyMemberCount', 'family_member_count']) || readLooseString(details, ['familyMemberCount', 'family_member_count']) || getByKeys(row, ['FAMILY_MEMBER_COUNT']),
      totalChildren: readLooseString(extra, ['totalChildren', 'total_children']) || readLooseString(details, ['totalChildren', 'total_children']) || getByKeys(row, ['TOTAL_CHILDREN']),
      boysCount: readLooseString(extra, ['boysCount', 'boys_count']) || readLooseString(details, ['boysCount', 'boys_count']) || getByKeys(row, ['BOYS_COUNT']),
      girlsCount: readLooseString(extra, ['girlsCount', 'girls_count']) || readLooseString(details, ['girlsCount', 'girls_count']) || getByKeys(row, ['GIRLS_COUNT']),
      childrenBelow18Count: readLooseString(extra, ['childrenBelow18Count', 'children_below18_count']) || readLooseString(details, ['childrenBelow18Count', 'children_below18_count']) || getByKeys(row, ['CHILDREN_BELOW18_COUNT']),
      childrenInEducation: readLooseString(extra, ['childrenInEducation', 'children_in_education']) || readLooseString(details, ['childrenInEducation', 'children_in_education']) || getByKeys(row, ['CHILDREN_IN_EDUCATION']),
      scholarship: readLooseString(extra, ['getsBalSangopanScholarship', 'gets_bal_sangopan_scholarship']) || readLooseString(details, ['getsBalSangopanScholarship', 'gets_bal_sangopan_scholarship']) || getByKeys(row, ['GETS_BAL_SANGOPAN_SCHOLARSHIP']),
      isSelfHelpGroupMember: readLooseString(extra, ['isSelfHelpGroupMember', 'is_self_help_group_member']) || readLooseString(details, ['isSelfHelpGroupMember', 'is_self_help_group_member']) || getByKeys(row, ['IS_SELF_HELP_GROUP_MEMBER']),
      skills: parseStringArray((extra.skills as unknown) || (details.skills as unknown) || row.SKILLS_JSON),
      skillsOther: readLooseString(extra, ['skillsOther', 'skills_other']) || readLooseString(details, ['skillsOther', 'skills_other']),
      requiredSupport: parseStringArray((extra.requiredSupport as unknown) || (details.requiredSupport as unknown) || row.REQUIRED_SUPPORT_JSON),
      requiredSupportOther: readLooseString(extra, ['requiredSupportOther', 'required_support_other']) || readLooseString(details, ['requiredSupportOther', 'required_support_other']) || getByKeys(row, ['REQUIRED_SUPPORT_OTHER']),
      isAvailingGovtScheme: readLooseString(extra, ['isAvailingGovtScheme', 'is_availing_govt_scheme']) || readLooseString(details, ['isAvailingGovtScheme', 'is_availing_govt_scheme']) || getByKeys(row, ['IS_AVAILING_GOVT_SCHEME']),
      govtSchemeName: readLooseString(extra, ['govtSchemeName', 'govt_scheme_name']) || readLooseString(details, ['govtSchemeName', 'govt_scheme_name']) || getByKeys(row, ['GOVT_SCHEME_NAME']),
      wantsSelfEmployment: readLooseString(extra, ['wantsSelfEmployment', 'wants_self_employment']) || readLooseString(details, ['wantsSelfEmployment', 'wants_self_employment']) || getByKeys(row, ['WANTS_SELF_EMPLOYMENT']),
      expectedBusinessType: readLooseString(extra, ['expectedBusinessType', 'expected_business_type']) || readLooseString(details, ['expectedBusinessType', 'expected_business_type']) || getByKeys(row, ['EXPECTED_BUSINESS_TYPE']),
      majorNeedSupport: readLooseString(extra, ['majorNeedSupport', 'major_need_support']) || readLooseString(details, ['majorNeedSupport', 'major_need_support']) || getByKeys(row, ['MAJOR_NEED_SUPPORT']),
      bankName: readLooseString(extra, ['bankName', 'bank_name']) || readLooseString(details, ['bankName', 'bank_name']) || getByKeys(row, ['BANK_NAME']),
      branchName: readLooseString(extra, ['branchName', 'branch_name']) || readLooseString(details, ['branchName', 'branch_name']) || getByKeys(row, ['BRANCH_NAME']),
      accountNumber: readLooseString(extra, ['accountNumber', 'account_number']) || readLooseString(details, ['accountNumber', 'account_number']) || getByKeys(row, ['ACCOUNT_NUMBER']),
      ifscCode: readLooseString(extra, ['ifscCode', 'ifsc_code']) || readLooseString(details, ['ifscCode', 'ifsc_code']) || getByKeys(row, ['IFSC_CODE']),
      accountHolderName: readLooseString(extra, ['accountHolderName', 'account_holder_name']) || readLooseString(details, ['accountHolderName', 'account_holder_name']) || getByKeys(row, ['ACCOUNT_HOLDER_NAME']),
      declarationAccepted: readLooseString(extra, ['declarationAccepted']) || readLooseString(details, ['declarationAccepted']) || '',
      declarationPlace: readLooseString(extra, ['declarationPlace', 'declaration_place']) || readLooseString(details, ['declarationPlace', 'declaration_place']) || getByKeys(row, ['DECLARATION_PLACE']),
      declarationDate: readLooseString(extra, ['declarationDate', 'declaration_date']) || readLooseString(details, ['declarationDate', 'declaration_date']) || getByKeys(row, ['DECLARATION_DATE']),
      applicantSignatureName: readLooseString(extra, ['applicantSignatureName', 'applicant_signature_name']) || readLooseString(details, ['applicantSignatureName', 'applicant_signature_name']) || getByKeys(row, ['APPLICANT_SIGNATURE_NAME']),
      operatorSignatureName: readLooseString(extra, ['operatorSignatureName', 'operator_signature_name']) || readLooseString(details, ['operatorSignatureName', 'operator_signature_name']),
      verifyingOfficerSignatureName: readLooseString(extra, ['verifyingOfficerSignatureName', 'verifying_officer_signature_name']) || readLooseString(details, ['verifyingOfficerSignatureName', 'verifying_officer_signature_name']),
      verificationOutcome: readLooseString(extra, ['verificationOutcome', 'verification_outcome']) || readLooseString(details, ['verificationOutcome', 'verification_outcome']),
      verificationRemarks: readLooseString(extra, ['verificationRemarks', 'verification_remarks']) || readLooseString(details, ['verificationRemarks', 'verification_remarks']) || getByKeys(row, ['REMARKS']),
      verificationDate: readLooseString(extra, ['verificationDate', 'verification_date']) || readLooseString(details, ['verificationDate', 'verification_date']),
      verificationOfficerNameDesignation: readLooseString(extra, ['verificationOfficerNameDesignation', 'verification_officer_name_designation']) || readLooseString(details, ['verificationOfficerNameDesignation', 'verification_officer_name_designation']),
      officeSealNote: readLooseString(extra, ['officeSealNote', 'office_seal_note']) || readLooseString(details, ['officeSealNote', 'office_seal_note']),
      children,
      docRows,
      otherDocText: String(docs.otherText || docs.ot || '').trim(),
    }
  }, [row, extra, identifier])

  async function downloadPdf() {
    if (!contentRef.current) return
    setIsDownloading(true)
    try {
      const html2pdf = (await import('html2pdf.js')).default as any
      await html2pdf()
        .set({
          filename: `single-women-form-${identifier}.pdf`,
          margin: [6, 6, 6, 6],
          image: { type: 'jpeg', quality: 0.95 },
          html2canvas: { scale: 1.3, useCORS: true, scrollY: 0, backgroundColor: '#ffffff' },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          pagebreak: { mode: ['css'] },
        })
        .from(contentRef.current)
        .save()
    } finally {
      setIsDownloading(false)
    }
  }

  useEffect(() => {
    if (!row || loading) return
    if (searchParams.get('download') !== '1') return
    const timer = window.setTimeout(() => { downloadPdf() }, 350)
    return () => window.clearTimeout(timer)
  }, [row, loading, searchParams])

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>फॉर्म तपशील लोड होत आहे...</div>
  }

  if (!row || !printable) {
    return (
      <div style={{ maxWidth: 760, margin: '24px auto', background: '#fff', borderRadius: 12, padding: 20 }}>
        <h2 style={{ marginBottom: 8 }}>फॉर्म तपशील उपलब्ध नाही</h2>
        <p style={{ color: '#5e7388' }}>{response?.message || 'नोंदणी तपशील सापडला नाही.'}</p>
        <Link href="/women-child-welfare/single-women-registrations" className="btn btn-outline-primary btn-sm">यादीकडे परत जा</Link>
      </div>
    )
  }

  return (
    <div style={{ background: '#f3f7fb', minHeight: '100vh', padding: '18px 14px' }}>
      <style jsx global>{`
        @page {
          size: A4 portrait;
          margin: 8mm;
        }

        html,
        body {
          background: #ffffff;
        }

        @media print {
          body {
            background: #fff !important;
          }

          .toolbar-no-print { display: none !important; }

          .print-form-sheet {
            width: 100% !important;
            min-height: auto !important;
            padding: 0 !important;
            box-shadow: none !important;
            border: none !important;
            margin: 0 !important;
          }

          .print-page-wrap {
            background: #fff !important;
            padding: 0 !important;
          }
        }
      `}</style>

      <div style={{ maxWidth: 1040, margin: '0 auto 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.2rem', color: '#18324a' }}>Single Women Form Copy</h1>
          <p style={{ margin: '4px 0 0', color: '#5e7388', fontSize: '0.9rem' }}>
            नोंदणी क्र. {printable.registrationNo} · विभाग पडताळणीसाठी प्रिंट स्वरूप
          </p>
        </div>
        <div className="toolbar-no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={downloadPdf} disabled={isDownloading}>
            <i className="bi bi-download me-1" />{isDownloading ? 'डाउनलोड होत आहे...' : 'अर्ज डाउनलोड करा'}
          </button>
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => window.print()}>
            <i className="bi bi-printer me-1" />Print
          </button>
          <Link href="/women-child-welfare/single-women-registrations" className="btn btn-outline-primary btn-sm">
            यादीकडे जा
          </Link>
        </div>
      </div>

      <div ref={contentRef} className="print-form-sheet print-page-wrap" style={reportStyle}>
        <HeaderBlock
          registrationNo={printable.registrationNo}
          applicantName={printable.applicantName}
          submittedAt={printable.submittedAt}
          status={printable.status}
        />

        <Section title="1) वैयक्तिक माहिती">
          <InfoRow label="फॉर्म दिनांक" value={formatDate(printable.formDate)} />
          <InfoRow label="ऑफिस/प्रभाग" value={valueOrDash(printable.officePrabhag)} />
          <InfoRow label="महिलेचे संपूर्ण नाव" value={valueOrDash(printable.fullName)} />
          <InfoRow label="जन्म दिनांक" value={formatDate(printable.dob)} />
          <InfoRow label="वय" value={valueOrDash(printable.age)} />
          <InfoRow label="आधार क्रमांक" value={valueOrDash(printable.aadhaar)} />
          <InfoRow label="मोबाईल क्रमांक" value={valueOrDash(printable.mobile)} />
          <InfoRow label="ईमेल" value={valueOrDash(printable.email)} />
          <InfoRow label="रेशन कार्ड क्रमांक" value={valueOrDash(printable.rationCardNo)} />
          <InfoRow label="मतदार ओळखपत्र क्रमांक" value={valueOrDash(printable.voterIdNo)} />
          <InfoRow label="रेशन कार्ड प्रकार" value={formatLabel(printable.rationType)} />
          <InfoRow label="रेशन कार्ड प्रकार (इतर)" value={valueOrDash(printable.rationTypeOther)} />
          <InfoRow label="शिक्षण" value={valueOrDash(printable.education)} />
          <InfoRow label="शैक्षणिक पात्रता" value={valueOrDash(printable.educationQualification)} />
          <InfoRow label="उदरनिर्वाहाचे साधन" value={valueOrDash(printable.livelihood)} />
          <InfoRow label="सध्याचा व्यवसाय" value={valueOrDash(printable.currentOccupation)} />
          <InfoRow label="मासिक उत्पन्न" value={valueOrDash(printable.monthlyIncome)} />
          <InfoRow label="महिला मासिक उत्पन्न" value={valueOrDash(printable.womanMonthlyIncome)} />
          <InfoRow label="कुटुंब वार्षिक उत्पन्न" value={valueOrDash(printable.annualIncome)} />
        </Section>

        <Section title="2) एकल महिला माहिती व पत्ता">
          <InfoRow label="एकल महिला प्रकार" value={formatLabel(printable.singleWomanType)} />
          <InfoRow label="एकल महिला प्रकार (इतर)" value={valueOrDash(printable.singleWomanTypeOther)} />
          <InfoRow label="दिव्यांग एकल महिला" value={formatLabel(printable.isDivyangSingleWoman)} />
          <InfoRow label="एकल महिला पुरावा प्रकार" value={valueOrDash(printable.singleWomanProofName)} />
          <InfoRow label="पुरावा कागदपत्र क्रमांक" value={valueOrDash(printable.proofNo)} />
          <InfoRow label="पुरावा कागदपत्र दिनांक" value={formatDate(printable.proofDate)} />
          <InfoRow label="संपूर्ण पत्ता" value={valueOrDash(printable.fullAddress)} />
          <InfoRow label="शहर / प्रभाग" value={valueOrDash(printable.cityPrabhag)} />
          <InfoRow label="पिनकोड" value={valueOrDash(printable.pinCode)} />
          <InfoRow label="निवास प्रकार" value={formatLabel(printable.residenceType)} />
          <InfoRow label="जमिनीचा तपशील" value={formatLabel(printable.landStatus)} />
          <InfoRow label="शेती क्षेत्र" value={valueOrDash(printable.landAreaAcre)} />
          <InfoRow label="BPL" value={formatLabel(printable.isBpl)} />
        </Section>

        <Section title="3) कुटुंब, अपत्ये व सहाय्य">
          <InfoRow label="कुटुंब सदस्य" value={valueOrDash(printable.familyMemberCount)} />
          <InfoRow label="एकूण मुले" value={valueOrDash(printable.totalChildren)} />
          <InfoRow label="मुलगे" value={valueOrDash(printable.boysCount)} />
          <InfoRow label="मुली" value={valueOrDash(printable.girlsCount)} />
          <InfoRow label="१८ खाली मुले" value={valueOrDash(printable.childrenBelow18Count)} />
          <InfoRow label="अपत्ये शिक्षण घेत आहेत" value={formatLabel(printable.childrenInEducation)} />
          <InfoRow label="बाल संगोपन शिष्यवृत्ती" value={formatLabel(printable.scholarship)} />
          <InfoRow label="स्वयं-सहायता गट सदस्य" value={formatLabel(printable.isSelfHelpGroupMember)} />
          <InfoRow label="कौशल्ये" value={displayArray(printable.skills)} />
          <InfoRow label="कौशल्ये (इतर)" value={valueOrDash(printable.skillsOther)} />
          <InfoRow label="आवश्यक सहाय्य" value={displayArray(printable.requiredSupport)} />
          <InfoRow label="आवश्यक सहाय्य (इतर)" value={valueOrDash(printable.requiredSupportOther)} />
          <InfoRow label="शासकीय योजनेचा लाभ घेत आहे" value={formatLabel(printable.isAvailingGovtScheme)} />
          <InfoRow label="शासकीय योजनेचे नाव" value={valueOrDash(printable.govtSchemeName)} />
          <InfoRow label="स्वयंरोजगार हवा आहे" value={formatLabel(printable.wantsSelfEmployment)} />
          <InfoRow label="अपेक्षित व्यवसाय प्रकार" value={valueOrDash(printable.expectedBusinessType)} />
          <InfoRow label="प्रमुख गरज" value={valueOrDash(printable.majorNeedSupport)} />
          <div style={{ gridColumn: '1 / -1' }}>
            <ChildrenTable children={printable.children} />
          </div>
        </Section>

        <Section title="4) बँक व घोषणा">
          <InfoRow label="बँक" value={valueOrDash(printable.bankName)} />
          <InfoRow label="शाखा" value={valueOrDash(printable.branchName)} />
          <InfoRow label="खाते क्रमांक" value={valueOrDash(printable.accountNumber)} />
          <InfoRow label="IFSC" value={valueOrDash(printable.ifscCode)} />
          <InfoRow label="खातेदार नाव" value={valueOrDash(printable.accountHolderName)} />
          <InfoRow label="घोषणा स्वीकारली" value={formatLabel(printable.declarationAccepted || (printable.declarationDate || printable.declarationPlace ? 'YES' : 'NO'))} />
          <InfoRow label="घोषणा दिनांक" value={formatDate(printable.declarationDate)} />
          <InfoRow label="घोषणा ठिकाण" value={valueOrDash(printable.declarationPlace)} />
          <InfoRow label="अर्जदार सही नाव" value={valueOrDash(printable.applicantSignatureName)} />
          <InfoRow label="ऑपरेटर सही नाव" value={valueOrDash(printable.operatorSignatureName)} />
          <InfoRow label="पडताळणी अधिकारी सही" value={valueOrDash(printable.verifyingOfficerSignatureName)} />
          <InfoRow label="पडताळणी निष्कर्ष" value={valueOrDash(printable.verificationOutcome)} />
          <InfoRow label="पडताळणी टिपण" value={valueOrDash(printable.verificationRemarks)} />
          <InfoRow label="पडताळणी दिनांक" value={formatDate(printable.verificationDate)} />
          <InfoRow label="पडताळणी अधिकारी/पदनाम" value={valueOrDash(printable.verificationOfficerNameDesignation)} />
          <InfoRow label="कार्यालयीन शिक्का/नोट" value={valueOrDash(printable.officeSealNote)} />
        </Section>

        <Section title="5) कागदपत्र चेकलिस्ट">
          {printable.docRows.map((item) => (
            <InfoRow key={item.label} label={item.label} value={item.value} />
          ))}
          <InfoRow label="इतर कागदपत्र तपशील" value={valueOrDash(printable.otherDocText)} />
        </Section>
      </div>
    </div>
  )
}

function ChildrenTable({ children }: { children: ParsedChild[] }) {
  return (
    <div style={{ marginTop: 2, border: '1px solid #dbe7f3', breakInside: 'avoid' }}>
      <div style={{ background: '#f8fbff', borderBottom: '1px solid #dbe7f3', padding: '4px 6px', fontSize: '0.76rem', fontWeight: 700 }}>
        अपत्य तपशील
      </div>
      {children.length === 0 ? (
        <div style={{ padding: '4px 6px', fontSize: '0.75rem', color: '#5e7388' }}>अपत्य तपशील उपलब्ध नाही.</div>
      ) : (
        children.map((child, index) => (
          <div
            key={`${child.childName}-${index}`}
            style={{
              display: 'grid',
              gridTemplateColumns: '24px 1.2fr 56px 1fr 68px',
              gap: 6,
              padding: '4px 6px',
              borderTop: index === 0 ? 'none' : '1px dashed #ecf2f8',
              fontSize: '0.74rem',
            }}
          >
            <div>{index + 1}</div>
            <div>{valueOrDash(child.childName)}</div>
            <div>{valueOrDash(child.age)}</div>
            <div>{valueOrDash(child.school)}</div>
            <div>{formatLabel(child.isDivyang)}</div>
          </div>
        ))
      )}
    </div>
  )
}

function HeaderBlock({ registrationNo, applicantName, submittedAt, status }: { registrationNo: string; applicantName: string; submittedAt: string; status: string }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #d9ecfb',
      paddingBottom: 7, marginBottom: 10, gap: 10,
    }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <img src="/assets/SMKC_NEW_LOGO_PNG.png" alt="SMKC Logo" style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover', border: '1px solid #cfdce8' }} />
        <div>
          <div style={{ fontSize: '0.68rem', color: '#5e7388' }}>Sangli Miraj Kupwad City Municipal Corporation</div>
          <h2 style={{ margin: '1px 0 0', fontSize: '0.9rem', color: '#0f5fa8' }}>महिला व बाल कल्याण विभाग - एकल महिला नोंदणी अर्ज</h2>
          <div style={{ marginTop: 2, fontSize: '0.72rem', color: '#5e7388' }}>अर्जदार: {applicantName}</div>
        </div>
      </div>
      <div style={{ textAlign: 'right', fontSize: '0.68rem', color: '#18324a', minWidth: 160 }}>
        <div><strong>नोंदणी क्र.:</strong> {registrationNo}</div>
        <div><strong>स्थिती:</strong> {status}</div>
        <div><strong>सादर दिनांक:</strong> {submittedAt}</div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ marginBottom: 8, pageBreakInside: 'avoid' }}>
      <h3 style={{ margin: 0, background: '#f0f6fd', border: '1px solid #dae8f6', color: '#0f5fa8', fontSize: '0.79rem', padding: '4px 6px' }}>{title}</h3>
      <div style={{ border: '1px solid #e6edf5', borderTop: 'none', padding: '4px 6px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 8px' }}>{children}</div>
    </section>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ border: '1px solid #e7eef6', borderRadius: 4, padding: '4px 6px', breakInside: 'avoid' }}>
      <div style={{ color: '#4b5f72', fontSize: '0.68rem', lineHeight: 1.2 }}>{label}</div>
      <div style={{ color: '#102235', fontSize: '0.76rem', fontWeight: 600, lineHeight: 1.25, marginTop: 1 }}>{value || '—'}</div>
    </div>
  )
}

const reportStyle: CSSProperties = {
  width: '194mm',
  minHeight: '297mm',
  margin: '0 auto',
  background: '#fff',
  color: '#102235',
  boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
  padding: '8mm',
  boxSizing: 'border-box',
}
