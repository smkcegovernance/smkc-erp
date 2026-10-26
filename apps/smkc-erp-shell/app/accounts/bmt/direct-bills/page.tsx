'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { currentUser } from '@smkc/auth'
import ErpPopup from '@/app/components/ErpPopup'
import BmtShell from '../components/BmtShell'
import type { BudgetHead } from '../components/shared'
import { getFinYears, fmtAmount } from '../components/shared'
import styles from '../components/bmt-ui.module.css'

const STANDARD_BILL_TYPES = ['SALARY', 'PENSION', 'MSEB', 'INSURANCE', 'TELEPHONE', 'INTERNET', 'OTHER'] as const

interface DirectBillEntry {
  finYear: string
  deptCode: number
  deptName: string
  acSubhead: string
  billType: string
  accountBillNo: string
  billDate: string
  partyName: string
  billDescription: string
  grossAmount: number
  deductionAmount: number
  netAmount: number
  remarks: string
  enteredBy: string
}

interface DepartmentOption {
  deptCode: number
  deptName: string
}

interface DirectRow {
  directBillId: number
  billType: string
  accountBillNo: string
  partyName: string
  billDescription?: string
  remarks?: string
  deptCode: number
  deptName?: string
  grossAmount: number
  deductionAmount: number
  netAmount: number
}

export default function BmtDirectBillsPage() {
  const user = currentUser()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const finYears = useMemo(() => getFinYears(), [])
  const [finYear, setFinYear] = useState(finYears[0])
  const [acSubhead, setAcSubhead] = useState('')
  const [budgetHeads, setBudgetHeads] = useState<BudgetHead[]>([])
  const [departments, setDepartments] = useState<DepartmentOption[]>([])
  const [departmentWarning, setDepartmentWarning] = useState('')

  const [directForm, setDirectForm] = useState<DirectBillEntry>({
    finYear: finYears[0],
    deptCode: 0,
    deptName: '',
    acSubhead: '',
    billType: 'SALARY',
    accountBillNo: '',
    billDate: new Date().toISOString().slice(0, 10),
    partyName: '',
    billDescription: '',
    grossAmount: 0,
    deductionAmount: 0,
    netAmount: 0,
    remarks: '',
    enteredBy: user?.userId ?? 'ERP',
  })

  const [directRows, setDirectRows] = useState<DirectRow[]>([])
  const [popup, setPopup] = useState({
    open: false,
    tone: 'success' as 'success' | 'error' | 'warning',
    title: '',
    description: '',
  })
  const [manualTypePopupOpen, setManualTypePopupOpen] = useState(false)
  const [manualTypeInput, setManualTypeInput] = useState('')
  const [manualTypeError, setManualTypeError] = useState('')

  const selectedBillTypeValue = useMemo(() => {
    return STANDARD_BILL_TYPES.includes(directForm.billType as typeof STANDARD_BILL_TYPES[number])
      ? directForm.billType
      : '__CUSTOM__'
  }, [directForm.billType])

  const loadDepartments = useCallback(async () => {
    try {
      const res = await fetch('/api/accounts/bmt/departments')
      const json = await res.json()
      if (!json.success) throw new Error('Failed to load departments')
      const rows = ((json.data ?? []) as DepartmentOption[]).filter((row) => row && row.deptCode > 0)
      setDepartmentWarning(rows.length > 0 ? '' : 'No official departments found. Expected 45 departments (code 500-544).')
      setDepartments(rows)
      setDirectForm((prev) => {
        if (rows.length === 0) return prev
        const preferredCode = prev.deptCode > 0 ? prev.deptCode : rows[0].deptCode
        const selected = rows.find((d) => d.deptCode === preferredCode) ?? rows[0]
        return {
          ...prev,
          deptCode: selected.deptCode,
          deptName: selected.deptName,
        }
      })
    } catch {
      setDepartmentWarning('Could not load official department list from server.')
      setDepartments([])
    }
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

  const loadDirectRows = useCallback(async () => {
    if (!acSubhead) return
    try {
      const q = new URLSearchParams({ finYear, acSubhead })
      const res = await fetch(`/api/accounts/bmt/direct-bills?${q.toString()}`)
      const json = await res.json()
      if (json.success) setDirectRows((json.data ?? []) as DirectRow[])
      else setDirectRows([])
    } catch {
      setDirectRows([])
    }
  }, [finYear, acSubhead])

  useEffect(() => { loadBudgetHeads() }, [loadBudgetHeads])
  useEffect(() => { loadDepartments() }, [loadDepartments])
  useEffect(() => { loadDirectRows() }, [loadDirectRows])

  const submitDirect = async () => {
    try {
      const payload = {
        ...directForm,
        finYear,
        acSubhead,
        netAmount: Number(directForm.grossAmount) - Number(directForm.deductionAmount),
        enteredBy: user?.userId ?? 'ERP',
      }
      const res = await fetch('/api/accounts/bmt/direct-bills', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!json.success) throw new Error(json.message || 'Save direct bill failed')
      setPopup({ open: true, tone: 'success', title: 'Saved', description: 'Direct bill entry saved.' })
      setDirectForm((prev) => ({ ...prev, accountBillNo: '', partyName: '', billDescription: '', grossAmount: 0, deductionAmount: 0, netAmount: 0, remarks: '' }))
      loadDirectRows()
    } catch (e) {
      setPopup({ open: true, tone: 'error', title: 'Save Failed', description: e instanceof Error ? e.message : 'Could not save direct bill.' })
    }
  }

  const saveManualBillType = () => {
    const normalized = manualTypeInput.trim().toUpperCase()
    if (!normalized) {
      setManualTypeError('Please enter bill type.')
      return
    }

    setDirectForm((prev) => ({ ...prev, billType: normalized }))
    setManualTypePopupOpen(false)
    setManualTypeInput('')
    setManualTypeError('')
  }

  return (
    <>
      <BmtShell
        title="BMT Direct Offline Bills"
        subtitle="Create and track direct bills with no nasti origin."
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        finYear={finYear}
        onFinYearChange={setFinYear}
        finYears={finYears}
        acSubhead={acSubhead}
        onAcSubheadChange={setAcSubhead}
        budgetHeads={budgetHeads}
        onRefresh={loadDirectRows}
      >
        <div className="row g-2" style={{ marginBottom: 12 }}>
          <div className="col-md-2">
            <label className={styles.label}>Bill Type</label>
            <select
              className="form-select"
              value={selectedBillTypeValue}
              onChange={(e) => {
                const next = e.target.value
                if (next === 'OTHER') {
                  setManualTypeInput('')
                  setManualTypeError('')
                  setManualTypePopupOpen(true)
                  return
                }
                if (next === '__CUSTOM__') {
                  return
                }
                setDirectForm((v) => ({ ...v, billType: next }))
              }}
            >
              <option value="SALARY">SALARY</option>
              <option value="PENSION">PENSION</option>
              <option value="MSEB">MSEB</option>
              <option value="INSURANCE">INSURANCE</option>
              <option value="TELEPHONE">TELEPHONE</option>
              <option value="INTERNET">INTERNET</option>
              <option value="OTHER">OTHER</option>
              {selectedBillTypeValue === '__CUSTOM__' && (
                <option value="__CUSTOM__">CUSTOM - {directForm.billType}</option>
              )}
            </select>
          </div>
          <div className="col-md-2">
            <label className={styles.label}>Account Bill No</label>
            <input className="form-control" value={directForm.accountBillNo} onChange={(e) => setDirectForm((v) => ({ ...v, accountBillNo: e.target.value }))} />
          </div>
          <div className="col-md-2">
            <label className={styles.label}>Bill Date</label>
            <input type="date" className="form-control" value={directForm.billDate} onChange={(e) => setDirectForm((v) => ({ ...v, billDate: e.target.value }))} />
          </div>
          <div className="col-md-2">
            <label className={styles.label}>Gross Amount</label>
            <input type="number" className="form-control" value={directForm.grossAmount || ''} onChange={(e) => setDirectForm((v) => ({ ...v, grossAmount: Number(e.target.value || 0), netAmount: Number(e.target.value || 0) - Number(v.deductionAmount || 0) }))} />
          </div>
          <div className="col-md-2">
            <label className={styles.label}>Deduction</label>
            <input type="number" className="form-control" value={directForm.deductionAmount || ''} onChange={(e) => setDirectForm((v) => ({ ...v, deductionAmount: Number(e.target.value || 0), netAmount: Number(v.grossAmount || 0) - Number(e.target.value || 0) }))} />
          </div>
          <div className="col-md-2">
            <label className={styles.label}>Net Amount</label>
            <input className="form-control" value={fmtAmount(directForm.netAmount)} readOnly />
          </div>
          <div className="col-md-4">
            <label className={styles.label}>Party/Vendor</label>
            <input className="form-control" value={directForm.partyName} onChange={(e) => setDirectForm((v) => ({ ...v, partyName: e.target.value }))} />
          </div>
          <div className="col-md-4">
            <label className={styles.label}>Official Department</label>
            <select
              className="form-select"
              value={String(directForm.deptCode || '')}
              onChange={(e) => {
                const nextCode = Number(e.target.value || 0)
                const selected = departments.find((d) => d.deptCode === nextCode)
                setDirectForm((v) => ({
                  ...v,
                  deptCode: nextCode,
                  deptName: selected?.deptName ?? '',
                }))
              }}
            >
              {departments.length === 0 ? <option value="">No Department Available</option> : <option value="">Select Department</option>}
              {departments.map((d) => (
                <option key={d.deptCode} value={d.deptCode}>
                  {d.deptCode} - {d.deptName}
                </option>
              ))}
            </select>
            {departmentWarning ? <div className="text-warning mt-1 small">{departmentWarning}</div> : null}
          </div>
          <div className="col-md-4">
            <label className={styles.label}>Bill Description</label>
            <input className="form-control" value={directForm.billDescription} onChange={(e) => setDirectForm((v) => ({ ...v, billDescription: e.target.value }))} />
          </div>
          <div className="col-md-12">
            <label className={styles.label}>Remarks</label>
            <input className="form-control" value={directForm.remarks} onChange={(e) => setDirectForm((v) => ({ ...v, remarks: e.target.value }))} />
          </div>
          <div className="col-md-12">
            <button className="btn btn-primary" onClick={submitDirect}><i className="bi bi-save" /> Save Direct Bill</button>
          </div>
        </div>

        <h6 className={styles.sectionTitle}>Direct Bill Register</h6>
        <div className={`table-responsive ${styles.tablePanel}`} style={{ maxHeight: '42vh' }}>
          <table className="table table-sm table-bordered mb-0">
            <thead className="table-light" style={{ position: 'sticky', top: 0 }}>
              <tr>
                <th>Type</th>
                <th>Account Bill No</th>
                <th>Party</th>
                <th>Dept</th>
                <th>Description</th>
                <th className="text-end">Gross</th>
                <th className="text-end">Deduction</th>
                <th className="text-end">Net</th>
              </tr>
            </thead>
            <tbody>
              {directRows.length === 0 && <tr><td colSpan={8} className="text-center text-muted">No direct bill entries.</td></tr>}
              {directRows.map((r) => (
                <tr key={r.directBillId}>
                  <td>{r.billType}</td>
                  <td>{r.accountBillNo}</td>
                  <td>{r.partyName || '-'}</td>
                  <td>{r.deptCode} {r.deptName ? `- ${r.deptName}` : ''}</td>
                  <td>{r.billDescription || '-'}</td>
                  <td className="text-end">{fmtAmount(r.grossAmount)}</td>
                  <td className="text-end">{fmtAmount(r.deductionAmount)}</td>
                  <td className="text-end">{fmtAmount(r.netAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </BmtShell>

      <ErpPopup
        open={popup.open}
        tone={popup.tone}
        title={popup.title}
        description={popup.description}
        onClose={() => setPopup((p) => ({ ...p, open: false }))}
      />

      <ErpPopup
        open={manualTypePopupOpen}
        tone="info"
        title="Enter Bill Type"
        description="You selected OTHER. Please enter bill type manually."
        onClose={() => {
          setManualTypePopupOpen(false)
          setManualTypeInput('')
          setManualTypeError('')
        }}
        actions={[
          {
            label: 'Cancel',
            variant: 'secondary',
            onClick: () => {
              setManualTypePopupOpen(false)
              setManualTypeInput('')
              setManualTypeError('')
            },
          },
          {
            label: 'Use Bill Type',
            variant: 'primary',
            onClick: saveManualBillType,
          },
        ]}
      >
        <label className={styles.label} style={{ marginBottom: 6 }}>Manual Bill Type</label>
        <input
          className="form-control"
          value={manualTypeInput}
          maxLength={30}
          autoFocus
          onChange={(e) => {
            setManualTypeInput(e.target.value)
            if (manualTypeError) setManualTypeError('')
          }}
          placeholder="e.g. COURT_CASE, WATER_CHARGES"
        />
        {manualTypeError ? <div className="text-danger mt-2">{manualTypeError}</div> : null}
      </ErpPopup>
    </>
  )
}
