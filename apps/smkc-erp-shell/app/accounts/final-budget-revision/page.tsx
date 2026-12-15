'use client'

import { useCallback, useMemo, useState } from 'react'
import Link from 'next/link'
import DeptSidebar from '@/app/components/DeptSidebar'
import ErpPopup from '@/app/components/ErpPopup'
import { currentUser } from '@smkc/auth'
import { useLanguage } from '@/app/lib/i18n/LanguageContext'

interface BudgetEntry {
  bookEntryNo: number
  finalBookEntryNo: number
  finYear: string
  acSubhead: string
  acSubheadName: string
  proposedWorkAmount: number
  finalProposedWorkAmount: number
  budgetAmount: number
  remainingBudgetAmount: number
  status: string
  cancelled: string
  deptCode: number
  deptName: string
  workName: string
  nastiNo: number
  fileType: string
  finalEntryDate: string | null
}

interface RevisionResult {
  success: boolean
  message?: string
  bookEntryNo?: number
  finalBookEntryNo?: number
  previousFinalAmount?: number
  revisedFinalAmount?: number
  previousRemainingBudget?: number
  remainingBudget?: number
}

function fmtCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(value || 0)
}

export default function FinalBudgetRevisionPage() {
  const user = currentUser()
  const { T } = useLanguage()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const [bookEntryNo, setBookEntryNo] = useState('')
  const [searching, setSearching] = useState(false)
  const [entry, setEntry] = useState<BudgetEntry | null>(null)
  const [searchError, setSearchError] = useState('')

  const [revisedAmountInput, setRevisedAmountInput] = useState('')
  const [remark, setRemark] = useState('')

  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState<RevisionResult | null>(null)
  const [popup, setPopup] = useState<{
    open: boolean
    tone: 'success' | 'error' | 'warning'
    title: string
    description: string
  }>({ open: false, tone: 'success', title: '', description: '' })

  const revisedAmount = parseFloat(revisedAmountInput.replace(/,/g, '')) || 0

  const preview = useMemo(() => {
    if (!entry) {
      return {
        previousRemaining: 0,
        revisedRemaining: 0,
        insufficient: false,
      }
    }

    // For finalized entries, remainingBudgetAmount represents remaining before final amount.
    const previousRemaining = entry.remainingBudgetAmount - entry.finalProposedWorkAmount
    const revisedRemaining = entry.remainingBudgetAmount - revisedAmount
    return {
      previousRemaining,
      revisedRemaining,
      insufficient: revisedAmount > 0 && revisedRemaining < 0,
    }
  }, [entry, revisedAmount])

  const canSave = !!entry && revisedAmount > 0 && remark.trim().length > 0 && !preview.insufficient && !saving

  const doSearch = useCallback(async () => {
    const value = bookEntryNo.trim()
    if (!value) return

    setSearching(true)
    setEntry(null)
    setSaved(null)
    setSearchError('')
    setRevisedAmountInput('')
    setRemark('')

    try {
      const res = await fetch(`/api/accounts/budget-book/primary/${encodeURIComponent(value)}`)
      const responseText = await res.text()
      let json: { success?: boolean; message?: string; data?: BudgetEntry } | null = null
      try {
        json = responseText ? JSON.parse(responseText) : null
      } catch {
        json = null
      }

      if (res.status === 404) {
        setSearchError('ही प्राथमिक किंवा अंतिम बुक एंट्री नोंद सापडली नाही.')
        return
      }
      if (!res.ok || !json?.success) {
        setSearchError(json?.message ?? 'नोंद सापडली नाही.')
        return
      }

      const data = json.data as BudgetEntry
      if ((data.cancelled || '').toLowerCase() === 'y') {
        setSearchError('ही नोंद रद्द केलेली आहे.')
        return
      }
      if ((data.status || '').toLowerCase() !== 'y' || !data.finalBookEntryNo) {
        setSearchError('फक्त अंतिम नोंद झालेल्या नोंदीतच सुधारणा करता येते.')
        return
      }

      setEntry(data)
      setRevisedAmountInput(String(data.finalProposedWorkAmount || 0))
    } catch {
      setSearchError('सर्व्हरशी संपर्क होत नाही.')
    } finally {
      setSearching(false)
    }
  }, [bookEntryNo])

  const doSave = useCallback(async () => {
    if (!entry) return
    setSaving(true)

    try {
      const res = await fetch('/api/accounts/budget-book/final-revision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          BookEntryNo: entry.bookEntryNo,
          RevisedFinalAmount: revisedAmount,
          RevisionRemark: remark.trim(),
          EnteredBy: user?.userId ?? 'ERP',
        }),
      })
      const json = (await res.json()) as RevisionResult

      if (!res.ok || !json.success) {
        setPopup({
          open: true,
          tone: 'error',
          title: 'सुधारणा अयशस्वी',
          description: json.message ?? 'अंतिम नोंद सुधारताना त्रुटी आली.',
        })
        return
      }

      setSaved(json)
      setPopup({
        open: true,
        tone: 'success',
        title: 'सुधारणा यशस्वी',
        description: json.message ?? 'अंतिम नोंद सुधारणा यशस्वीरित्या जतन झाली.',
      })

      // Refresh details so screen shows latest committed amounts.
      const refreshRes = await fetch(`/api/accounts/budget-book/primary/${encodeURIComponent(String(entry.bookEntryNo))}`)
      const refreshJson = await refreshRes.json()
      if (refreshRes.ok && refreshJson?.success && refreshJson?.data) {
        setEntry(refreshJson.data as BudgetEntry)
      }
      setRemark('')
    } catch {
      setPopup({
        open: true,
        tone: 'error',
        title: 'नेटवर्क त्रुटी',
        description: 'सर्व्हरशी संपर्क होत नाही. कृपया पुन्हा प्रयत्न करा.',
      })
    } finally {
      setSaving(false)
    }
  }, [entry, remark, revisedAmount, user])

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey="accounts" isOpen={sidebarOpen} onToggle={() => setSidebarOpen(v => !v)} />

      <main className="erp-main">
        <nav className="dash-breadcrumb" aria-label="Breadcrumb">
          <Link href="/" className="dash-breadcrumb-home">
            <i className="bi bi-house-door-fill" aria-hidden="true" /> {T.nav.home}
          </Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <Link href="/accounts/dashboard" className="dash-breadcrumb-home">{T.depts.accounts?.label ?? 'Accounts'}</Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <span className="dash-breadcrumb-current">Final Budget Revision</span>
        </nav>

        <div style={{
          background: 'linear-gradient(135deg, #7b341e 0%, #9a3412 100%)',
          padding: '20px 28px',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
        }}>
          <i className="bi bi-arrow-repeat" style={{ fontSize: '1.6rem' }} />
          <div>
            <div style={{ fontSize: '0.75rem', opacity: 0.85, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Accounts - Controlled Revision
            </div>
            <h1 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 700 }}>
              Final Budget Entry Amount Revision
            </h1>
          </div>
          <button
            type="button"
            style={{ marginLeft: 'auto', background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.35)', color: '#fff', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontSize: '0.85rem' }}
            onClick={() => setSidebarOpen(v => !v)}
          >
            <i className={`bi bi-layout-sidebar${sidebarOpen ? '-reverse' : ''}`} />
          </button>
        </div>

        <div style={{ padding: '24px 28px', maxWidth: 1000 }}>
          <div style={{
            padding: '12px 16px',
            marginBottom: 16,
            borderRadius: 10,
            background: '#fff7ed',
            border: '1px solid #fdba74',
            color: '#9a3412',
            fontSize: '0.88rem',
            fontWeight: 500,
          }}>
            <i className="bi bi-info-circle-fill me-2" />
            ही सुधारणा additive नाही. अंतिम रक्कम थेट बदलली जाते आणि संबंधित शिल्लक पुन्हा गणना केली जाते.
          </div>

          {saved && (
            <div style={{
              padding: '12px 16px',
              marginBottom: 18,
              borderRadius: 10,
              background: '#ecfdf3',
              border: '1px solid #86efac',
              color: '#166534',
              fontSize: '0.87rem',
              fontWeight: 600,
            }}>
              <i className="bi bi-check-circle-fill me-2" />
              नोंद क्र. {saved.bookEntryNo} - जुनी अंतिम रक्कम ₹ {fmtCurrency(saved.previousFinalAmount || 0)} - नवीन अंतिम रक्कम ₹ {fmtCurrency(saved.revisedFinalAmount || 0)}
            </div>
          )}

          <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e0eaf2', boxShadow: '0 2px 8px rgba(18,49,76,0.08)', marginBottom: 18 }}>
            <div style={{ padding: '14px 22px', borderBottom: '1px solid #e8f0f8', background: '#f7fafd', borderRadius: '14px 14px 0 0', display: 'flex', alignItems: 'center', gap: 10 }}>
              <i className="bi bi-search" style={{ color: '#7b341e', fontSize: '1.1rem' }} />
              <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#18324a' }}>Finalized Entry Search</h2>
            </div>

            <div style={{ padding: '18px 22px' }}>
              <label style={{ display: 'block', marginBottom: 6, fontSize: '0.82rem', fontWeight: 600, color: '#3d4f60' }}>
                Primary / Final Book Entry No. <span style={{ color: '#c0392b' }}>*</span>
              </label>
              <div style={{ display: 'flex', gap: 10 }}>
                <input
                  type="number"
                  value={bookEntryNo}
                  onChange={e => { setBookEntryNo(e.target.value); setSearchError('') }}
                  onKeyDown={e => e.key === 'Enter' && doSearch()}
                  min={1}
                  placeholder="Enter Primary or Final Book Entry No"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #d5e1ea', fontSize: '0.92rem', color: '#18324a', outline: 'none', background: '#fff' }}
                />
                <button
                  type="button"
                  className="btn"
                  style={{ background: '#7b341e', color: '#fff', border: 'none', minWidth: 110 }}
                  onClick={doSearch}
                  disabled={searching || !bookEntryNo.trim()}
                >
                  {searching
                    ? <><span className="spinner-border spinner-border-sm me-1" role="status" />Searching...</>
                    : <><i className="bi bi-search me-1" />Search</>}
                </button>
              </div>

              {searchError && (
                <div style={{ marginTop: 10, padding: '10px 14px', borderRadius: 8, background: '#fff5f5', border: '1px solid #f5c2c7', color: '#c63b31', fontSize: '0.85rem', fontWeight: 500 }}>
                  <i className="bi bi-exclamation-triangle-fill me-2" />{searchError}
                </div>
              )}
            </div>
          </div>

          {entry && (
            <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e0eaf2', boxShadow: '0 2px 8px rgba(18,49,76,0.08)' }}>
              <div style={{ padding: '14px 22px', borderBottom: '1px solid #e8f0f8', background: '#f7fafd', borderRadius: '14px 14px 0 0', display: 'flex', alignItems: 'center', gap: 10 }}>
                <i className="bi bi-journal-text" style={{ color: '#7b341e', fontSize: '1.1rem' }} />
                <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#18324a' }}>
                  Final Entry Details - No. {entry.bookEntryNo}
                </h2>
                <span style={{ marginLeft: 'auto', padding: '3px 10px', borderRadius: 14, background: '#fee2e2', color: '#9f1239', fontSize: '0.78rem', fontWeight: 700 }}>
                  FINALIZED
                </span>
              </div>

              <div style={{ padding: '20px 24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 22px', marginBottom: 18 }}>
                  <Info label="Financial Year" value={entry.finYear} />
                  <Info label="Final Book Entry No" value={String(entry.finalBookEntryNo || '-')} />
                  <Info label="Department" value={entry.deptName || String(entry.deptCode)} />
                  <Info label="Nasti / File Type" value={`${entry.nastiNo || '-'} / ${entry.fileType || '-'}`} />
                  <Info label="Work Name" value={entry.workName || '-'} full />
                  <Info label="Budget Head" value={`${entry.acSubhead}${entry.acSubheadName ? ` - ${entry.acSubheadName}` : ''}`} full />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
                  <Card label="Total Budget" value={entry.budgetAmount} color="#0369a1" />
                  <Card label="Primary Amount" value={entry.proposedWorkAmount} color="#b45309" />
                  <Card label="Current Final Amount" value={entry.finalProposedWorkAmount} color="#7c3aed" />
                  <Card label="Remaining (Current)" value={preview.previousRemaining} color="#15803d" />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 22px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: 6, fontSize: '0.82rem', fontWeight: 600, color: '#3d4f60' }}>
                      Revised Final Amount <span style={{ color: '#c0392b' }}>*</span>
                    </label>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#5e7388' }}>₹</span>
                      <input
                        type="number"
                        value={revisedAmountInput}
                        onChange={e => setRevisedAmountInput(e.target.value)}
                        min={1}
                        style={{ width: '100%', padding: '9px 12px 9px 2rem', borderRadius: 8, border: `1.5px solid ${preview.insufficient ? '#c0392b' : '#d5e1ea'}`, fontSize: '0.92rem', color: '#18324a', outline: 'none', background: '#fff' }}
                      />
                    </div>
                    {preview.insufficient ? (
                      <p style={{ marginTop: 5, fontSize: '0.82rem', color: '#c0392b' }}>
                        <i className="bi bi-exclamation-triangle-fill me-1" />
                        Insufficient budget. Max allowed: ₹ {fmtCurrency(entry.remainingBudgetAmount)}
                      </p>
                    ) : (
                      <p style={{ marginTop: 5, fontSize: '0.82rem', color: '#15803d' }}>
                        <i className="bi bi-check-circle me-1" />
                        Revised remaining will be: ₹ {fmtCurrency(preview.revisedRemaining)}
                      </p>
                    )}
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: 6, fontSize: '0.82rem', fontWeight: 600, color: '#3d4f60' }}>
                      Revision Remark <span style={{ color: '#c0392b' }}>*</span>
                    </label>
                    <textarea
                      value={remark}
                      onChange={e => setRemark(e.target.value)}
                      maxLength={1000}
                      rows={4}
                      placeholder="Enter reason for amount revision"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #d5e1ea', fontSize: '0.92rem', color: '#18324a', outline: 'none', background: '#fff', resize: 'vertical' }}
                    />
                    <div style={{ marginTop: 4, fontSize: '0.76rem', color: '#64748b' }}>
                      {remark.length}/1000
                    </div>
                  </div>

                  <Info label="Revised By" value={user?.userId ?? 'ERP'} />
                  <Info label="Balance Impact" value={`₹ ${fmtCurrency(preview.previousRemaining)} -> ₹ ${fmtCurrency(preview.revisedRemaining)}`} />
                </div>

                <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'flex-end', borderTop: '1px solid #f0f4f8', paddingTop: 18 }}>
                  <button
                    type="button"
                    style={{ padding: '9px 20px', borderRadius: 8, border: '1.5px solid #b0bec5', background: '#fff', color: '#5e7388', fontWeight: 600, fontSize: '0.88rem', cursor: 'pointer' }}
                    onClick={() => {
                      setEntry(null)
                      setBookEntryNo('')
                      setRevisedAmountInput('')
                      setRemark('')
                      setSearchError('')
                    }}
                    disabled={saving}
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    style={{ padding: '9px 22px', borderRadius: 8, border: 'none', background: canSave ? '#7b341e' : '#d5dbe0', color: canSave ? '#fff' : '#8a9ba8', fontWeight: 700, fontSize: '0.88rem', minWidth: 220, cursor: canSave ? 'pointer' : 'not-allowed' }}
                    disabled={!canSave}
                    onClick={doSave}
                  >
                    {saving
                      ? <><span className="spinner-border spinner-border-sm me-1" role="status" />Saving...</>
                      : <><i className="bi bi-check2-all me-1" />Save Final Revision</>}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {popup.open && (
        <ErpPopup
          open={true}
          tone={popup.tone}
          title={popup.title}
          description={popup.description}
          onClose={() => setPopup(v => ({ ...v, open: false }))}
        />
      )}
    </div>
  )
}

function Info({ label, value, full = false }: { label: string; value: string; full?: boolean }) {
  return (
    <div style={full ? { gridColumn: '1 / -1' } : undefined}>
      <label style={{ display: 'block', marginBottom: 5, fontSize: '0.82rem', fontWeight: 600, color: '#3d4f60' }}>{label}</label>
      <input
        type="text"
        readOnly
        value={value}
        style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #d5e1ea', fontSize: '0.92rem', color: '#5e7388', outline: 'none', background: '#f7fafd' }}
      />
    </div>
  )
}

function Card({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{ padding: '12px 14px', borderRadius: 10, border: `1.5px solid ${color}22`, background: `${color}0d`, textAlign: 'center' }}>
      <div style={{ fontSize: '0.68rem', color: '#5e7388', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        {label}
      </div>
      <div style={{ fontSize: '1rem', fontWeight: 700, color }}>
        ₹ {fmtCurrency(value)}
      </div>
    </div>
  )
}
