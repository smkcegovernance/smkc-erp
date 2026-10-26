'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import Link from 'next/link'
import { DEPARTMENTS } from '@smkc/types'
import DeptSidebar from '@/app/components/DeptSidebar'
import ErpPopup from '@/app/components/ErpPopup'
import {
  listRegistrations,
  updateRegistrationStatus,
  getRegistration,
  deleteRegistration,
  updateRegistration,
} from '../services/api'
import type { RegistrationSummary, ApiResponse } from '../types/formTypes'
import { useLanguage } from '@/app/lib/i18n/LanguageContext'

// ─── Constants ─────────────────────────────────────────────────────────────

const PAGE_SIZE = 20

interface ColDef { label: string; sortKey: string | null; align?: string }
const COLUMNS: ColDef[] = [
  { label: 'नोंदणी क्र.', sortKey: 'REGISTRATION_NO' },
  { label: 'नाव', sortKey: 'NAME' },
  { label: 'मोबाइल', sortKey: null },
  { label: 'अपंगत्व %', sortKey: 'DISABILITY_PERCENTAGE', align: 'center' },
  { label: 'मोड', sortKey: null },
  { label: 'सादर दिनांक', sortKey: 'CREATED_AT' },
  { label: 'स्थिती', sortKey: 'STATUS' },
  { label: 'कारवाई', sortKey: null },
]

const STATUS_TABS = [
  { key: 'ALL',          label: 'सर्व' },
  { key: 'SUBMITTED',    label: 'नवीन' },
  { key: 'UNDER_REVIEW', label: 'आढाव्याधीन' },
  { key: 'APPROVED',     label: 'मंजूर' },
  { key: 'REJECTED',     label: 'नाकारले' },
  { key: 'DUPLICATE',    label: 'डुप्लिकेट' },
]

const STATUS_META: Record<string, { label: string; bg: string; color: string }> = {
  SUBMITTED:    { label: 'नवीन',            bg: '#0f5fa8',  color: '#fff' },
  UNDER_REVIEW: { label: 'आढाव्याधीन',     bg: '#d97706',  color: '#fff' },
  APPROVED:     { label: 'मंजूर',           bg: '#117a5d',  color: '#fff' },
  REJECTED:     { label: 'नाकारले',         bg: '#c63b31',  color: '#fff' },
  DUPLICATE:    { label: 'डुप्लिकेट',        bg: '#7c3aed',  color: '#fff' },
  CANCELLED:    { label: 'रद्द',            bg: '#6c757d',  color: '#fff' },
  DRAFT:        { label: 'ड्राफ्ट',        bg: '#6c757d',  color: '#fff' },
}

const DOC_LABELS: Record<string, string> = {
  PHOTO_DOC:            'फोटो',
  AADHAAR_DOC:          'आधार कार्ड',
  RATION_CARD_DOC:      'रेशन कार्ड',
  INCOME_CERTIFICATE_DOC:'रेशन कार्ड',
  UDID_DOC:             'UDID दस्तऐवज',
  BANK_DOC:             'बँक दस्तऐवज',
  APPLICANT_SIGNATURE:  'अर्जदाराची सही',
  SURVEYOR_SIGNATURE:   'सर्वेक्षकाची सही',
}

function normalizeDocCode(code: string): string {
  // Legacy rows may still carry INCOME_CERTIFICATE_DOC for ration-card uploads.
  return code === 'INCOME_CERTIFICATE_DOC' ? 'RATION_CARD_DOC' : code
}

const MODE_META: Record<string, { label: string; bg: string }> = {
  PUBLIC:     { label: 'सार्वजनिक',   bg: '#e8f4fd' },
  DEPARTMENT: { label: 'विभाग',       bg: '#fef3e2' },
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function fullName(r: RegistrationSummary): string {
  return [r.SURNAME, r.FIRST_NAME].filter(Boolean).join(' ')
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr).toLocaleDateString('mr-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
    })
  } catch {
    return dateStr
  }
}

function maskAadhaar(aadhaar?: string): string {
  if (!aadhaar || aadhaar.length < 4) return '—'
  return 'XXXX-XXXX-' + aadhaar.slice(-4)
}

function formatFileSize(bytes?: unknown): string {
  const n = Number(bytes)
  if (!n || isNaN(n)) return ''
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

function docDownloadUrl(registrationNo: string, docCode: string, fileName: string, inline = false): string {
  return `/api/women-child-welfare/documents/download?registrationNumber=${encodeURIComponent(registrationNo)}&documentCode=${encodeURIComponent(docCode)}&fileName=${encodeURIComponent(fileName)}&inline=${inline}`
}

/** Normalize all keys to UPPERCASE so the component always sees REGISTRATION_NO etc.
 * regardless of how the .NET CamelCasePropertyNamesContractResolver transformed them.
 */
function normalizeRow(item: unknown): RegistrationSummary {
  const row = item as Record<string, unknown>
  const normalized: Record<string, unknown> = {}
  for (const k of Object.keys(row)) {
    normalized[k.toUpperCase()] = row[k]
  }
  return normalized as unknown as RegistrationSummary
}

function extractList(res: ApiResponse): RegistrationSummary[] {
  if (!res.success || !res.data) return []
  if (Array.isArray(res.data)) return (res.data as unknown[]).map(normalizeRow)
  const obj = res.data as Record<string, unknown>
  const arrKey = Object.keys(obj).find(k => Array.isArray(obj[k]))
  return arrKey ? (obj[arrKey] as unknown[]).map(normalizeRow) : []
}

// ─── Sub-components ─────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? { label: status, bg: '#6c757d', color: '#fff' }
  return (
    <span style={{
      display: 'inline-block', padding: '3px 10px', borderRadius: 20,
      fontSize: '0.76rem', fontWeight: 600, letterSpacing: '0.02em',
      background: meta.bg, color: meta.color,
    }}>
      {meta.label}
    </span>
  )
}

function ModeBadge({ mode }: { mode: string }) {
  const meta = MODE_META[mode] ?? { label: mode, bg: '#f0f0f0' }
  return (
    <span style={{
      display: 'inline-block', padding: '2px 8px', borderRadius: 14,
      fontSize: '0.72rem', fontWeight: 500, background: meta.bg, color: '#374151',
      border: '1px solid rgba(0,0,0,0.08)',
    }}>
      {meta.label}
    </span>
  )
}

// ─── Reject Modal ────────────────────────────────────────────────────────────

interface RejectModalProps {
  target: RegistrationSummary
  onCancel: () => void
  onConfirm: (reason: string) => void
  submitting: boolean
}

function RejectModal({ target, onCancel, onConfirm, submitting }: RejectModalProps) {
  const [reason, setReason] = useState('')

  return (
    <div style={OVERLAY_STYLE} onClick={onCancel}>
      <div style={{ ...MODAL_STYLE, maxWidth: 480 }} onClick={e => e.stopPropagation()}>
        <div style={MODAL_HEADER_STYLE}>
          <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#c63b31' }}>
            <i className="bi bi-x-octagon-fill me-2" />नोंदणी नाकारा
          </h4>
          <button type="button" style={CLOSE_BTN_STYLE} onClick={onCancel} disabled={submitting}
            aria-label="बंद करा">
            <i className="bi bi-x-lg" />
          </button>
        </div>
        <div style={{ padding: '18px 22px 0' }}>
          <p style={{ margin: '0 0 6px', fontSize: '0.88rem', color: '#5e7388' }}>
            नोंदणी क्र.: <strong style={{ color: '#18324a' }}>{target.REGISTRATION_NO}</strong>
            {' — '}{fullName(target)}
          </p>
          <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: '0.9rem', color: '#18324a' }}>
            नाकारण्याचे कारण <span style={{ color: '#c63b31' }}>*</span>
          </label>
          <textarea
            value={reason}
            onChange={e => setReason(e.target.value)}
            maxLength={500}
            rows={4}
            placeholder="कारण लिहा... (किमान 10 अक्षरे आवश्यक)"
            disabled={submitting}
            style={{
              width: '100%', padding: '10px 12px', borderRadius: 10, resize: 'vertical',
              border: '1.5px solid #d5e1ea', fontSize: '0.92rem', fontFamily: 'inherit',
              color: '#18324a', outline: 'none',
            }}
          />
          <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: '#5e7388', textAlign: 'right' }}>
            {reason.length}/500
          </p>
        </div>
        <div style={{ padding: '14px 22px 18px', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onCancel}
            disabled={submitting}>
            रद्द करा
          </button>
          <button
            type="button"
            className="btn btn-sm"
            style={{ background: '#c63b31', color: '#fff', border: 'none', minWidth: 100 }}
            disabled={submitting || reason.trim().length < 10}
            onClick={() => onConfirm(reason.trim())}
          >
            {submitting
              ? <><span className="spinner-border spinner-border-sm me-1" role="status" />थांबा...</>
              : <><i className="bi bi-x-circle me-1" />नाकारा</>}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Delete Modal ───────────────────────────────────────────────────────────

interface DeleteModalProps {
  target: RegistrationSummary
  onCancel: () => void
  onConfirm: (reason: string) => void
  submitting: boolean
}

function DeleteModal({ target, onCancel, onConfirm, submitting }: DeleteModalProps) {
  const [reason, setReason] = useState('')

  return (
    <div style={OVERLAY_STYLE} onClick={onCancel}>
      <div style={{ ...MODAL_STYLE, maxWidth: 480 }} onClick={e => e.stopPropagation()}>
        <div style={MODAL_HEADER_STYLE}>
          <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#c63b31' }}>
            <i className="bi bi-trash3-fill me-2" />नोंदणी हटवा
          </h4>
          <button type="button" style={CLOSE_BTN_STYLE} onClick={onCancel} disabled={submitting}
            aria-label="बंद करा">
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <div style={{ padding: '18px 22px 0' }}>
          <p style={{ margin: '0 0 6px', fontSize: '0.88rem', color: '#5e7388' }}>
            नोंदणी क्र.: <strong style={{ color: '#18324a' }}>{target.REGISTRATION_NO}</strong>
            {' — '}{fullName(target)}
          </p>
          <p style={{ margin: '0 0 12px', fontSize: '0.82rem', color: '#7a2020', background: '#fff5f5', padding: '8px 12px', borderRadius: 8, border: '1px solid #fecaca' }}>
            <i className="bi bi-exclamation-triangle-fill me-1" />हा अर्ज हटवल्यानंतर संबंधित सर्व माहिती आणि दस्तऐवज हटवले जातील आणि अर्जदार पुन्हा नव्याने अर्ज सादर करू शकतो.
          </p>

          <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: '0.9rem', color: '#18324a' }}>
            हटवण्याचे कारण <span style={{ color: '#c63b31' }}>*</span>
          </label>
          <textarea
            value={reason}
            onChange={e => setReason(e.target.value)}
            maxLength={500}
            rows={4}
            placeholder="कारण लिहा... (किमान 10 अक्षरे आवश्यक)"
            disabled={submitting}
            style={{
              width: '100%', padding: '10px 12px', borderRadius: 10, resize: 'vertical',
              border: '1.5px solid #d5e1ea', fontSize: '0.92rem', fontFamily: 'inherit',
              color: '#18324a', outline: 'none',
            }}
          />
          <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: '#5e7388', textAlign: 'right' }}>
            {reason.length}/500
          </p>
        </div>

        <div style={{ padding: '14px 22px 18px', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onCancel} disabled={submitting}>
            रद्द करा
          </button>
          <button
            type="button"
            className="btn btn-sm"
            style={{ background: '#c63b31', color: '#fff', border: 'none', minWidth: 120 }}
            disabled={submitting || reason.trim().length < 10}
            onClick={() => onConfirm(reason.trim())}
          >
            {submitting
              ? <><span className="spinner-border spinner-border-sm me-1" role="status" />थांबा...</>
              : <><i className="bi bi-trash3 me-1" />हटवा</>}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Duplicate Approval Conflict Modal ───────────────────────────────────────

interface DuplicateApproveModalProps {
  current: RegistrationSummary
  candidates: RegistrationSummary[]
  onCancel: () => void
  onConfirm: (
    keepRegistrationNo: string,
    editedMobile: string,
    reason: string,
    otherEditedMobiles: Record<string, string>
  ) => void
  submitting: boolean
}

function DuplicateApproveModal({ current, candidates, onCancel, onConfirm, submitting }: DuplicateApproveModalProps) {
  const [selectedRegNo, setSelectedRegNo] = useState(current.REGISTRATION_NO)
  const [editedMobile, setEditedMobile] = useState(current.MOBILE_NUMBER || '')
  const [otherEditedMobiles, setOtherEditedMobiles] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      candidates
        .filter(r => r.REGISTRATION_NO !== current.REGISTRATION_NO)
        .map(r => [r.REGISTRATION_NO, r.MOBILE_NUMBER || ''])
    )
  )
  const [reason, setReason] = useState('')

  const keepTarget = candidates.find(r => r.REGISTRATION_NO === selectedRegNo) ?? current
  const otherCandidates = candidates.filter(r => r.REGISTRATION_NO !== selectedRegNo)

  useEffect(() => {
    const target = candidates.find(r => r.REGISTRATION_NO === selectedRegNo) ?? current
    setEditedMobile(target.MOBILE_NUMBER || '')
  }, [selectedRegNo, candidates, current])

  useEffect(() => {
    setOtherEditedMobiles(
      Object.fromEntries(
        candidates
          .filter(r => r.REGISTRATION_NO !== selectedRegNo)
          .map(r => [r.REGISTRATION_NO, r.MOBILE_NUMBER || ''])
      )
    )
  }, [candidates, selectedRegNo])

  const editedMobileValid = editedMobile.replace(/\D/g, '').length >= 10
  const allOtherMobilesValid = otherCandidates.every(
    r => (otherEditedMobiles[r.REGISTRATION_NO] ?? '').replace(/\D/g, '').length === 10
  )

  return (
    <div style={OVERLAY_STYLE} onClick={onCancel}>
      <div style={{ ...MODAL_STYLE, maxWidth: 620 }} onClick={e => e.stopPropagation()}>
        <div style={MODAL_HEADER_STYLE}>
          <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#5b21b6' }}>
            <i className="bi bi-people-fill me-2" />समन्वयित डुप्लिकेट रेकॉर्ड
          </h4>
          <button type="button" style={CLOSE_BTN_STYLE} onClick={onCancel} disabled={submitting}
            aria-label="बंद करा">
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <div style={{ padding: '18px 22px 0' }}>
          <p style={{ margin: '0 0 12px', fontSize: '0.9rem', color: '#5e7388' }}>
            या मोबाइल क्रमांकासोबत <strong>{candidates.length}</strong> अर्ज आहेत. कोणता अर्ज मंजूर करायचा आहे ते निवडा, निवडलेल्या अर्जाचा मोबाईल क्रमांक योग्य करा, आणि उर्वरित अर्जांचे मोबाईल क्रमांक सुधारित करा. हे कुटुंबातील वेगवेगळ्या व्यक्तींना समान मोबाइल नंबरचा त्रास टाळण्यासाठी आहे.
          </p>

          <div style={{ display: 'grid', gap: 10, marginBottom: 16 }}>
            {candidates.map((r) => {
              const isSelected = selectedRegNo === r.REGISTRATION_NO
              return (
                <button
                  key={r.REGISTRATION_NO}
                  type="button"
                  onClick={() => setSelectedRegNo(r.REGISTRATION_NO)}
                  style={{
                    width: '100%', textAlign: 'left', borderRadius: 12, border: isSelected ? '2px solid #5b21b6' : '1px solid #dfe7ef',
                    background: isSelected ? '#f5f3ff' : '#fff', padding: '12px 14px', cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong style={{ color: '#18324a' }}>{r.REGISTRATION_NO}</strong>
                    <StatusBadge status={r.STATUS} />
                  </div>
                  <div style={{ marginTop: 6, fontSize: '0.82rem', color: '#5e7388' }}>
                    {fullName(r)} • {r.MOBILE_NUMBER} • {formatDate(r.CREATED_AT)}
                  </div>
                </button>
              )
            })}
          </div>

          <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: '0.9rem', color: '#18324a' }}>
            निवडलेल्या अर्जाचा मोबाईल क्रमांक <span style={{ color: '#c63b31' }}>*</span>
          </label>
          <input
            type="text"
            value={editedMobile}
            onChange={e => setEditedMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder="10-digit mobile number"
            disabled={submitting}
            style={{
              width: '100%', padding: '10px 12px', borderRadius: 10,
              border: '1.5px solid #d5e1ea', fontSize: '0.92rem', fontFamily: 'inherit',
              color: '#18324a', outline: 'none',
            }}
          />
          {!editedMobileValid && editedMobile.length > 0 && (
            <div style={{ marginTop: 6, fontSize: '0.75rem', color: '#c63b31' }}>मोबाईल क्रमांक 10 अंकांचा असावा.</div>
          )}

          {otherCandidates.length > 0 && (
            <div style={{ marginTop: 18, display: 'grid', gap: 10 }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#18324a' }}>
                इतर अर्जांचे मोबाईल क्रमांक सुधारित करा
              </div>
              {otherCandidates.map((r) => (
                <div key={r.REGISTRATION_NO} style={{ border: '1px solid #dfe7ef', borderRadius: 10, padding: '10px 12px', background: '#f8fafc' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center', marginBottom: 8, flexWrap: 'wrap' }}>
                    <strong style={{ color: '#18324a', fontSize: '0.9rem' }}>{r.REGISTRATION_NO}</strong>
                    <span style={{ fontSize: '0.75rem', color: '#5e7388' }}>{fullName(r)}</span>
                  </div>
                  <input
                    type="text"
                    value={otherEditedMobiles[r.REGISTRATION_NO] ?? ''}
                    onChange={e =>
                      setOtherEditedMobiles(prev => ({
                        ...prev,
                        [r.REGISTRATION_NO]: e.target.value.replace(/\D/g, '').slice(0, 10),
                      }))
                    }
                    placeholder="10-digit mobile number"
                    disabled={submitting}
                    style={{
                      width: '100%', padding: '9px 10px', borderRadius: 8,
                      border: '1.5px solid #d5e1ea', fontSize: '0.9rem', fontFamily: 'inherit',
                      color: '#18324a', outline: 'none',
                    }}
                  />
                  {((otherEditedMobiles[r.REGISTRATION_NO] ?? '').replace(/\D/g, '').length > 0 &&
                    (otherEditedMobiles[r.REGISTRATION_NO] ?? '').replace(/\D/g, '').length !== 10) && (
                    <div style={{ marginTop: 6, fontSize: '0.73rem', color: '#c63b31' }}>मोबाईल क्रमांक 10 अंकांचा असावा.</div>
                  )}
                </div>
              ))}
            </div>
          )}

          <label style={{ display: 'block', marginTop: 16, marginBottom: 6, fontWeight: 600, fontSize: '0.9rem', color: '#18324a' }}>
            कारण <span style={{ color: '#c63b31' }}>*</span>
          </label>
          <textarea
            value={reason}
            onChange={e => setReason(e.target.value)}
            maxLength={500}
            rows={4}
            placeholder="डुप्लिकेट अर्ज हटवण्याचे कारण लिहा... (किमान 10 अक्षरे आवश्यक)"
            disabled={submitting}
            style={{
              width: '100%', padding: '10px 12px', borderRadius: 10, resize: 'vertical',
              border: '1.5px solid #d5e1ea', fontSize: '0.92rem', fontFamily: 'inherit',
              color: '#18324a', outline: 'none',
            }}
          />
          <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: '#5e7388', textAlign: 'right' }}>
            {reason.length}/500
          </p>

          <div style={{ marginTop: 12, padding: '10px 12px', background: '#fff7f4', border: '1px solid #fecac3', borderRadius: 10, color: '#7a2020', fontSize: '0.82rem' }}>
            <i className="bi bi-exclamation-triangle-fill me-1" />निवडलेले अर्ज मंजूर केले जाईल आणि इतर डुप्लिकेट अर्जांचे मोबाईल क्रमांक सुधारित केले जातील; ते हटवले जाणार नाहीत.
          </div>
        </div>

        <div style={{ padding: '14px 22px 18px', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onCancel} disabled={submitting}>
            रद्द करा
          </button>
          <button
            type="button"
            className="btn btn-sm"
            style={{ background: '#5b21b6', color: '#fff', border: 'none', minWidth: 180 }}
            disabled={
              submitting ||
              reason.trim().length < 10 ||
              !keepTarget ||
              !editedMobileValid ||
              !allOtherMobilesValid
            }
            onClick={() => onConfirm(keepTarget.REGISTRATION_NO, editedMobile.trim(), reason.trim(), otherEditedMobiles)}
          >
            {submitting
              ? <><span className="spinner-border spinner-border-sm me-1" role="status" />प्रक्रिया चालू...</>
              : <><i className="bi bi-check-circle me-1" />निवडलेले मंजूर करा</>}
          </button>
        </div>
      </div>
    </div>
  )
}

interface DuplicateModalProps {
  target: RegistrationSummary
  onCancel: () => void
  onConfirm: (reason: string) => void
  submitting: boolean
}

function DuplicateModal({ target, onCancel, onConfirm, submitting }: DuplicateModalProps) {
  const [reason, setReason] = useState('')
  const [step, setStep] = useState<1 | 2>(1)

  function handleNext() { if (reason.trim().length >= 5) setStep(2) }
  function handleBack() { setStep(1) }

  return (
    <div style={OVERLAY_STYLE} onClick={step === 1 ? onCancel : undefined}>
      <div style={{ ...MODAL_STYLE, maxWidth: 480 }} onClick={e => e.stopPropagation()}>
        <div style={MODAL_HEADER_STYLE}>
          <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#5b21b6' }}>
            <i className={step === 1 ? 'bi bi-files me-2' : 'bi bi-exclamation-triangle-fill me-2'} />
            {step === 1 ? 'डुप्लिकेट म्हणून चिन्हांकित करा' : 'खात्री करा'}
          </h4>
          {step === 1 && (
            <button type="button" style={CLOSE_BTN_STYLE} onClick={onCancel} disabled={submitting}
              aria-label="बंद करा">
              <i className="bi bi-x-lg" />
            </button>
          )}
        </div>

        {step === 1 ? (
          <>
            <div style={{ padding: '18px 22px 0' }}>
              <p style={{ margin: '0 0 6px', fontSize: '0.88rem', color: '#5e7388' }}>
                नोंदणी क्र.: <strong style={{ color: '#18324a' }}>{target.REGISTRATION_NO}</strong>
                {' — '}{fullName(target)}
              </p>
              <p style={{ margin: '0 0 12px', fontSize: '0.82rem', color: '#7c3aed', background: '#f5f3ff', padding: '8px 12px', borderRadius: 8, border: '1px solid #ddd6fe' }}>
                <i className="bi bi-info-circle me-1" />डुप्लिकेट म्हणून चिन्हांकित केलेले अर्ज मंजूर/नाकारले/सर्व या अहवालात दिसणार नाहीत.
              </p>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: '0.9rem', color: '#18324a' }}>
                डुप्लिकेट कारण <span style={{ color: '#5b21b6' }}>*</span>
              </label>
              <textarea
                value={reason}
                onChange={e => setReason(e.target.value)}
                maxLength={500}
                rows={3}
                placeholder="डुप्लिकेट कारण लिहा... (किमान 5 अक्षरे आवश्यक)"
                disabled={submitting}
                style={{
                  width: '100%', padding: '10px 12px', borderRadius: 10, resize: 'vertical',
                  border: '1.5px solid #d5e1ea', fontSize: '0.92rem', fontFamily: 'inherit',
                  color: '#18324a', outline: 'none',
                }}
              />
              <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: '#5e7388', textAlign: 'right' }}>
                {reason.length}/500
              </p>
            </div>
            <div style={{ padding: '14px 22px 18px', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onCancel}>
                रद्द करा
              </button>
              <button
                type="button"
                className="btn btn-sm"
                style={{ background: '#7c3aed', color: '#fff', border: 'none', minWidth: 120 }}
                disabled={reason.trim().length < 5}
                onClick={handleNext}
              >
                <i className="bi bi-arrow-right me-1" />पुढे जा
              </button>
            </div>
          </>
        ) : (
          <>
            <div style={{ padding: '18px 22px 0' }}>
              <div style={{ background: '#fff3cd', border: '1.5px solid #ffc107', borderRadius: 10, padding: '14px 16px', marginBottom: 16 }}>
                <p style={{ margin: '0 0 6px', fontWeight: 700, fontSize: '0.92rem', color: '#856404' }}>
                  <i className="bi bi-exclamation-triangle-fill me-2" />तुम्हाला खात्री आहे का?
                </p>
                <p style={{ margin: 0, fontSize: '0.84rem', color: '#856404' }}>हा अर्ज डुप्लिकेट म्हणून चिन्हांकित केला जाईल. ही क्रिया पूर्ववत करता येणार नाही.</p>
              </div>
              <p style={{ margin: '0 0 4px', fontSize: '0.82rem', color: '#5e7388' }}>
                नोंदणी क्र.: <strong style={{ color: '#18324a' }}>{target.REGISTRATION_NO}</strong>
                {' — '}{fullName(target)}
              </p>
              <div style={{ background: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: 8, padding: '10px 14px', marginTop: 10 }}>
                <p style={{ margin: '0 0 4px', fontSize: '0.75rem', fontWeight: 600, color: '#7c3aed' }}>कारण:</p>
                <p style={{ margin: 0, fontSize: '0.88rem', color: '#18324a' }}>{reason.trim()}</p>
              </div>
            </div>
            <div style={{ padding: '14px 22px 18px', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleBack} disabled={submitting}>
                <i className="bi bi-arrow-left me-1" />मागे जा
              </button>
              <button
                type="button"
                className="btn btn-sm"
                style={{ background: '#7c3aed', color: '#fff', border: 'none', minWidth: 140 }}
                disabled={submitting}
                onClick={() => onConfirm(reason.trim())}
              >
                {submitting
                  ? <><span className="spinner-border spinner-border-sm me-1" role="status" />थांबा...</>
                  : <><i className="bi bi-check-circle me-1" />होय, डुप्लिकेट चिन्हांकित करा</>}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}



// ─── Detail Modal ─────────────────────────────────────────────────────────────

interface DetailModalProps {
  summary: RegistrationSummary
  detail: ApiResponse | null
  loading: boolean
  onClose: () => void
}

function DetailModal({ summary, detail, loading, onClose }: DetailModalProps) {
  const reg = useMemo(() => {
    if (!detail?.data) return null
    const data = detail.data as Record<string, unknown>
    const rows = (data['registration'] ?? data['Registration']) as Record<string, unknown>[] | undefined
    if (!rows?.[0]) return null
    // normalize keys to uppercase
    const row: Record<string, unknown> = {}
    for (const k of Object.keys(rows[0])) row[k.toUpperCase()] = rows[0][k]
    return row
  }, [detail])

  const disabilities = useMemo(() => {
    if (!detail?.data) return []
    const data = detail.data as Record<string, unknown>
    const rows = (data['disabilities'] ?? data['Disabilities'] ?? []) as Record<string, unknown>[]
    return rows.map(r => { const n: Record<string, unknown> = {}; for (const k of Object.keys(r)) n[k.toUpperCase()] = r[k]; return n })
  }, [detail])

  const devices = useMemo(() => {
    if (!detail?.data) return []
    const data = detail.data as Record<string, unknown>
    const rows = (data['devices'] ?? data['Devices'] ?? []) as Record<string, unknown>[]
    return rows.map(r => { const n: Record<string, unknown> = {}; for (const k of Object.keys(r)) n[k.toUpperCase()] = r[k]; return n })
  }, [detail])

  const documents = useMemo(() => {
    if (!detail?.data) return []
    const data = detail.data as Record<string, unknown>
    const rows = (data['documents'] ?? data['Documents'] ?? []) as Record<string, unknown>[]
    return rows.map(r => { const n: Record<string, unknown> = {}; for (const k of Object.keys(r)) n[k.toUpperCase()] = r[k]; return n })
  }, [detail])

  const missingRequiredDocs = useMemo(() => {
    const required = [
      'UDID_DOC',
      'AADHAAR_DOC',
      'RATION_CARD_DOC',
      'BANK_DOC',
      'PHOTO_DOC',
      'APPLICANT_SIGNATURE',
    ]
    const present = new Set(documents.map(d => normalizeDocCode(String(d['DOCUMENT_CODE'] ?? ''))))
    return required.filter(code => !present.has(code))
  }, [documents])

  function field(key: string): string {
    if (!reg) return '—'
    const val = reg[key]
    return val != null && val !== '' ? String(val) : '—'
  }

  return (
    <div style={OVERLAY_STYLE} onClick={onClose}>
      <div
        style={{
          ...MODAL_STYLE,
          maxWidth: 760, maxHeight: '90vh', overflowY: 'auto',
          padding: 0,
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          padding: '18px 22px', borderBottom: '1px solid #e0eaf2',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #0f5fa8 0%, #0b457c 100%)',
          borderRadius: '16px 16px 0 0', color: '#fff',
        }}>
          <div>
            <div style={{ fontSize: '0.78rem', opacity: 0.8, marginBottom: 2 }}>
              नोंदणी तपशील
            </div>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
              {summary.REGISTRATION_NO}
            </h3>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <StatusBadge status={summary.STATUS} />
            <button type="button" style={{ ...CLOSE_BTN_STYLE, color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }}
              onClick={onClose} aria-label="बंद करा">
              <i className="bi bi-x-lg" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '20px 22px' }}>
          {loading && (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#5e7388' }}>
              <div className="spinner-border text-primary mb-3" role="status" />
              <p>तपशील लोड होत आहे...</p>
            </div>
          )}

          {!loading && !reg && (
            <p style={{ color: '#5e7388', textAlign: 'center', padding: '24px 0' }}>
              तपशील उपलब्ध नाही. कृपया पुन्हा प्रयत्न करा.
            </p>
          )}

          {!loading && reg && (
            <>
              {/* Status Remarks (for rejected) */}
              {summary.STATUS === 'REJECTED' && summary.STATUS_REMARKS && (
                <div style={{
                  padding: '12px 16px', borderRadius: 10, marginBottom: 18,
                  background: '#fff5f5', border: '1.5px solid #f5c2c7', color: '#c63b31',
                }}>
                  <strong><i className="bi bi-exclamation-triangle-fill me-2" />नाकारण्याचे कारण:</strong>
                  <p style={{ margin: '6px 0 0', color: '#7a2020' }}>{summary.STATUS_REMARKS}</p>
                </div>
              )}

              {/* Personal */}
              <DetailSection title="वैयक्तिक माहिती" icon="bi-person-fill">
                <DetailRow label="नाव" value={`${field('SURNAME')} ${field('FIRST_NAME')}`} />
                <DetailRow label="वडिलांचे नाव" value={field('FATHER_NAME')} />
                <DetailRow label="आईचे नाव" value={field('MOTHER_NAME')} />
                <DetailRow label="जन्मतारीख" value={formatDate(field('DOB'))} />
                <DetailRow label="आधार क्र." value={maskAadhaar(field('AADHAAR_NUMBER'))} />
                <DetailRow label="रेशन कार्ड क्र." value={field('RATION_CARD_NUMBER')} />
                <DetailRow label="रेशन कार्ड रंग" value={field('RATION_CARD_COLOR')} />
                <DetailRow label="मोबाइल" value={field('MOBILE_NUMBER')} />
                <DetailRow label="शिक्षण" value={field('EDUCATION')} />
                <DetailRow label="वैवाहिक स्थिती" value={field('MARITAL_STATUS')} />
              </DetailSection>

              {/* Address */}
              <DetailSection title="पत्ता व संपर्क" icon="bi-geo-alt-fill">
                <DetailRow label="पूर्ण पत्ता" value={field('FULL_ADDRESS')} wide />
                <DetailRow label="वॉर्ड" value={field('WARD_NUMBER')} />
                <DetailRow label="प्रभाग समिती" value={field('PRABHAG_SAMITI')} />
                <DetailRow label="पिनकोड" value={field('PINCODE')} />
                <DetailRow label="मतदारसंघ" value={field('CONSTITUENCY')} />
                <DetailRow label="पर्यायी फोन" value={field('ALTERNATE_PHONE')} />
              </DetailSection>

              {/* Disability */}
              <DetailSection title="अपंगत्व माहिती" icon="bi-heart-pulse-fill">
                <DetailRow label="अपंगत्व %" value={field('DISABILITY_PERCENTAGE') !== '—' ? `${field('DISABILITY_PERCENTAGE')}%` : '—'} />
                <DetailRow label="प्रमाणपत्र" value={field('HAS_CERTIFICATE') === 'Y' ? `होय — ${field('CERTIFICATE_NUMBER')}` : 'नाही'} />
                <DetailRow label="UDID" value={field('HAS_UDID') === 'Y' ? `होय — ${field('UDID_NUMBER')}` : 'नाही'} />
                {disabilities.length > 0 && (
                  <div style={{ gridColumn: '1 / -1', marginTop: 6 }}>
                    <span style={{ fontSize: '0.8rem', color: '#5e7388', fontWeight: 600 }}>अपंगत्वाचे प्रकार:</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                      {disabilities.map((d, i) => (
                        <span key={i} style={{
                          padding: '3px 10px', borderRadius: 14,
                          background: '#d9ecfb', color: '#0b457c',
                          fontSize: '0.78rem', fontWeight: 500,
                        }}>
                          {String(d['DISABILITY_TYPE_NAME'] ?? d['MARATHI_NAME'] ?? d['DISABILITY_NAME'] ?? '?')}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {devices.length > 0 && (
                  <div style={{ gridColumn: '1 / -1', marginTop: 6 }}>
                    <span style={{ fontSize: '0.8rem', color: '#5e7388', fontWeight: 600 }}>साहाय्यक साधने:</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                      {devices.map((d, i) => (
                        <span key={i} style={{
                          padding: '3px 10px', borderRadius: 14,
                          background: '#d9f4ec', color: '#0a5240',
                          fontSize: '0.78rem', fontWeight: 500,
                        }}>
                          {String(d['DEVICE_NAME'] ?? d['MARATHI_NAME'] ?? d['ASSISTIVE_DEVICE_NAME'] ?? '?')}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </DetailSection>

              {/* Bank */}
              {field('BANK_NAME') !== '—' && (
                <DetailSection title="बँक तपशील" icon="bi-bank2">
                  <DetailRow label="बँकेचे नाव" value={field('BANK_NAME')} />
                  <DetailRow label="शाखा" value={field('BRANCH_NAME')} />
                  <DetailRow label="खाते क्र." value={field('ACCOUNT_NUMBER')} />
                  <DetailRow label="IFSC" value={field('IFSC_CODE')} />
                </DetailSection>
              )}

              {/* Submission */}
              <DetailSection title="सादरीकरण माहिती" icon="bi-file-earmark-check-fill">
                <DetailRow label="अर्ज मोड" value={summary.APPLICATION_MODE === 'PUBLIC' ? 'सार्वजनिक' : 'विभाग'} />
                <DetailRow label="सादर केले" value={formatDate(summary.CREATED_AT)} />
                <DetailRow label="अद्यतनित" value={formatDate(summary.UPDATED_AT)} />
                {summary.REVIEWED_AT && <DetailRow label="आढावा दिनांक" value={formatDate(summary.REVIEWED_AT)} />}
                {summary.OPERATOR_NAME && <DetailRow label="ऑपरेटर" value={summary.OPERATOR_NAME} />}
              </DetailSection>

              {/* Documents & Images */}
              {documents.length > 0 && (
                <div style={{ marginBottom: 18 }}>
                  <h6 style={{
                    margin: '0 0 12px', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase',
                    letterSpacing: '0.08em', color: '#0f5fa8', display: 'flex', alignItems: 'center', gap: 6,
                    paddingBottom: 6, borderBottom: '1.5px solid #d9ecfb',
                  }}>
                    <i className="bi bi-paperclip" />
                    दस्तऐवज व छायाचित्रे
                  </h6>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(148px, 1fr))', gap: 12 }}>
                    {documents.map((doc, i) => {
                      const code = String(doc['DOCUMENT_CODE'] ?? '')
                      const normalizedCode = normalizeDocCode(code)
                      const fileName = String(doc['FILE_NAME'] ?? '')
                      const mimeType = String(doc['MIME_TYPE'] ?? '')
                      const fileSize = doc['FILE_SIZE'] as number | null | undefined
                      const label = DOC_LABELS[normalizedCode] ?? DOC_LABELS[code] ?? code
                      const isImage = mimeType.startsWith('image/')
                      const inlineUrl = docDownloadUrl(summary.REGISTRATION_NO, code, fileName, true)
                      const downloadUrl = docDownloadUrl(summary.REGISTRATION_NO, code, fileName, false)
                      return (
                        <div key={i} style={{
                          border: '1.5px solid #d5e1ea', borderRadius: 10, overflow: 'hidden',
                          background: '#fafcff', display: 'flex', flexDirection: 'column',
                        }}>
                          {/* Preview area */}
                          <div style={{
                            height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: '#f0f5fa', overflow: 'hidden', position: 'relative',
                          }}>
                            {isImage ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={inlineUrl}
                                alt={label}
                                style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                              />
                            ) : (
                              <i className="bi bi-file-earmark-text" style={{ fontSize: '2.4rem', color: '#5e7388', opacity: 0.6 }} />
                            )}
                          </div>
                          {/* Info + download */}
                          <div style={{ padding: '8px 10px' }}>
                            <div style={{ fontWeight: 600, fontSize: '0.78rem', color: '#18324a', marginBottom: 2 }}>
                              {label}
                            </div>
                            {fileSize && (
                              <div style={{ fontSize: '0.72rem', color: '#5e7388', marginBottom: 6 }}>
                                {formatFileSize(fileSize)}
                              </div>
                            )}
                            <a
                              href={downloadUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              download={fileName || undefined}
                              style={{
                                display: 'inline-flex', alignItems: 'center', gap: 5,
                                padding: '3px 10px', borderRadius: 7,
                                background: '#e8f4fd', color: '#0f5fa8',
                                fontSize: '0.75rem', fontWeight: 600, textDecoration: 'none',
                                border: '1px solid #b3d4f0',
                              }}
                            >
                              <i className="bi bi-download" />
                              डाउनलोड
                            </a>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {missingRequiredDocs.length > 0 && (
                <div style={{
                  marginBottom: 18,
                  padding: '12px 14px',
                  borderRadius: 10,
                  background: '#fff8e6',
                  border: '1.5px solid #f5d591',
                  color: '#92400e',
                }}>
                  <p style={{ margin: '0 0 8px', fontWeight: 700, fontSize: '0.84rem' }}>
                    <i className="bi bi-exclamation-circle me-2" />अपूर्ण कागदपत्रे
                  </p>
                  <p style={{ margin: 0, fontSize: '0.8rem' }}>
                    {missingRequiredDocs.map(code => DOC_LABELS[code] ?? code).join(', ')}.
                    माहिती संपादित करा वापरून हे कागदपत्र री-अपलोड करता येतील.
                  </p>
                </div>
              )}

              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 8,
                borderTop: '1px solid #e0eaf2',
                paddingTop: 14,
              }}>
                <Link
                  href={`/women-child-welfare/registrations/${encodeURIComponent(summary.REGISTRATION_NO)}/edit${missingRequiredDocs.length > 0 ? '#missing-documents' : ''}`}
                  className="btn btn-outline-primary btn-sm"
                >
                  <i className="bi bi-pencil-square me-1" />माहिती संपादित करा
                </Link>
                <Link
                  href={`/women-child-welfare/registrations/${encodeURIComponent(summary.REGISTRATION_NO)}/print?download=1`}
                  className="btn btn-primary btn-sm"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="bi bi-download me-1" />अर्ज डाउनलोड करा
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function DetailSection({
  title, icon, children,
}: {
  title: string; icon: string; children: React.ReactNode
}) {
  return (
    <div style={{ marginBottom: 18 }}>
      <h6 style={{
        margin: '0 0 10px', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase',
        letterSpacing: '0.08em', color: '#0f5fa8', display: 'flex', alignItems: 'center', gap: 6,
        paddingBottom: 6, borderBottom: '1.5px solid #d9ecfb',
      }}>
        <i className={`bi ${icon}`} />
        {title}
      </h6>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 20px' }}>
        {children}
      </div>
    </div>
  )
}

function DetailRow({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div style={{ gridColumn: wide ? '1 / -1' : undefined }}>
      <span style={{ fontSize: '0.75rem', color: '#5e7388', display: 'block', marginBottom: 1 }}>{label}</span>
      <span style={{ fontSize: '0.88rem', color: '#18324a', fontWeight: 500, wordBreak: 'break-word' }}>{value}</span>
    </div>
  )
}

// ─── Shared styles ───────────────────────────────────────────────────────────

const OVERLAY_STYLE: React.CSSProperties = {
  position: 'fixed', inset: 0, zIndex: 1050,
  background: 'rgba(18, 49, 76, 0.55)',
  backdropFilter: 'blur(4px)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  padding: '16px',
}

const MODAL_STYLE: React.CSSProperties = {
  background: '#fff',
  borderRadius: 16,
  boxShadow: '0 24px 60px rgba(18,49,76,0.22)',
  width: '100%',
}

const MODAL_HEADER_STYLE: React.CSSProperties = {
  padding: '14px 20px',
  borderBottom: '1px solid #e0eaf2',
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
}

const CLOSE_BTN_STYLE: React.CSSProperties = {
  background: 'none', border: '1px solid #d5e1ea', borderRadius: 8,
  padding: '4px 8px', cursor: 'pointer', color: '#5e7388', fontSize: '0.9rem',
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function RegistrationsPage() {
  const dept = DEPARTMENTS.find((d) => d.key === 'women-child-welfare')!
  const { T } = useLanguage()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const [registrations, setRegistrations] = useState<RegistrationSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)
  const [activeTab, setActiveTab] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')

  // Popup (success / error)
  const [popup, setPopup] = useState<{
    open: boolean; tone: 'success' | 'error' | 'warning'; title: string; description: string
  }>({ open: false, tone: 'info' as never, title: '', description: '' })

  // Approve confirm
  const [approveTarget, setApproveTarget] = useState<RegistrationSummary | null>(null)

  // Duplicate approve resolution
  const [approveConflictTarget, setApproveConflictTarget] = useState<RegistrationSummary[] | null>(null)
  const [approveConflictKeepNo, setApproveConflictKeepNo] = useState<string | null>(null)
  const [approveConflictSubmitting, setApproveConflictSubmitting] = useState(false)

  // Reject modal
  const [rejectTarget, setRejectTarget] = useState<RegistrationSummary | null>(null)
  const [rejectSubmitting, setRejectSubmitting] = useState(false)

  // Duplicate modal
  const [duplicateTarget, setDuplicateTarget] = useState<RegistrationSummary | null>(null)
  const [duplicateSubmitting, setDuplicateSubmitting] = useState(false)

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState<RegistrationSummary | null>(null)
  const [deleteSubmitting, setDeleteSubmitting] = useState(false)

  // Detail modal
  const [detailTarget, setDetailTarget] = useState<RegistrationSummary | null>(null)
  const [detailData, setDetailData] = useState<ApiResponse | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)

  // Sort
  const [sortKey, setSortKey] = useState<string | null>('CREATED_AT')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  // Pagination
  const [page, setPage] = useState(1)

  // Action in-progress tracker (by reg no)
  const [actionInProgress, setActionInProgress] = useState<string | null>(null)

  // ── Load registrations ──────────────────────────────────────────────────

  const loadRegistrations = useCallback(async () => {
    setLoading(true)
    const res = await listRegistrations()
    if (res.success) {
      setRegistrations(extractList(res))
    } else {
      setPopup({
        open: true,
        tone: res.errorCode === 'SERVER_UNREACHABLE' || res.errorCode === 'GATEWAY_TIMEOUT'
          ? 'warning' : 'error',
        title: 'नोंदणी यादी मिळाली नाही',
        description: res.message ?? 'यादी लोड करताना त्रुटी आली.',
      })
    }
    setLoading(false)
  }, [])

  useEffect(() => { loadRegistrations() }, [loadRegistrations, refreshKey])

  // ── Derived lists ────────────────────────────────────────────────────────

  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: registrations.length }
    for (const r of registrations) {
      map[r.STATUS] = (map[r.STATUS] ?? 0) + 1
    }
    return map
  }, [registrations])

  const filtered = useMemo(() => {
    let list = registrations
    if (activeTab === 'ALL') {
      // ALL tab does not show DUPLICATE records
      list = list.filter(r => r.STATUS !== 'DUPLICATE')
    } else {
      list = list.filter(r => r.STATUS === activeTab)
    }
    const q = searchQuery.trim().toLowerCase()
    if (q) {
      list = list.filter(r =>
        r.REGISTRATION_NO.toLowerCase().includes(q) ||
        fullName(r).toLowerCase().includes(q) ||
        r.MOBILE_NUMBER.includes(q) ||
        (r.AADHAAR_NUMBER ?? '').slice(-4).includes(q)
      )
    }
    // ── Sort ─────────────────────────────────────────────────────
    if (sortKey) {
      list = [...list].sort((a, b) => {
        let av: string | number, bv: string | number
        if (sortKey === 'NAME') {
          av = fullName(a).toLowerCase(); bv = fullName(b).toLowerCase()
        } else if (sortKey === 'DISABILITY_PERCENTAGE') {
          av = a.DISABILITY_PERCENTAGE ?? 0; bv = b.DISABILITY_PERCENTAGE ?? 0
        } else if (sortKey === 'CREATED_AT') {
          av = a.CREATED_AT ?? ''; bv = b.CREATED_AT ?? ''
        } else {
          av = String((a as unknown as Record<string, unknown>)[sortKey] ?? '').toLowerCase()
          bv = String((b as unknown as Record<string, unknown>)[sortKey] ?? '').toLowerCase()
        }
        if (av < bv) return sortDir === 'asc' ? -1 : 1
        if (av > bv) return sortDir === 'asc' ? 1 : -1
        return 0
      })
    }
    return list
  }, [registrations, activeTab, searchQuery, sortKey, sortDir])

  // ── Sort handler ──────────────────────────────────────────────────────────

  function handleSort(key: string) {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
    setPage(1)
  }

  // ── Pagination ────────────────────────────────────────────────────────────

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, page])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setPage(1) }, [activeTab, searchQuery])

  // ── Status action helpers ─────────────────────────────────────────────────

  async function performStatusUpdate(
    target: RegistrationSummary,
    status: 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'DUPLICATE',
    remarks?: string
  ) {
    setActionInProgress(target.REGISTRATION_NO)
    const res = await updateRegistrationStatus(target.REGISTRATION_NO, status, remarks)
    setActionInProgress(null)

    if (res.success) {
      setPopup({
        open: true,
        tone: 'success',
        title: 'स्थिती अद्यतनित झाली',
        description:
          status === 'APPROVED'     ? `${fullName(target)} — नोंदणी मंजूर झाली.`
          : status === 'REJECTED'   ? `${fullName(target)} — नोंदणी नाकारली.`
          : status === 'DUPLICATE'  ? `${fullName(target)} — डुप्लिकेट म्हणून चिन्हांकित केले.`
          : `${fullName(target)} — आढाव्याधीन केले.`,
      })
      // Update local state immediately (optimistic-like)
      setRegistrations(prev =>
        prev.map(r =>
          r.REGISTRATION_NO === target.REGISTRATION_NO
            ? { ...r, STATUS: status, STATUS_REMARKS: remarks ?? r.STATUS_REMARKS }
            : r
        )
      )
    } else {
      const isNetworkIssue =
        res.errorCode === 'SERVER_UNREACHABLE' || res.errorCode === 'GATEWAY_TIMEOUT'
      setPopup({
        open: true,
        tone: isNetworkIssue ? 'warning' : 'error',
        title: isNetworkIssue ? 'नेटवर्क समस्या' : 'स्थिती बदलता आली नाही',
        description: res.message ?? 'स्थिती अद्यतन करताना त्रुटी आली.',
      })
    }
  }

  function handleUnderReview(r: RegistrationSummary) {
    performStatusUpdate(r, 'UNDER_REVIEW')
  }

  function handleApprove(r: RegistrationSummary) {
    const duplicateMatches = registrations.filter(candidate => {
      if (candidate.REGISTRATION_NO === r.REGISTRATION_NO) return false
      if (!candidate.MOBILE_NUMBER || !r.MOBILE_NUMBER) return false
      return candidate.MOBILE_NUMBER.trim() === r.MOBILE_NUMBER.trim() && candidate.STATUS !== 'CANCELLED'
    })

    if (duplicateMatches.length > 0) {
      setApproveConflictTarget([r, ...duplicateMatches])
      setApproveConflictKeepNo(r.REGISTRATION_NO)
      return
    }

    setApproveTarget(r)
  }

  async function handleApproveConflictConfirm(
    keepRegistrationNo: string,
    editedMobile: string,
    reason: string,
    otherEditedMobiles: Record<string, string>
  ) {
    const candidates = approveConflictTarget ?? []
    const keep = candidates.find(r => r.REGISTRATION_NO === keepRegistrationNo)
    if (!keep) return

    const cleanedMobile = editedMobile.replace(/\D/g, '').slice(0, 10)
    if (!cleanedMobile || cleanedMobile.length !== 10) {
      setPopup({
        open: true,
        tone: 'error',
        title: 'मोबाईल क्रमांक अ योग्य आहे',
        description: 'मोबाईल क्रमांक 10 अंकांचा असावा.',
      })
      return
    }

    const otherCandidates = candidates.filter(r => r.REGISTRATION_NO !== keepRegistrationNo)
    const otherUpdateMap = otherCandidates.map(r => {
      const cleaned = (otherEditedMobiles[r.REGISTRATION_NO] ?? r.MOBILE_NUMBER ?? '').replace(/\D/g, '').slice(0, 10)
      return { record: r, mobile: cleaned }
    })

    const invalidOther = otherUpdateMap.find(item => !item.mobile || item.mobile.length !== 10)
    if (invalidOther) {
      setPopup({
        open: true,
        tone: 'error',
        title: 'इतर अर्जांचा मोबाइल क्रमांक अ योग्य आहे',
        description: `${invalidOther.record.REGISTRATION_NO} चा मोबाइल क्रमांक 10 अंकांचा असावा.`,
      })
      return
    }

    setApproveConflictSubmitting(true)

    let otherUpdateFailures = 0
    const updatedOtherMap = new Map<string, string>()

    for (const item of otherUpdateMap) {
      const updateResponse = await updateRegistration(item.record.REGISTRATION_NO, { mobileNumber: item.mobile })
      if (!updateResponse.success) {
        otherUpdateFailures += 1
      } else {
        updatedOtherMap.set(item.record.REGISTRATION_NO, item.mobile)
      }
    }

    const approveResponse = await updateRegistrationStatus(keep.REGISTRATION_NO, 'APPROVED', reason)
    setApproveConflictSubmitting(false)
    setApproveConflictTarget(null)
    setApproveConflictKeepNo(null)

    if (approveResponse.success) {
      setRegistrations(prev =>
        prev.map(r => {
          if (r.REGISTRATION_NO === keep.REGISTRATION_NO) {
            return { ...r, STATUS: 'APPROVED', MOBILE_NUMBER: cleanedMobile, STATUS_REMARKS: r.STATUS_REMARKS ?? '' }
          }
          if (updatedOtherMap.has(r.REGISTRATION_NO)) {
            return { ...r, MOBILE_NUMBER: updatedOtherMap.get(r.REGISTRATION_NO) ?? r.MOBILE_NUMBER }
          }
          return r
        })
      )

      setPopup({
        open: true,
        tone: otherUpdateFailures > 0 ? 'warning' : 'success',
        title: otherUpdateFailures > 0 ? 'मंजूर केले, परंतु काही मोबाइल बदलणे अयशस्वी' : 'डुप्लिकेट सोडवले',
        description: otherUpdateFailures > 0
          ? `${keep.REGISTRATION_NO} मंजूर केले. काही इतर अर्जांचे मोबाइल क्रमांक सुधारित करता आले नाहीत. कृपया तपासा.`
          : `${keep.REGISTRATION_NO} मंजूर केले आणि ${otherCandidates.length} इतर अर्जांचे मोबाईल क्रमांक सुधारित केले.`,
      })
    } else {
      const isNetworkIssue = approveResponse.errorCode === 'SERVER_UNREACHABLE' || approveResponse.errorCode === 'GATEWAY_TIMEOUT'
      setPopup({
        open: true,
        tone: isNetworkIssue ? 'warning' : 'error',
        title: isNetworkIssue ? 'नेटवर्क समस्या' : 'मंजुरी देत नाही',
        description: approveResponse.message ?? 'मंजुरी देताना त्रुटी आली.',
      })
    }
  }

  function handleRejectOpen(r: RegistrationSummary) {
    setRejectTarget(r)
  }

  async function handleRejectConfirm(reason: string) {
    if (!rejectTarget) return
    setRejectSubmitting(true)
    await performStatusUpdate(rejectTarget, 'REJECTED', reason)
    setRejectSubmitting(false)
    setRejectTarget(null)
  }

  function handleDuplicateOpen(r: RegistrationSummary) {
    setDuplicateTarget(r)
  }

  async function handleDuplicateConfirm(reason: string) {
    if (!duplicateTarget) return
    setDuplicateSubmitting(true)
    await performStatusUpdate(duplicateTarget, 'DUPLICATE', reason)
    setDuplicateSubmitting(false)
    setDuplicateTarget(null)
  }

  async function handleApproveConfirm() {
    if (!approveTarget) return
    const t = approveTarget
    setApproveTarget(null)
    await performStatusUpdate(t, 'APPROVED')
  }

  async function handleDeleteConfirm(reason: string) {
    if (!deleteTarget) return
    setDeleteSubmitting(true)
    const res = await deleteRegistration(deleteTarget.REGISTRATION_NO, reason)
    setDeleteSubmitting(false)
    setDeleteTarget(null)

    if (res.success) {
      setPopup({
        open: true,
        tone: 'success',
        title: 'नोंदणी हटवली गेली',
        description: `${deleteTarget.REGISTRATION_NO} — ${fullName(deleteTarget)} यांची नोंदणी हटवली गेली. अर्जदार पुन्हा नवीन अर्ज सादर करू शकतो.`,
      })
      setRegistrations(prev => prev.filter(r => r.REGISTRATION_NO !== deleteTarget.REGISTRATION_NO))
    } else {
      const isNetworkIssue = res.errorCode === 'SERVER_UNREACHABLE' || res.errorCode === 'GATEWAY_TIMEOUT'
      setPopup({
        open: true,
        tone: isNetworkIssue ? 'warning' : 'error',
        title: isNetworkIssue ? 'नेटवर्क समस्या' : 'नोंदणी हटवता आली नाही',
        description: res.message ?? 'नोंदणी हटवताना त्रुटी आली.',
      })
    }
  }

  // ── Detail view ───────────────────────────────────────────────────────────

  async function openDetail(r: RegistrationSummary) {
    setDetailTarget(r)
    setDetailData(null)
    setDetailLoading(true)
    const res = await getRegistration(r.REGISTRATION_NO)
    setDetailData(res)
    setDetailLoading(false)
  }

  // ── Action buttons ────────────────────────────────────────────────────────

  function ActionButtons({ r }: { r: RegistrationSummary }) {
    const busy = actionInProgress === r.REGISTRATION_NO
    const s = r.STATUS

    return (
      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
        {/* View */}
        <button
          type="button" title="तपशील पहा"
          className="btn btn-sm"
          style={{ padding: '4px 9px', fontSize: '0.8rem', background: '#eef4f8', border: '1px solid #d5e1ea', color: '#18324a' }}
          onClick={() => openDetail(r)}
        >
          <i className="bi bi-eye-fill" />
        </button>

        {/* Edit — available for all non-final statuses */}
        {s !== 'APPROVED' && s !== 'CANCELLED' && (
          <Link
            href={`/women-child-welfare/registrations/${encodeURIComponent(r.REGISTRATION_NO)}/edit`}
            title="माहिती संपादित करा"
            className="btn btn-sm"
            style={{ padding: '4px 9px', fontSize: '0.8rem', background: '#f0e8ff', border: '1px solid #c4a6f0', color: '#5b21b6', textDecoration: 'none' }}
          >
            <i className="bi bi-pencil-fill" />
          </Link>
        )}

        {/* Mark Under Review */}
        {(s === 'SUBMITTED' || s === 'DRAFT') && (
          <button
            type="button" title="आढाव्याधीन करा"
            className="btn btn-sm"
            style={{ padding: '4px 9px', fontSize: '0.8rem', background: '#fef3e2', border: '1px solid #f5d591', color: '#92400e' }}
            disabled={busy}
            onClick={() => handleUnderReview(r)}
          >
            {busy
              ? <span className="spinner-border spinner-border-sm" role="status" />
              : <i className="bi bi-arrow-clockwise" />}
          </button>
        )}

        {/* Approve */}
        {(s === 'SUBMITTED' || s === 'UNDER_REVIEW') && (
          <button
            type="button" title="मंजूर करा"
            className="btn btn-sm"
            style={{ padding: '4px 9px', fontSize: '0.8rem', background: '#d9f4ec', border: '1px solid #86d9be', color: '#0a5240' }}
            disabled={busy}
            onClick={() => handleApprove(r)}
          >
            {busy
              ? <span className="spinner-border spinner-border-sm" role="status" />
              : <i className="bi bi-check-circle-fill" />}
          </button>
        )}

        {/* Reject */}
        {(s === 'SUBMITTED' || s === 'UNDER_REVIEW') && (
          <button
            type="button" title="नाकारा"
            className="btn btn-sm"
            style={{ padding: '4px 9px', fontSize: '0.8rem', background: '#ffe5e1', border: '1px solid #f5a99a', color: '#7a2020' }}
            disabled={busy}
            onClick={() => handleRejectOpen(r)}
          >
            {busy
              ? <span className="spinner-border spinner-border-sm" role="status" />
              : <i className="bi bi-x-circle-fill" />}
          </button>
        )}

        {/* Mark Duplicate */}
        {(s === 'SUBMITTED' || s === 'UNDER_REVIEW') && (
          <button
            type="button" title="डुप्लिकेट म्हणून चिन्हांकित करा"
            className="btn btn-sm"
            style={{ padding: '4px 9px', fontSize: '0.8rem', background: '#f3e8ff', border: '1px solid #c4b5fd', color: '#5b21b6' }}
            disabled={busy}
            onClick={() => handleDuplicateOpen(r)}
          >
            {busy
              ? <span className="spinner-border spinner-border-sm" role="status" />
              : <i className="bi bi-files" />}
          </button>
        )}

        {/* Delete */}
        {(s === 'SUBMITTED' || s === 'REJECTED' || s === 'DUPLICATE' || s === 'DRAFT') && (
          <button
            type="button" title="नोंदणी हटवा"
            className="btn btn-sm"
            style={{ padding: '4px 9px', fontSize: '0.8rem', background: '#ffe5e1', border: '1px solid #f5a99a', color: '#7a2020' }}
            disabled={busy}
            onClick={() => setDeleteTarget(r)}
          >
            {busy
              ? <span className="spinner-border spinner-border-sm" role="status" />
              : <i className="bi bi-trash3-fill" />}
          </button>
        )}
      </div>
    )
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="dept-layout">
      <DeptSidebar
        deptKey="women-child-welfare"
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(v => !v)}
      />

      <main className="erp-main">
        {/* Breadcrumb */}
        <nav className="dash-breadcrumb" aria-label="Breadcrumb">
          <Link href="/" className="dash-breadcrumb-home">
            <i className="bi bi-house-door-fill" aria-hidden="true" /> {T.nav.home}
          </Link>
          <span className="dash-breadcrumb-sep">›</span>
          <Link href="/women-child-welfare/dashboard" className="dash-breadcrumb-home">
            {dept.label}
          </Link>
          <span className="dash-breadcrumb-sep">›</span>
          <span className="dash-breadcrumb-current">दिव्यांग नोंदणी व्यवस्थापन</span>
        </nav>

        {/* Page header */}
        <div className="erp-page-header">
          <div className="erp-page-header-text">
            <div className="erp-page-kicker">Reports — Women &amp; Child Welfare</div>
            <h1 className="erp-page-title">
              <button
                type="button"
                className="dept-sidebar-toggle-btn"
                style={{ marginRight: 12 }}
                onClick={() => setSidebarOpen(v => !v)}
                aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
              >
                <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
              </button>
              दिव्यांग नोंदणी व्यवस्थापन
            </h1>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Search */}
            <div style={{ position: 'relative' }}>
              <i className="bi bi-search" style={{
                position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)',
                color: 'var(--color-text-muted)', fontSize: '0.85rem',
              }} />
              <input
                type="text"
                placeholder="नाव, मोबाइल, नोंदणी क्र..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="dash-filter-input"
                style={{ paddingLeft: 30, minWidth: 220 }}
              />
            </div>
            <button
              type="button"
              className="dash-view-tab"
              onClick={() => setRefreshKey(k => k + 1)}
              disabled={loading}
              style={{ gap: 6 }}
            >
              <i className="bi bi-arrow-clockwise" />
              ताजेतवाने
            </button>
            <Link
              href="/women-child-welfare"
              className="dash-view-tab"
              style={{ gap: 6, textDecoration: 'none' }}
            >
              <i className="bi bi-plus-circle" />
              नवीन नोंदणी
            </Link>
            <Link
              href="/women-child-welfare/disability-registration/report"
              className="dash-view-tab"
              style={{ gap: 6, textDecoration: 'none' }}
            >
              <i className="bi bi-printer" />
              अहवाल
            </Link>
          </div>
        </div>

        {/* Status tabs */}
        <div className="dash-view-tabs" role="tablist" style={{ marginBottom: '1.5rem' }}>
          {STATUS_TABS.map(tab => {
            const count = counts[tab.key] ?? 0
            const active = activeTab === tab.key
            return (
              <button
                key={tab.key}
                role="tab"
                aria-selected={active}
                type="button"
                className={`dash-view-tab${active ? ' active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
                {count > 0 && (
                  <span style={{
                    display: 'inline-block', marginLeft: 6, padding: '0 6px',
                    borderRadius: 10, fontSize: '0.7rem', fontWeight: 700,
                    background: active ? 'var(--brand-primary)' : 'var(--color-gray-200)',
                    color: active ? '#fff' : 'var(--color-text-muted)',
                  }}>
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Table card */}
        <div className="erp-card" style={{ overflow: 'hidden', padding: 0 }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-text-muted)' }}>
              <div className="spinner-border text-primary mb-3" role="status" />
              <p>नोंदणी यादी लोड होत आहे...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--color-text-muted)' }}>
              <i className="bi bi-inbox" style={{ fontSize: '2.4rem', display: 'block', marginBottom: 10, opacity: 0.4 }} />
              <p style={{ margin: 0, fontWeight: 500 }}>
                {searchQuery ? 'शोध परिणाम आढळले नाहीत.' : 'या स्थितीत कोणत्याही नोंदणी नाहीत.'}
              </p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ background: 'var(--color-gray-50)', borderBottom: '1.5px solid var(--surface-border)' }}>
                    {COLUMNS.map(col => (
                      <th
                        key={col.label}
                        style={{
                          padding: '11px 14px',
                          textAlign: col.align === 'center' ? 'center' : 'left',
                          fontWeight: 600,
                          color: 'var(--color-text-muted)',
                          fontSize: '0.75rem',
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                          whiteSpace: 'nowrap',
                          cursor: col.sortKey ? 'pointer' : 'default',
                          userSelect: 'none',
                        }}
                        onClick={col.sortKey ? () => handleSort(col.sortKey!) : undefined}
                      >
                        {col.label}
                        {col.sortKey && (
                          <span style={{ marginLeft: 4, opacity: sortKey === col.sortKey ? 1 : 0.3, fontSize: '0.85em' }}>
                            {sortKey === col.sortKey ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ' ↕'}
                          </span>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((r, idx) => (
                    <tr key={r.REGISTRATION_NO ?? idx} style={{
                      borderBottom: '1px solid var(--surface-border)',
                      background: idx % 2 === 0 ? '#fff' : 'var(--color-gray-50)',
                    }}>
                      <td style={{ padding: '11px 14px', whiteSpace: 'nowrap' }}>
                        <span style={{ fontWeight: 600, color: 'var(--brand-primary)', fontFamily: 'monospace', fontSize: '0.82rem' }}>
                          {r.REGISTRATION_NO}
                        </span>
                      </td>
                      <td style={{ padding: '11px 14px' }}>
                        <div style={{ fontWeight: 600, color: 'var(--color-heading)' }}>{fullName(r)}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--color-text-muted)' }}>{r.FATHER_NAME}</div>
                      </td>
                      <td style={{ padding: '11px 14px', whiteSpace: 'nowrap' }}>
                        {r.MOBILE_NUMBER}
                      </td>
                      <td style={{ padding: '11px 14px', textAlign: 'center' }}>
                        {r.DISABILITY_PERCENTAGE != null ? `${r.DISABILITY_PERCENTAGE}%` : '—'}
                      </td>
                      <td style={{ padding: '11px 14px' }}>
                        <ModeBadge mode={r.APPLICATION_MODE} />
                      </td>
                      <td style={{ padding: '11px 14px', whiteSpace: 'nowrap', fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                        {formatDate(r.CREATED_AT)}
                      </td>
                      <td style={{ padding: '11px 14px' }}>
                        <StatusBadge status={r.STATUS} />
                        {r.STATUS === 'REJECTED' && r.STATUS_REMARKS && (
                          <div
                            title={r.STATUS_REMARKS}
                            style={{ fontSize: '0.73rem', color: '#c63b31', marginTop: 3, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                          >
                            {r.STATUS_REMARKS}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '11px 14px' }}>
                        <ActionButtons r={r} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ padding: '12px 16px', borderTop: '1px solid var(--surface-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                  {filtered.length === 0 ? ('0 नोंदणी') : (
                    `${(page - 1) * PAGE_SIZE + 1}–${Math.min(page * PAGE_SIZE, filtered.length)} / ${filtered.length} नोंदणी`
                  )}
                  {(activeTab !== 'ALL' || searchQuery) && ` (एकूण ${registrations.length} पैकी)`}
                </span>
                {totalPages > 1 && (
                  <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                    <button type="button" className="btn btn-sm btn-outline-secondary" disabled={page === 1} onClick={() => setPage(1)} style={{ padding: '3px 8px', fontSize: '0.75rem' }}>«</button>
                    <button type="button" className="btn btn-sm btn-outline-secondary" disabled={page === 1} onClick={() => setPage(p => p - 1)} style={{ padding: '3px 8px', fontSize: '0.75rem' }}>‹</button>
                    <span style={{ fontSize: '0.8rem', padding: '0 8px', color: 'var(--color-text-muted)' }}>पृष्ठ {page} / {totalPages}</span>
                    <button type="button" className="btn btn-sm btn-outline-secondary" disabled={page === totalPages} onClick={() => setPage(p => p + 1)} style={{ padding: '3px 8px', fontSize: '0.75rem' }}>›</button>
                    <button type="button" className="btn btn-sm btn-outline-secondary" disabled={page === totalPages} onClick={() => setPage(totalPages)} style={{ padding: '3px 8px', fontSize: '0.75rem' }}>»</button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ── Approve confirmation popup ── */}
      {approveTarget && (
        <ErpPopup
          open
          tone="confirm"
          title="मंजुरी द्यायची?"
          description={`${approveTarget.REGISTRATION_NO} — ${fullName(approveTarget)} — या नोंदणीला मंजुरी देत आहात.`}
          actions={[
            { label: 'रद्द करा', onClick: () => setApproveTarget(null), variant: 'secondary' },
            { label: 'होय, मंजूर करा', onClick: handleApproveConfirm, variant: 'primary' },
          ]}
          onClose={() => setApproveTarget(null)}
        />
      )}

      {/* ── Duplicate approval conflict modal ── */}
      {approveConflictTarget && (
        <DuplicateApproveModal
          current={approveConflictTarget[0]}
          candidates={approveConflictTarget}
          onCancel={() => {
            setApproveConflictTarget(null)
            setApproveConflictKeepNo(null)
          }}
          onConfirm={handleApproveConflictConfirm}
          submitting={approveConflictSubmitting}
        />
      )}

      {/* ── Reject modal ── */}
      {rejectTarget && (
        <RejectModal
          target={rejectTarget}
          onCancel={() => setRejectTarget(null)}
          onConfirm={handleRejectConfirm}
          submitting={rejectSubmitting}
        />
      )}

      {/* ── Duplicate modal ── */}
      {duplicateTarget && (
        <DuplicateModal
          target={duplicateTarget}
          onCancel={() => setDuplicateTarget(null)}
          onConfirm={handleDuplicateConfirm}
          submitting={duplicateSubmitting}
        />
      )}

      {/* ── Delete modal ── */}
      {deleteTarget && (
        <DeleteModal
          target={deleteTarget}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
          submitting={deleteSubmitting}
        />
      )}

      {/* ── Detail modal ── */}
      {detailTarget && (
        <DetailModal
          summary={detailTarget}
          detail={detailData}
          loading={detailLoading}
          onClose={() => { setDetailTarget(null); setDetailData(null) }}
        />
      )}

      {/* ── Result popup ── */}
      <ErpPopup
        open={popup.open}
        tone={popup.tone}
        title={popup.title}
        description={popup.description}
        onClose={() => setPopup(p => ({ ...p, open: false }))}
      />
    </div>
  )
}
