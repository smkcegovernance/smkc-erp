'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { currentUser } from '@smkc/auth'
import ErpPopup from '@/app/components/ErpPopup'
import BmtShell from '../components/BmtShell'
import type { BudgetHead } from '../components/shared'
import { getFinYears, fmtAmount } from '../components/shared'
import styles from '../components/bmt-ui.module.css'

interface LegacyBill {
  regBillNo: number
  deptBillNo: string
  accountBillNo: string
  partyName: string
  billAmount: number
  isMapped: boolean
  mapType: string
}

interface NastiValidation {
  finalBookEntryNo: number
  workName: string
  finalCommitmentAmount: number
  alreadyMappedAmount: number
  availableAmount: number
}

interface MappingRow {
  mappingId: number
  mapType: string
  accountBillNo: string
  nastiNo?: number | null
  mappedAmount: number
  mapReason: string
  enteredBy: string
}

function isLegacyEncodedMarathi(input: string): boolean {
  const value = String(input || '').trim()
  if (!value) return false
  return /[ÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿ]/.test(value)
}

export default function BmtLegacyMappingPage() {
  const user = currentUser()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const finYears = useMemo(() => getFinYears(), [])
  const [finYear, setFinYear] = useState(finYears[0])
  const [acSubhead, setAcSubhead] = useState('')
  const [budgetHeads, setBudgetHeads] = useState<BudgetHead[]>([])

  const [legacyBills, setLegacyBills] = useState<LegacyBill[]>([])
  const [mappings, setMappings] = useState<MappingRow[]>([])
  const [loadingBills, setLoadingBills] = useState(false)

  const [selectedBill, setSelectedBill] = useState<LegacyBill | null>(null)
  const [mapModalOpen, setMapModalOpen] = useState(false)
  const [directModalOpen, setDirectModalOpen] = useState(false)
  const [directTargetBill, setDirectTargetBill] = useState<LegacyBill | null>(null)
  const [nastiNoInput, setNastiNoInput] = useState('')
  const [validatingNasti, setValidatingNasti] = useState(false)
  const [nastiValidation, setNastiValidation] = useState<NastiValidation | null>(null)
  const [directReason, setDirectReason] = useState('Direct bill (no Nasti or file origin)')

  const [popup, setPopup] = useState({
    open: false,
    tone: 'success' as 'success' | 'error' | 'warning',
    title: '',
    description: '',
  })

  const viewPartyName = useCallback((party: string) => {
    // Keep raw DB text unchanged; rendering is handled by legacy font styling.
    const value = String(party || '').trim()
    return value || '-'
  }, [])

  const loadBudgetHeads = useCallback(async () => {
    try {
      const res = await fetch(`/api/accounts/bmt/budget-heads?finYear=${encodeURIComponent(finYear)}`)
      const json = await res.json()
      if (json.success) {
        const heads = (json.data ?? []) as BudgetHead[]
        setBudgetHeads(heads)
        setAcSubhead((prev) => prev || heads[0]?.acSubhead || '')
      }
    } catch {
      setBudgetHeads([])
    }
  }, [finYear])

  const loadRows = useCallback(async () => {
    if (!acSubhead) return
    setLoadingBills(true)
    try {
      const [billsRes, mapsRes] = await Promise.all([
        fetch(`/api/accounts/bmt/bills?finYear=${encodeURIComponent(finYear)}&acSubhead=${encodeURIComponent(acSubhead)}`),
        fetch(`/api/accounts/bmt/mappings?finYear=${encodeURIComponent(finYear)}&acSubhead=${encodeURIComponent(acSubhead)}`),
      ])
      const [billsJson, mapsJson] = await Promise.all([billsRes.json(), mapsRes.json()])
      if (!billsJson.success) throw new Error(billsJson.message || 'Failed to load bills')
      setLegacyBills((billsJson.data ?? []) as LegacyBill[])
      setMappings((mapsJson.data ?? []) as MappingRow[])
    } catch (e) {
      setLegacyBills([])
      setMappings([])
      setPopup({ open: true, tone: 'error', title: 'Load Failed', description: e instanceof Error ? e.message : 'Could not load records.' })
    } finally {
      setLoadingBills(false)
    }
  }, [finYear, acSubhead])

  useEffect(() => { loadBudgetHeads() }, [loadBudgetHeads])
  useEffect(() => { loadRows() }, [loadRows])

  const openMapModal = (bill: LegacyBill) => {
    setSelectedBill(bill)
    setNastiNoInput('')
    setNastiValidation(null)
    setMapModalOpen(true)
  }

  const validateNasti = async () => {
    if (!nastiNoInput.trim()) return
    setValidatingNasti(true)
    try {
      const res = await fetch(`/api/accounts/bmt/validate-nasti?nastiNo=${encodeURIComponent(nastiNoInput)}&finYear=${encodeURIComponent(finYear)}`)
      const json = await res.json()
      if (!json.success) throw new Error(json.message || 'Nasti validation failed')
      setNastiValidation(json.data as NastiValidation)
    } catch (e) {
      setNastiValidation(null)
      setPopup({ open: true, tone: 'error', title: 'Validation Failed', description: e instanceof Error ? e.message : 'Could not validate nasti.' })
    } finally {
      setValidatingNasti(false)
    }
  }

  const submitMap = async () => {
    if (!selectedBill || !nastiValidation) return
    try {
      const payload = {
        ...selectedBill,
        nastiNo: Number(nastiNoInput),
        mappedBy: user?.userId ?? 'ERP',
      }
      const res = await fetch('/api/accounts/bmt/map-bill', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!json.success) throw new Error(json.message || 'Mapping failed')
      setPopup({ open: true, tone: 'success', title: 'Mapped', description: 'Bill mapped successfully.' })
      setMapModalOpen(false)
      loadRows()
    } catch (e) {
      setPopup({ open: true, tone: 'error', title: 'Map Failed', description: e instanceof Error ? e.message : 'Could not map bill.' })
    }
  }

  const markDirect = async (bill: LegacyBill, reason: string) => {
    try {
      const res = await fetch('/api/accounts/bmt/mark-direct', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...bill, reason, mappedBy: user?.userId ?? 'ERP' }),
      })
      const json = await res.json()
      if (!json.success) throw new Error(json.message || 'Mark direct failed')
      setPopup({ open: true, tone: 'success', title: 'Direct Marked', description: 'Bill marked as direct.' })
      loadRows()
    } catch (e) {
      setPopup({ open: true, tone: 'error', title: 'Direct Mark Failed', description: e instanceof Error ? e.message : 'Could not mark direct.' })
    }
  }

  const openDirectModal = (bill: LegacyBill) => {
    setDirectTargetBill(bill)
    setDirectReason('Direct bill (no Nasti or file origin)')
    setDirectModalOpen(true)
  }

  const submitDirectMark = async () => {
    if (!directTargetBill) return
    const reason = directReason.trim()
    if (!reason) {
      setPopup({ open: true, tone: 'warning', title: 'Reason Required', description: 'Please enter reason for direct bill mapping.' })
      return
    }
    await markDirect(directTargetBill, reason)
    setDirectModalOpen(false)
    setDirectTargetBill(null)
  }

  return (
    <>
      <BmtShell
        title="BMT Legacy Bill Mapping"
        subtitle="Map legacy account bills to finalized Nasti commitments."
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        finYear={finYear}
        onFinYearChange={setFinYear}
        finYears={finYears}
        acSubhead={acSubhead}
        onAcSubheadChange={setAcSubhead}
        budgetHeads={budgetHeads}
        onRefresh={loadRows}
      >
        <h6 className={styles.sectionTitle}>Legacy Bills Pending Mapping</h6>
        <div className={`table-responsive ${styles.tablePanel}`} style={{ maxHeight: '46vh' }}>
          <table className="table table-sm table-bordered mb-0">
            <thead className="table-light" style={{ position: 'sticky', top: 0 }}>
              <tr>
                <th>RegBillNo</th>
                <th>Dept Bill No</th>
                <th>Account Bill No</th>
                <th>Party/Vendor</th>
                <th className="text-end">Amount</th>
                <th>Status</th>
                <th style={{ width: 200 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loadingBills && <tr><td colSpan={7} className="text-center">Loading...</td></tr>}
              {!loadingBills && legacyBills.length === 0 && <tr><td colSpan={7} className="text-center text-muted">No eligible legacy bills found.</td></tr>}
              {!loadingBills && legacyBills.map((b) => (
                <tr key={`${b.regBillNo}-${b.accountBillNo}`}>
                  <td>{b.regBillNo}</td>
                  <td>{b.deptBillNo || '-'}</td>
                  <td>{b.accountBillNo}</td>
                  <td
                    className={isLegacyEncodedMarathi(b.partyName) ? styles.legacyMarathiText : undefined}
                    title={b.partyName || ''}
                  >
                    {viewPartyName(b.partyName)}
                  </td>
                  <td className="text-end">{fmtAmount(b.billAmount)}</td>
                  <td>{b.isMapped ? <span className="badge text-bg-success">Mapped ({b.mapType})</span> : <span className="badge text-bg-warning">Pending</span>}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-sm btn-outline-primary" disabled={b.isMapped} onClick={() => openMapModal(b)}>Map</button>
                      <button className="btn btn-sm btn-outline-secondary" disabled={b.isMapped} onClick={() => openDirectModal(b)}>Direct Bill</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: 14 }}>
          <h6 className={styles.sectionTitle}>Recent Mapping Records</h6>
          <div className={`table-responsive ${styles.tablePanel}`} style={{ maxHeight: '28vh' }}>
            <table className="table table-sm table-bordered mb-0">
              <thead className="table-light" style={{ position: 'sticky', top: 0 }}>
                <tr>
                  <th>Type</th>
                  <th>Account Bill No</th>
                  <th>Nasti No</th>
                  <th className="text-end">Mapped Amount</th>
                  <th>Reason</th>
                  <th>By</th>
                </tr>
              </thead>
              <tbody>
                {mappings.length === 0 && <tr><td colSpan={6} className="text-center text-muted">No mappings yet.</td></tr>}
                {mappings.map((m) => (
                  <tr key={m.mappingId}>
                    <td>{m.mapType}</td>
                    <td>{m.accountBillNo}</td>
                    <td>{m.nastiNo ?? '-'}</td>
                    <td className="text-end">{fmtAmount(m.mappedAmount)}</td>
                    <td>{m.mapReason}</td>
                    <td>{m.enteredBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </BmtShell>

      {mapModalOpen && selectedBill && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div style={{ width: 'min(860px, 96vw)', background: '#fff', borderRadius: 12, padding: 16 }}>
            <h5 style={{ marginBottom: 10 }}>Map Legacy Bill to Finalized Nasti</h5>
            <div className="row g-2">
              <div className="col-md-4"><label className="form-label">Account Bill No</label><input className="form-control" value={selectedBill.accountBillNo} readOnly /></div>
              <div className="col-md-4"><label className="form-label">Bill Amount</label><input className="form-control" value={fmtAmount(selectedBill.billAmount)} readOnly /></div>
              <div className="col-md-4"><label className="form-label">Nasti No</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="form-control" value={nastiNoInput} onChange={(e) => setNastiNoInput(e.target.value)} />
                  <button className="btn btn-outline-primary" onClick={validateNasti} disabled={validatingNasti}>{validatingNasti ? 'Checking...' : 'Check'}</button>
                </div>
              </div>
            </div>

            {nastiValidation && (
              <div className="alert alert-info" style={{ marginTop: 12, marginBottom: 12 }}>
                <div><strong>File/Work:</strong> {nastiValidation.workName || '-'}</div>
                <div><strong>Final Book Entry No:</strong> {nastiValidation.finalBookEntryNo}</div>
                <div><strong>Final Amount:</strong> {fmtAmount(nastiValidation.finalCommitmentAmount)}</div>
                <div><strong>Already Mapped:</strong> {fmtAmount(nastiValidation.alreadyMappedAmount)}</div>
                <div><strong>Available:</strong> {fmtAmount(nastiValidation.availableAmount)}</div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button className="btn btn-outline-secondary" onClick={() => setMapModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={submitMap} disabled={!nastiValidation}>Confirm Map</button>
            </div>
          </div>
        </div>
      )}

      {directModalOpen && directTargetBill && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div style={{ width: 'min(680px, 96vw)', background: '#fff', borderRadius: 12, padding: 16 }}>
            <h5 style={{ marginBottom: 10 }}>Mark as Direct Bill</h5>
            <div className="row g-2" style={{ marginBottom: 10 }}>
              <div className="col-md-6"><label className="form-label">Account Bill No</label><input className="form-control" value={directTargetBill.accountBillNo} readOnly /></div>
              <div className="col-md-6"><label className="form-label">Bill Amount</label><input className="form-control" value={fmtAmount(directTargetBill.billAmount)} readOnly /></div>
            </div>
            <div>
              <label className={styles.label}>Direct Bill Reason</label>
              <textarea
                className="form-control"
                rows={3}
                value={directReason}
                onChange={(e) => setDirectReason(e.target.value)}
                placeholder="Enter reason..."
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
              <button
                className="btn btn-outline-secondary"
                onClick={() => {
                  setDirectModalOpen(false)
                  setDirectTargetBill(null)
                }}
              >
                Cancel
              </button>
              <button className="btn btn-primary" onClick={submitDirectMark}>Confirm Direct Bill</button>
            </div>
          </div>
        </div>
      )}

      <ErpPopup
        open={popup.open}
        tone={popup.tone}
        title={popup.title}
        description={popup.description}
        onClose={() => setPopup((p) => ({ ...p, open: false }))}
      />
    </>
  )
}
