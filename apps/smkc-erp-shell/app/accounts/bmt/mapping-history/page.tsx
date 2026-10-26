'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import BmtShell from '../components/BmtShell'
import type { BudgetHead } from '../components/shared'
import { getFinYears, fmtAmount } from '../components/shared'
import styles from '../components/bmt-ui.module.css'

interface MappingRow {
  mappingId: number
  mapType: string
  accountBillNo: string
  nastiNo?: number | null
  mappedAmount: number
  mapReason: string
  enteredBy: string
  enteredDate: string
}

interface DirectRow {
  directBillId: number
  billType: string
  accountBillNo: string
  partyName: string
  deptCode: number
  deptName?: string
  grossAmount: number
  deductionAmount: number
  netAmount: number
}

export default function BmtMappingHistoryPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const finYears = useMemo(() => getFinYears(), [])
  const [finYear, setFinYear] = useState(finYears[0])
  const [acSubhead, setAcSubhead] = useState('')
  const [budgetHeads, setBudgetHeads] = useState<BudgetHead[]>([])
  const [mappings, setMappings] = useState<MappingRow[]>([])
  const [directRows, setDirectRows] = useState<DirectRow[]>([])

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
    try {
      const [mapsRes, directRes] = await Promise.all([
        fetch(`/api/accounts/bmt/mappings?finYear=${encodeURIComponent(finYear)}&acSubhead=${encodeURIComponent(acSubhead)}`),
        fetch(`/api/accounts/bmt/direct-bills?finYear=${encodeURIComponent(finYear)}&acSubhead=${encodeURIComponent(acSubhead)}`),
      ])
      const [mapsJson, directJson] = await Promise.all([mapsRes.json(), directRes.json()])
      setMappings((mapsJson.data ?? []) as MappingRow[])
      setDirectRows((directJson.data ?? []) as DirectRow[])
    } catch {
      setMappings([])
      setDirectRows([])
    }
  }, [finYear, acSubhead])

  useEffect(() => { loadBudgetHeads() }, [loadBudgetHeads])
  useEffect(() => { loadRows() }, [loadRows])

  return (
    <BmtShell
      title="BMT Mapping History"
      subtitle="Review mapped legacy bills and direct entries by budget head."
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
      <h6 className={styles.sectionTitle}>Mapped Legacy Bills</h6>
      <div className={`table-responsive ${styles.tablePanel}`} style={{ maxHeight: '32vh', marginBottom: 14 }}>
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
            {mappings.length === 0 && <tr><td colSpan={6} className="text-center text-muted">No mappings found.</td></tr>}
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

      <h6 className={styles.sectionTitle}>Direct Bills</h6>
      <div className={`table-responsive ${styles.tablePanel}`} style={{ maxHeight: '32vh' }}>
        <table className="table table-sm table-bordered mb-0">
          <thead className="table-light" style={{ position: 'sticky', top: 0 }}>
            <tr>
              <th>Type</th>
              <th>Account Bill No</th>
              <th>Party</th>
              <th>Dept</th>
              <th className="text-end">Gross</th>
              <th className="text-end">Deduction</th>
              <th className="text-end">Net</th>
            </tr>
          </thead>
          <tbody>
            {directRows.length === 0 && <tr><td colSpan={7} className="text-center text-muted">No direct bills found.</td></tr>}
            {directRows.map((r) => (
              <tr key={r.directBillId}>
                <td>{r.billType}</td>
                <td>{r.accountBillNo}</td>
                <td>{r.partyName || '-'}</td>
                <td>{r.deptCode} {r.deptName ? `- ${r.deptName}` : ''}</td>
                <td className="text-end">{fmtAmount(r.grossAmount)}</td>
                <td className="text-end">{fmtAmount(r.deductionAmount)}</td>
                <td className="text-end">{fmtAmount(r.netAmount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </BmtShell>
  )
}
