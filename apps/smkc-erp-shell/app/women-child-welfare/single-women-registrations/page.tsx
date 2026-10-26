'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { DEPARTMENTS } from '@smkc/types'
import DeptSidebar from '@/app/components/DeptSidebar'
import ErpPopup from '@/app/components/ErpPopup'
import {
  deleteSWRRegistration,
  getSWRRegistration,
  searchSWRRegistrations,
  updateSWRRegistrationStatus,
} from '../single-women-registration/services/api'

type PopupTone = 'success' | 'error' | 'info' | 'warning' | 'confirm'

type StatusKey = 'ALL' | 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'DUPLICATE' | 'CANCELLED'

type RegistrationRow = Record<string, unknown>

const PAGE_SIZE = 20

const STATUS_TABS: Array<{ key: StatusKey; label: string }> = [
  { key: 'ALL', label: 'सर्व' },
  { key: 'SUBMITTED', label: 'नवीन' },
  { key: 'UNDER_REVIEW', label: 'आढाव्याधीन' },
  { key: 'APPROVED', label: 'मंजूर' },
  { key: 'REJECTED', label: 'नाकारले' },
  { key: 'DUPLICATE', label: 'डुप्लिकेट' },
]

const STATUS_META: Record<string, { label: string; bg: string; fg: string }> = {
  DRAFT: { label: 'ड्राफ्ट', bg: '#6c757d', fg: '#fff' },
  SUBMITTED: { label: 'नवीन', bg: '#0f5fa8', fg: '#fff' },
  UNDER_REVIEW: { label: 'आढाव्याधीन', bg: '#d97706', fg: '#fff' },
  APPROVED: { label: 'मंजूर', bg: '#117a5d', fg: '#fff' },
  REJECTED: { label: 'नाकारले', bg: '#c63b31', fg: '#fff' },
  DUPLICATE: { label: 'डुप्लिकेट', bg: '#7c3aed', fg: '#fff' },
  CANCELLED: { label: 'रद्द', bg: '#6c757d', fg: '#fff' },
}

const DOCUMENT_CHECKLIST_ITEMS: Array<{
  key: string
  label: string
  fileKey: string
  documentCode: string
}> = [
  { key: 'singleWomanProof', label: 'एकल महिला असल्याचा वैध पुरावा', fileKey: 'singleWomanProofFileName', documentCode: 'SWR_SINGLE_WOMAN_PROOF' },
  { key: 'aadhaarCopy', label: 'आधार कार्डची प्रत', fileKey: 'aadhaarCopyFileName', documentCode: 'SWR_AADHAAR_COPY' },
  { key: 'rationCopy', label: 'रेशन कार्डची प्रत', fileKey: 'rationCopyFileName', documentCode: 'SWR_RATION_COPY' },
  { key: 'voterCopy', label: 'मतदार ओळखपत्राची प्रत', fileKey: 'voterCopyFileName', documentCode: 'SWR_VOTER_COPY' },
  { key: 'bankPassbookOrCheque', label: 'बँक पासबुक / रद्द केलेला धनादेश', fileKey: 'bankPassbookFileName', documentCode: 'SWR_BANK_PASSBOOK' },
  { key: 'incomeCertificate', label: 'उत्पन्नाचा दाखला (लागू असल्यास)', fileKey: 'incomeCertificateFileName', documentCode: 'SWR_INCOME_CERTIFICATE' },
  { key: 'disabilityCertificate', label: 'दिव्यांगत्व प्रमाणपत्र (लागू असल्यास)', fileKey: 'disabilityCertificateFileName', documentCode: 'SWR_DISABILITY_CERTIFICATE' },
  { key: 'other', label: 'इतर संबंधित कागदपत्र', fileKey: 'otherDocumentFileName', documentCode: 'SWR_OTHER_DOCUMENT' },
]

function docDownloadUrl(registrationNo: string, documentCode: string, fileName: string): string {
  return `/api/women-child-welfare/single-women/documents/download?registrationNumber=${encodeURIComponent(registrationNo)}&documentCode=${encodeURIComponent(documentCode)}&fileName=${encodeURIComponent(fileName)}`
}

function normalizeRow(item: unknown): RegistrationRow {
  const row = item as Record<string, unknown>
  const normalized: RegistrationRow = {}
  for (const k of Object.keys(row)) normalized[k.toUpperCase()] = row[k]
  return normalized
}

function getRowsFromResponse(data: unknown): RegistrationRow[] {
  if (!data) return []
  if (Array.isArray(data)) return data.map(normalizeRow)
  const obj = data as Record<string, unknown>
  const arrayKey = Object.keys(obj).find((k) => Array.isArray(obj[k]))
  if (!arrayKey) return []
  return (obj[arrayKey] as unknown[]).map(normalizeRow)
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

function getRawByKeys(row: RegistrationRow, keys: string[]): unknown {
  for (const key of keys) {
    const value = row[key]
    if (value === null || value === undefined) continue
    if (typeof value === 'string' && value.trim().length === 0) continue
    return value
  }
  return undefined
}

function regId(row: RegistrationRow): string {
  return getByKeys(row, ['REG_ID', 'ID'])
}

function regNo(row: RegistrationRow): string {
  return getByKeys(row, ['REGISTRATION_NUMBER', 'REGISTRATION_NO', 'REG_NUMBER', 'REG_NO'])
}

function fullName(row: RegistrationRow): string {
  return getByKeys(row, ['FULL_NAME', 'NAME'])
}

function mobile(row: RegistrationRow): string {
  return getByKeys(row, ['MOBILE_NUMBER', 'MOBILE'])
}

function aadhaar(row: RegistrationRow): string {
  return getByKeys(row, ['AADHAAR_NUMBER', 'AADHAAR'])
}

function status(row: RegistrationRow): string {
  return getByKeys(row, ['STATUS']) || 'DRAFT'
}

function createdAt(row: RegistrationRow): string {
  return getByKeys(row, ['CREATED_AT', 'CREATED_DATE', 'ENTRY_DATE'])
}

function mode(row: RegistrationRow): string {
  return getByKeys(row, ['APPLICATION_MODE']) || 'ONLINE'
}

function formatDate(v: string): string {
  if (!v) return '—'
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return v
  return d.toLocaleDateString('mr-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

function maskAadhaar(v: string): string {
  if (!v || v.length < 4) return '—'
  return `XXXX-XXXX-${v.slice(-4)}`
}

function canTransition(current: string, target: string): boolean {
  const s = (current || '').toUpperCase()
  if (target === 'CANCELLED') return s !== 'CANCELLED'
  if (target === 'UNDER_REVIEW') return s === 'SUBMITTED' || s === 'DRAFT'
  if (target === 'APPROVED' || target === 'REJECTED' || target === 'DUPLICATE') {
    return s === 'SUBMITTED' || s === 'UNDER_REVIEW'
  }
  return false
}

function statusBadge(value: string) {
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

function parseOtherInfo(raw: unknown): Record<string, unknown> {
  if (!raw) return {}
  const docKeys = [
    'singleWomanProof',
    'aadhaarCopy',
    'rationCopy',
    'voterCopy',
    'bankPassbookOrCheque',
    'incomeCertificate',
    'disabilityCertificate',
    'other',
  ]
  const fileKeys = [
    'singleWomanProofFileName',
    'aadhaarCopyFileName',
    'rationCopyFileName',
    'voterCopyFileName',
    'bankPassbookFileName',
    'incomeCertificateFileName',
    'disabilityCertificateFileName',
    'otherDocumentFileName',
  ]

  const normalizeDocuments = (obj: Record<string, unknown>): Record<string, unknown> => {
    const normalized = { ...obj }
    const existingDocs = (normalized.documents as Record<string, unknown> | undefined) || {}
    const docs: Record<string, unknown> = { ...existingDocs }
    const topLevelFiles = (normalized.files as Record<string, unknown> | undefined) || {}
    const existingFiles = {
      ...topLevelFiles,
      ...((docs.files as Record<string, unknown> | undefined) || {}),
    }
    const files: Record<string, unknown> = { ...existingFiles }

    for (const key of docKeys) {
      if (typeof docs[key] !== 'boolean' && typeof normalized[key] === 'boolean') {
        docs[key] = normalized[key]
      }
    }

    for (const key of fileKeys) {
      const topLevelValue = normalized[key]
      if (!files[key] && typeof topLevelValue === 'string' && topLevelValue.trim()) {
        files[key] = topLevelValue
      }
    }

    if (!docs.otherText && typeof normalized.otherText === 'string' && normalized.otherText.trim()) {
      docs.otherText = normalized.otherText
    }

    if (Object.keys(files).length > 0) docs.files = files
    if (Object.keys(docs).length > 0) normalized.documents = docs
    return normalized
  }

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
    if (Object.keys(compactProfile).length === 0 && Object.keys(compactDetails).length === 0) {
      return normalizeDocuments(obj)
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

    return normalizeDocuments({
      ...obj,
      profile: {
        ...((obj.profile as Record<string, unknown> | undefined) || {}),
        fullAddress: compactProfile.a,
        pinCode: compactProfile.p,
        cityAreaPrabhag: compactProfile.c,
        officePrabhag: compactProfile.o,
      },
      details: {
        ...((obj.details as Record<string, unknown> | undefined) || {}),
        ...expandedDetails,
      },
      documents: {
        ...((obj.documents as Record<string, unknown> | undefined) || {}),
        ...expandedDocuments,
      },
    })
  }
  if (typeof raw === 'object') return expandCompact(raw as Record<string, unknown>)

  const text = String(raw)
  try {
    return expandCompact(JSON.parse(text) as Record<string, unknown>)
  } catch {
    const result: Record<string, unknown> = {}

    const docs: Record<string, unknown> = {}
    for (const key of docKeys) {
      const match = text.match(new RegExp(`"${key}"\\s*:\\s*(true|false)`, 'i'))
      if (match) docs[key] = match[1].toLowerCase() === 'true'
    }

    const files: Record<string, unknown> = {}
    for (const key of fileKeys) {
      const match = text.match(new RegExp(`"${key}"\\s*:\\s*"([^\"]*)"`, 'i'))
      if (match && match[1]) files[key] = match[1]
    }

    if (Object.keys(docs).length > 0 || Object.keys(files).length > 0) {
      docs.files = files
      result.documents = docs
    }

    const profile: Record<string, unknown> = {}
    const setFromJsonText = (field: string, key: string) => {
      const match = text.match(new RegExp(`"${field}"\\s*:\\s*"([^\"]*)"`, 'i'))
      if (match && match[1]) profile[key] = match[1]
    }
    const setFromJsonTextToResult = (field: string, key: string) => {
      const match = text.match(new RegExp(`"${field}"\\s*:\\s*"([^\"]*)"`, 'i'))
      if (match && match[1]) result[key] = match[1]
    }

    setFromJsonText('fullAddress', 'fullAddress')
    setFromJsonText('pinCode', 'pinCode')
    setFromJsonText('cityAreaPrabhag', 'cityAreaPrabhag')
    setFromJsonText('officePrabhag', 'officePrabhag')
    if (Object.keys(profile).length > 0) result.profile = profile

    setFromJsonTextToResult('bankName', 'bankName')
    setFromJsonTextToResult('branchName', 'branchName')
    setFromJsonTextToResult('accountNumber', 'accountNumber')
    setFromJsonTextToResult('ifscCode', 'ifscCode')
    setFromJsonTextToResult('otherText', 'otherText')

    return normalizeDocuments(result)
  }
}

function extractDocumentsFromRawOtherInfo(raw: unknown): Record<string, unknown> {
  if (!raw) return {}

  const docKeys = [
    'singleWomanProof',
    'aadhaarCopy',
    'rationCopy',
    'voterCopy',
    'bankPassbookOrCheque',
    'incomeCertificate',
    'disabilityCertificate',
    'other',
  ]
  const fileKeys = [
    'singleWomanProofFileName',
    'aadhaarCopyFileName',
    'rationCopyFileName',
    'voterCopyFileName',
    'bankPassbookFileName',
    'incomeCertificateFileName',
    'disabilityCertificateFileName',
    'otherDocumentFileName',
  ]

  const text = typeof raw === 'string' ? raw : JSON.stringify(raw)
  if (!text) return {}

  const docs: Record<string, unknown> = {}
  const files: Record<string, unknown> = {}

  for (const key of docKeys) {
    const match = text.match(new RegExp(`"${key}"\\s*:\\s*(true|false)`, 'i'))
    if (match) docs[key] = match[1].toLowerCase() === 'true'
  }

  for (const key of fileKeys) {
    const match = text.match(new RegExp(`"${key}"\\s*:\\s*"([^\"]*)"`, 'i'))
    if (match && match[1]) files[key] = match[1]
  }

  if (Object.keys(files).length > 0) docs.files = files
  return docs
}

function extractFieldsFromRawOtherInfo(raw: unknown): Record<string, unknown> {
  if (!raw) return {}
  const text = typeof raw === 'string' ? raw : JSON.stringify(raw)
  if (!text) return {}

  const result: Record<string, unknown> = {}
  const scalarKeys = [
    'fullAddress',
    'pinCode',
    'cityAreaPrabhag',
    'officePrabhag',
    'email',
    'rationCardType',
    'livelihoodSource',
    'isDivyangSingleWoman',
    'residenceType',
    'landStatus',
    'landAreaAcre',
    'familyMemberCount',
    'isBpl',
    'womanMonthlyIncome',
    'singleWomanType',
    'familyAnnualIncome',
    'currentOccupation',
    'bankName',
    'branchName',
    'accountNumber',
    'ifscCode',
    'accountHolderName',
    'majorNeedSupport',
    'declarationPlace',
    'declarationDate',
    'applicantSignatureName',
    'govtSchemeName',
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

  const requiredSupport = parseStringArray('requiredSupport')
  if (requiredSupport.length > 0) result.requiredSupport = requiredSupport

  return result
}

function buildAddressFallback(row: RegistrationRow): string {
  const fullAddress = getByKeys(row, ['FULL_ADDRESS', 'ADDRESS'])
  if (fullAddress) return fullAddress

  const parts = [
    getByKeys(row, ['VILLAGE']),
    getByKeys(row, ['WARD']),
    getByKeys(row, ['DISTRICT']),
  ].map((part) => String(part || '').trim()).filter(Boolean)

  return parts.length > 0 ? parts.join(', ') : '—'
}

export default function SingleWomenRegistrationManagementPage() {
  const dept = DEPARTMENTS.find((d) => d.key === 'women-child-welfare')!

  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [loading, setLoading] = useState(true)
  const [rows, setRows] = useState<RegistrationRow[]>([])
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusKey>('ALL')
  const [page, setPage] = useState(1)

  const [popup, setPopup] = useState<{ open: boolean; tone: PopupTone; title: string; description: string }>({
    open: false,
    tone: 'info',
    title: '',
    description: '',
  })

  const [detailsOpen, setDetailsOpen] = useState(false)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsData, setDetailsData] = useState<RegistrationRow | null>(null)
  const [detailsExtra, setDetailsExtra] = useState<Record<string, unknown>>({})

  const [statusModal, setStatusModal] = useState<{
    open: boolean
    identifier: string
    displayNo: string
    currentStatus: string
    nextStatus: string
    remarks: string
  }>({
    open: false,
    identifier: '',
    displayNo: '',
    currentStatus: '',
    nextStatus: '',
    remarks: '',
  })
  const [statusSubmitting, setStatusSubmitting] = useState(false)
  const [deleteModal, setDeleteModal] = useState<{
    open: boolean
    identifier: string
    displayNo: string
    remarks: string
  }>({ open: false, identifier: '', displayNo: '', remarks: '' })
  const [deleteSubmitting, setDeleteSubmitting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const res = await searchSWRRegistrations({
      q: query,
      status: statusFilter,
      applicationMode: 'ALL',
    })

    if (res.success) {
      setRows(getRowsFromResponse(res.data))
    } else {
      setRows([])
      setPopup({
        open: true,
        tone: 'error',
        title: 'माहिती लोड करता आली नाही',
        description: res.message || 'नोंदण्या मिळवताना त्रुटी आली.',
      })
    }
    setLoading(false)
  }, [query, statusFilter])

  useEffect(() => {
    load()
  }, [load])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((r) => {
      const values = [regNo(r), fullName(r), mobile(r), aadhaar(r), status(r)]
      return values.some((v) => v.toLowerCase().includes(q))
    })
  }, [rows, query])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pagedRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  useEffect(() => {
    if (page > totalPages) setPage(1)
  }, [page, totalPages])

  const openDetails = async (row: RegistrationRow) => {
    const identifier = regId(row) || regNo(row)
    if (!identifier) {
      setPopup({ open: true, tone: 'warning', title: 'ID सापडला नाही', description: 'नोंदणी उघडता आली नाही.' })
      return
    }
    setDetailsOpen(true)
    setDetailsLoading(true)
    setDetailsData(null)
    setDetailsExtra({})

    const res = await getSWRRegistration(identifier)
    if (!res.success) {
      setDetailsLoading(false)
      setPopup({ open: true, tone: 'error', title: 'तपशील मिळाले नाहीत', description: res.message || 'कृपया पुन्हा प्रयत्न करा.' })
      return
    }

    const data = res.data as Record<string, unknown>
    const normalized = normalizeRow(data)
    const rawOtherInfo = getRawByKeys(normalized, ['OTHER_INFO', 'OTHERINFO', 'other_info', 'otherInfo'])
    const parsedOtherInfo = parseOtherInfo(rawOtherInfo)
    const profile = parseOtherInfo(parsedOtherInfo.profile)
    const details = parseOtherInfo(parsedOtherInfo.details)
    const documentsFromParsed = ((parsedOtherInfo.documents as Record<string, unknown> | undefined) || {})
    const rawDocumentFallback = extractDocumentsFromRawOtherInfo(rawOtherInfo)
    const rawFieldFallback = extractFieldsFromRawOtherInfo(rawOtherInfo)
    const parsedFiles = (documentsFromParsed.files as Record<string, unknown> | undefined) || {}
    const fallbackFiles = (rawDocumentFallback.files as Record<string, unknown> | undefined) || {}
    const documents = {
      ...rawDocumentFallback,
      ...documentsFromParsed,
      files: {
        ...fallbackFiles,
        ...parsedFiles,
      },
    }
    setDetailsData(normalized)
    setDetailsExtra({
      ...rawFieldFallback,
      ...parsedOtherInfo,
      ...profile,
      ...details,
      documents,
    })
    setDetailsLoading(false)
  }

  const openStatusModal = (row: RegistrationRow, nextStatus: string) => {
    const identifier = regId(row) || regNo(row)
    if (!identifier) {
      setPopup({ open: true, tone: 'warning', title: 'ID सापडला नाही', description: 'स्थिती अपडेट करता आली नाही.' })
      return
    }

    const current = status(row)
    if (!canTransition(current, nextStatus)) {
      setPopup({
        open: true,
        tone: 'info',
        title: 'स्थिती बदल मान्य नाही',
        description: `सध्याच्या '${current}' स्थितीतून '${nextStatus}' करता येत नाही.`,
      })
      return
    }

    setStatusModal({
      open: true,
      identifier,
      displayNo: regNo(row),
      currentStatus: current,
      nextStatus,
      remarks: '',
    })
  }

  const submitStatusChange = async () => {
    if (!statusModal.identifier) return
    const needsRemarks = statusModal.nextStatus === 'REJECTED' || statusModal.nextStatus === 'DUPLICATE'
    if (needsRemarks && statusModal.remarks.trim().length < 10) {
      setPopup({ open: true, tone: 'warning', title: 'शेरा आवश्यक', description: 'किमान 10 अक्षरांचा शेरा द्या.' })
      return
    }

    setStatusSubmitting(true)
    const res = await updateSWRRegistrationStatus(
      statusModal.identifier,
      statusModal.nextStatus,
      statusModal.remarks.trim()
    )
    setStatusSubmitting(false)

    if (res.success) {
      setStatusModal({ open: false, identifier: '', displayNo: '', currentStatus: '', nextStatus: '', remarks: '' })
      setPopup({ open: true, tone: 'success', title: 'स्थिती अद्ययावत', description: 'नोंदणी स्थिती यशस्वीपणे अपडेट झाली.' })
      await load()
      return
    }

    setPopup({ open: true, tone: 'error', title: 'स्थिती अपडेट अयशस्वी', description: res.message || 'कृपया पुन्हा प्रयत्न करा.' })
  }

  const openDeleteModal = (row: RegistrationRow) => {
    const identifier = regId(row) || regNo(row)
    if (!identifier) {
      setPopup({ open: true, tone: 'warning', title: 'ID सापडला नाही', description: 'Delete करता आले नाही.' })
      return
    }

    setDeleteModal({
      open: true,
      identifier,
      displayNo: regNo(row),
      remarks: '',
    })
  }

  const submitDelete = async () => {
    if (deleteModal.remarks.trim().length < 10) {
      setPopup({ open: true, tone: 'warning', title: 'शेरा आवश्यक', description: 'Delete साठी किमान 10 अक्षरांचा शेरा द्या.' })
      return
    }

    setDeleteSubmitting(true)
    const res = await deleteSWRRegistration(deleteModal.identifier, deleteModal.remarks.trim())
    setDeleteSubmitting(false)

    if (!res.success) {
      setPopup({ open: true, tone: 'error', title: 'Delete अयशस्वी', description: res.message || 'नोंदणी कायमची delete करता आली नाही.' })
      return
    }

    setDeleteModal({ open: false, identifier: '', displayNo: '', remarks: '' })
    setPopup({ open: true, tone: 'success', title: 'नोंदणी कायमची हटवली', description: 'Delete action पूर्ण झाली. नोंदणी डेटाबेसमधून permanently delete केली आहे.' })
    await load()
  }

  const exportCsv = () => {
    const headers = ['Registration No', 'Full Name', 'Mobile', 'Aadhaar (Masked)', 'Status', 'Mode', 'Created At']
    const lines = filtered.map((r) => [
      regNo(r),
      fullName(r),
      mobile(r),
      maskAadhaar(aadhaar(r)),
      status(r),
      mode(r),
      createdAt(r),
    ])

    const csv = [headers, ...lines]
      .map((row) => row.map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`).join(','))
      .join('\n')

    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `single-women-registrations-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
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
          </div>

          <div className="dash-dept-header">
            <div>
              <h2 className="dash-title mb-1">एकल महिला नोंदणी व्यवस्थापन</h2>
              <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>
                विभागीय वापरासाठी नोंदणी शोधा, तपशील पहा आणि कार्यप्रवाह स्थिती अपडेट करा.
              </p>
            </div>
            <div className="d-flex gap-2 flex-wrap">
              <Link href="/women-child-welfare/single-women-registration" className="btn btn-outline-primary btn-sm">
                <i className="bi bi-plus-circle me-1" />नवीन नोंदणी
              </Link>
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={exportCsv}>
                <i className="bi bi-download me-1" />CSV
              </button>
            </div>
          </div>

          <div className="dash-filters mt-3">
            <div className="dash-filter-group" style={{ minWidth: 240 }}>
              <label className="dash-filter-label">शोध</label>
              <input
                className="dash-filter-input"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPage(1)
                }}
                placeholder="नोंदणी क्र. / नाव / मोबाईल"
              />
            </div>

            <div className="dash-filter-group" style={{ minWidth: 220 }}>
              <label className="dash-filter-label">स्थिती</label>
              <select
                className="dash-filter-input"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as StatusKey)
                  setPage(1)
                }}
              >
                {STATUS_TABS.map((s) => (
                  <option key={s.key} value={s.key}>{s.label}</option>
                ))}
              </select>
            </div>

            <div className="dash-filter-group" style={{ alignSelf: 'end' }}>
              <button type="button" className="dash-filter-btn-apply" onClick={load}>
                <i className="bi bi-arrow-repeat me-1" />Refresh
              </button>
            </div>
          </div>

          <section className="dash-data-section mt-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h3 className="h6 mb-0">नोंदणी यादी</h3>
              <span className="text-muted" style={{ fontSize: '0.82rem' }}>एकूण: {filtered.length}</span>
            </div>

            {loading ? (
              <div className="text-center py-5 text-muted">
                <span className="spinner-border spinner-border-sm me-2" />माहिती लोड होत आहे...
              </div>
            ) : pagedRows.length === 0 ? (
              <div className="text-center py-5 text-muted">नोंदणी उपलब्ध नाही.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>नोंदणी क्र.</th>
                      <th>नाव</th>
                      <th>मोबाईल</th>
                      <th>आधार</th>
                      <th>स्थिती</th>
                      <th>मोड</th>
                      <th>दिनांक</th>
                      <th className="text-end">कारवाई</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedRows.map((row, idx) => (
                      <tr key={`${regNo(row) || regId(row) || idx}`}>
                        <td className="fw-semibold">{regNo(row) || '—'}</td>
                        <td>{fullName(row) || '—'}</td>
                        <td>{mobile(row) || '—'}</td>
                        <td>{maskAadhaar(aadhaar(row))}</td>
                        <td>{statusBadge(status(row))}</td>
                        <td>{mode(row) || '—'}</td>
                        <td>{formatDate(createdAt(row))}</td>
                        <td>
                          <div className="d-flex gap-1 justify-content-end flex-wrap">
                            <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => openDetails(row)}>
                              <i className="bi bi-eye" />
                            </button>
                            <Link
                              href={`/women-child-welfare/single-women-registrations/${encodeURIComponent(regId(row) || regNo(row))}/edit`}
                              className="btn btn-sm btn-outline-secondary"
                              title="Edit"
                            >
                              <i className="bi bi-pencil" />
                            </Link>
                            <Link
                              href={`/women-child-welfare/single-women-registrations/${encodeURIComponent(regId(row) || regNo(row))}/print?download=1`}
                              className="btn btn-sm btn-primary"
                              title="Print / PDF"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <i className="bi bi-download" />
                            </Link>
                            <button type="button" className="btn btn-sm btn-outline-warning" onClick={() => openStatusModal(row, 'UNDER_REVIEW')}>
                              <i className="bi bi-hourglass-split" />
                            </button>
                            <button type="button" className="btn btn-sm btn-outline-success" onClick={() => openStatusModal(row, 'APPROVED')}>
                              <i className="bi bi-check2-circle" />
                            </button>
                            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => openStatusModal(row, 'REJECTED')}>
                              <i className="bi bi-x-circle" />
                            </button>
                            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => openStatusModal(row, 'DUPLICATE')}>
                              <i className="bi bi-files" />
                            </button>
                            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => openDeleteModal(row)}>
                              <i className="bi bi-trash" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="d-flex justify-content-between align-items-center mt-3">
              <span className="text-muted" style={{ fontSize: '0.82rem' }}>
                पृष्ठ {page} / {totalPages}
              </span>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  मागील
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  पुढील
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      {detailsOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', zIndex: 1200, overflowY: 'auto', padding: '20px 14px' }} onClick={() => setDetailsOpen(false)}>
          <div style={{ maxWidth: 980, margin: '0 auto', background: '#fff', borderRadius: 14, boxShadow: '0 20px 50px rgba(0,0,0,0.25)' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 700 }}>
                एकल महिला नोंदणी तपशील {detailsData ? `- ${regNo(detailsData)}` : ''}
              </h4>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setDetailsOpen(false)}>
                बंद करा
              </button>
            </div>
            <div style={{ padding: 16 }}>
              {detailsLoading ? (
                <div className="text-center py-4 text-muted"><span className="spinner-border spinner-border-sm me-2" />तपशील लोड होत आहेत...</div>
              ) : !detailsData ? (
                <div className="text-center py-4 text-muted">तपशील उपलब्ध नाही.</div>
              ) : (
                <div className="row g-3">
                  <div className="col-md-4"><strong>नोंदणी क्र.:</strong> {regNo(detailsData) || '—'}</div>
                  <div className="col-md-4"><strong>नाव:</strong> {fullName(detailsData) || '—'}</div>
                  <div className="col-md-4"><strong>स्थिती:</strong> {statusBadge(status(detailsData))}</div>
                  <div className="col-md-4"><strong>मोबाईल:</strong> {mobile(detailsData) || '—'}</div>
                  <div className="col-md-4"><strong>आधार:</strong> {maskAadhaar(aadhaar(detailsData))}</div>
                  <div className="col-md-4"><strong>दिनांक:</strong> {formatDate(createdAt(detailsData))}</div>

                  <div className="col-12"><hr className="my-1" /></div>

                  <div className="col-md-6">
                    <div className="small text-muted mb-1">पत्ता</div>
                    <div>{String(detailsExtra.fullAddress || buildAddressFallback(detailsData))}</div>
                  </div>
                  <div className="col-md-3">
                    <div className="small text-muted mb-1">शहर/प्रभाग</div>
                    <div>{String(detailsExtra.cityAreaPrabhag || getByKeys(detailsData, ['VILLAGE', 'WARD']) || '—')}</div>
                  </div>
                  <div className="col-md-3">
                    <div className="small text-muted mb-1">पिनकोड</div>
                    <div>{String(detailsExtra.pinCode || getByKeys(detailsData, ['PINCODE', 'PIN_CODE']) || 'उपलब्ध नाही')}</div>
                  </div>

                  <div className="col-md-4">
                    <div className="small text-muted mb-1">एकल महिला प्रकार</div>
                    <div>{String(detailsExtra.singleWomanType || getByKeys(detailsData, ['WOMEN_CATEGORY']) || '—')}</div>
                  </div>
                  <div className="col-md-4">
                    <div className="small text-muted mb-1">कुटुंब वार्षिक उत्पन्न</div>
                    <div>{String(detailsExtra.familyAnnualIncome || getByKeys(detailsData, ['ANNUAL_INCOME']) || '—')}</div>
                  </div>
                  <div className="col-md-4">
                    <div className="small text-muted mb-1">व्यवसाय</div>
                    <div>{String(detailsExtra.currentOccupation || getByKeys(detailsData, ['OCCUPATION']) || '—')}</div>
                  </div>
                  <div className="col-md-4">
                    <div className="small text-muted mb-1">कुटुंब सदस्य</div>
                    <div>{String(detailsExtra.familyMemberCount || getByKeys(detailsData, ['FAMILY_MEMBER_COUNT']) || 'उपलब्ध नाही')}</div>
                  </div>

                  <div className="col-md-6">
                    <div className="small text-muted mb-1">बँक</div>
                    <div>{String(detailsExtra.bankName || getByKeys(detailsData, ['BANK_NAME', 'BANK']) || 'उपलब्ध नाही')} / {String(detailsExtra.branchName || getByKeys(detailsData, ['BRANCH_NAME', 'BRANCH']) || 'उपलब्ध नाही')}</div>
                  </div>
                  <div className="col-md-6">
                    <div className="small text-muted mb-1">खाते / IFSC</div>
                    <div>{String(detailsExtra.accountNumber || getByKeys(detailsData, ['ACCOUNT_NUMBER']) || 'उपलब्ध नाही')} / {String(detailsExtra.ifscCode || getByKeys(detailsData, ['IFSC_CODE']) || 'उपलब्ध नाही')}</div>
                  </div>

                  <div className="col-12">
                    <div className="small text-muted mb-1">योजना / सहाय्य</div>
                    <div>
                      {Array.isArray(detailsExtra.requiredSupport)
                        ? (detailsExtra.requiredSupport as unknown[]).join(', ') || '—'
                        : '—'}
                    </div>
                  </div>

                  <div className="col-12"><hr className="my-1" /></div>

                  <div className="col-12">
                    <div className="small text-muted mb-2">अपलोड केलेली कागदपत्रे (चेकलिस्ट)</div>
                    <div className="row g-2">
                      {DOCUMENT_CHECKLIST_ITEMS.map((item) => {
                        const docsFromExtra = (detailsExtra.documents || {}) as Record<string, unknown>
                        const rawOtherInfo = getRawByKeys(detailsData as unknown as RegistrationRow, ['OTHER_INFO', 'OTHERINFO', 'other_info', 'otherInfo'])
                        const docsFromRaw = extractDocumentsFromRawOtherInfo(rawOtherInfo)
                        const filesFromExtra = ((docsFromExtra.files || {}) as Record<string, unknown>)
                        const filesFromRaw = ((docsFromRaw.files || {}) as Record<string, unknown>)
                        const docs = {
                          ...docsFromRaw,
                          ...docsFromExtra,
                          files: {
                            ...filesFromRaw,
                            ...filesFromExtra,
                          },
                        }
                        const docsRecord = docs as Record<string, unknown>
                        const files = (docs.files as Record<string, unknown>) || {}
                        const fileAliases: Record<string, string[]> = {
                          singleWomanProofFileName: ['singleWomanProofFilename', 'singleWomanProofFile', 'swp'],
                          aadhaarCopyFileName: ['aadharCopyFileName', 'aadhaarCopyFilename', 'aadhaarCopyFile', 'aad'],
                          rationCopyFileName: ['rationCardCopyFileName', 'rationCopyFilename', 'rationCopyFile', 'rat'],
                          voterCopyFileName: ['voterIdCopyFileName', 'voterCopyFilename', 'voterCopyFile', 'vot'],
                          bankPassbookFileName: ['bankPassbookOrChequeFileName', 'bankPassbookFilename', 'bankPassbookFile', 'bnk'],
                          incomeCertificateFileName: ['incomeCertificateFilename', 'incomeCertificateFile', 'inc'],
                          disabilityCertificateFileName: ['divyangCertificateFileName', 'disabilityCertificateFilename', 'disabilityCertificateFile', 'dis'],
                          otherDocumentFileName: ['otherFileName', 'otherDocumentFilename', 'otherDocumentFile', 'oth'],
                        }
                        const aliases = fileAliases[item.fileKey] || []
                        const fileCandidates: unknown[] = [
                          files[item.fileKey],
                          ...aliases.map((k) => files[k]),
                          docsRecord[item.fileKey],
                          ...aliases.map((k) => docsRecord[k]),
                        ]
                        const fileName = (() => {
                          for (const candidate of fileCandidates) {
                            if (typeof candidate === 'string' && candidate.trim()) return candidate.trim()
                          }
                          return ''
                        })()
                        const checked = Boolean(docsRecord[item.key]) || Boolean(fileName)
                        return (
                          <div className="col-md-6" key={item.key}>
                            <div className="d-flex align-items-start gap-2">
                              <span style={{
                                width: 18,
                                display: 'inline-flex',
                                justifyContent: 'center',
                                color: checked ? '#117a5d' : '#9ca3af',
                                fontWeight: 700,
                              }}>
                                {checked ? '✓' : '✗'}
                              </span>
                              <div>
                                <div>{item.label}</div>
                                {fileName ? (
                                  <div className="small text-muted">फाइल: {fileName}</div>
                                ) : (
                                  <div className="small text-muted">फाइल उपलब्ध नाही</div>
                                )}
                                {fileName ? (
                                  <div className="mt-1">
                                    <a
                                      className="btn btn-sm btn-outline-primary"
                                      href={docDownloadUrl(regNo(detailsData) || regId(detailsData), item.documentCode, fileName)}
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      <i className="bi bi-download me-1" />डाउनलोड
                                    </a>
                                  </div>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                    {String(((detailsExtra.documents || {}) as Record<string, unknown>).otherText || '').trim() && (
                      <div className="small text-muted mt-2">
                        इतर कागदपत्र तपशील: {String(((detailsExtra.documents || {}) as Record<string, unknown>).otherText || '')}
                      </div>
                    )}
                  </div>

                  <div className="col-12">
                    <div className="d-flex justify-content-end gap-2 pt-2 border-top">
                      <Link
                        href={`/women-child-welfare/single-women-registrations/${encodeURIComponent(regId(detailsData) || regNo(detailsData))}/edit`}
                        className="btn btn-outline-primary btn-sm"
                      >
                        <i className="bi bi-pencil-square me-1" />माहिती संपादित करा
                      </Link>
                      <Link
                        href={`/women-child-welfare/single-women-registrations/${encodeURIComponent(regId(detailsData) || regNo(detailsData))}/print?download=1`}
                        className="btn btn-primary btn-sm"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <i className="bi bi-download me-1" />अर्ज डाउनलोड करा
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {statusModal.open && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', zIndex: 1250 }} onClick={() => !statusSubmitting && setStatusModal((p) => ({ ...p, open: false }))}>
          <div style={{ maxWidth: 520, margin: '8vh auto 0', background: '#fff', borderRadius: 14, padding: 16 }} onClick={(e) => e.stopPropagation()}>
            <h5 className="mb-2">स्थिती बदला</h5>
            <p className="mb-2 text-muted" style={{ fontSize: '0.88rem' }}>
              नोंदणी: <strong>{statusModal.displayNo || statusModal.identifier}</strong><br />
              {statusModal.currentStatus} {'->'} {statusModal.nextStatus}
            </p>
            <label className="form-label">शेरा {(statusModal.nextStatus === 'REJECTED' || statusModal.nextStatus === 'DUPLICATE') ? '(आवश्यक)' : '(ऐच्छिक)'}</label>
            <textarea
              className="form-control"
              rows={3}
              value={statusModal.remarks}
              onChange={(e) => setStatusModal((p) => ({ ...p, remarks: e.target.value }))}
              placeholder="स्थिती बदलाचा शेरा लिहा"
            />
            <div className="d-flex justify-content-end gap-2 mt-3">
              <button type="button" className="btn btn-outline-secondary btn-sm" disabled={statusSubmitting} onClick={() => setStatusModal((p) => ({ ...p, open: false }))}>
                रद्द करा
              </button>
              <button type="button" className="btn btn-primary btn-sm" disabled={statusSubmitting} onClick={submitStatusChange}>
                {statusSubmitting ? <><span className="spinner-border spinner-border-sm me-1" />थांबा...</> : 'जतन करा'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteModal.open && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', zIndex: 1260 }} onClick={() => !deleteSubmitting && setDeleteModal((p) => ({ ...p, open: false }))}>
          <div style={{ maxWidth: 520, margin: '10vh auto 0', background: '#fff', borderRadius: 14, padding: 16 }} onClick={(e) => e.stopPropagation()}>
            <h5 className="mb-2 text-danger">नोंदणी Permanent Delete</h5>
            <p className="mb-2 text-muted" style={{ fontSize: '0.88rem' }}>
              नोंदणी: <strong>{deleteModal.displayNo || deleteModal.identifier}</strong><br />
              ही क्रिया <strong>hard delete</strong> आहे. डेटा कायमचा हटवला जाईल.
            </p>
            <label className="form-label">Delete कारण (किमान 10 अक्षरे)</label>
            <textarea
              className="form-control"
              rows={3}
              value={deleteModal.remarks}
              onChange={(e) => setDeleteModal((p) => ({ ...p, remarks: e.target.value }))}
              placeholder="कारण लिहा"
            />
            <div className="d-flex justify-content-end gap-2 mt-3">
              <button type="button" className="btn btn-outline-secondary btn-sm" disabled={deleteSubmitting} onClick={() => setDeleteModal((p) => ({ ...p, open: false }))}>
                रद्द करा
              </button>
              <button type="button" className="btn btn-danger btn-sm" disabled={deleteSubmitting} onClick={submitDelete}>
                {deleteSubmitting ? <><span className="spinner-border spinner-border-sm me-1" />थांबा...</> : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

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
