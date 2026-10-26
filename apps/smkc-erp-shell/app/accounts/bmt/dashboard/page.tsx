'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import BmtShell from '../components/BmtShell'
import type { BudgetHead } from '../components/shared'
import { getFinYears } from '../components/shared'
import styles from '../components/bmt-ui.module.css'

interface StatsDto {
  legacyPending: number
  mappedCount: number
  directCount: number
}

const ALL_HEAD_VALUE = 'ALL'
const ALL_HEAD_OPTION: BudgetHead = {
  acSubhead: ALL_HEAD_VALUE,
  acSubheadName: 'All Budget Heads (Total)',
}

export default function BmtDashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const finYears = useMemo(() => getFinYears(), [])
  const [finYear, setFinYear] = useState(finYears[0])
  const [acSubhead, setAcSubhead] = useState('')
  const [budgetHeads, setBudgetHeads] = useState<BudgetHead[]>([])
  const [stats, setStats] = useState<StatsDto>({ legacyPending: 0, mappedCount: 0, directCount: 0 })

  const loadBudgetHeads = useCallback(async () => {
    try {
      const res = await fetch(`/api/accounts/bmt/budget-heads?finYear=${encodeURIComponent(finYear)}`)
      const json = await res.json()
      if (json.success) {
        const heads = (json.data ?? []) as BudgetHead[]
        const withAll = [ALL_HEAD_OPTION, ...heads]
        setBudgetHeads(withAll)
        setAcSubhead((prev) => prev || ALL_HEAD_VALUE)
      }
    } catch {
      setBudgetHeads([])
    }
  }, [finYear])

  const loadStats = useCallback(async () => {
    if (!acSubhead) return
    try {
      const useAllHeads = acSubhead === ALL_HEAD_VALUE
      const [billsRes, mapsRes, directRes] = await Promise.all([
        fetch(
          useAllHeads
            ? `/api/accounts/bmt/bills?finYear=${encodeURIComponent(finYear)}`
            : `/api/accounts/bmt/bills?finYear=${encodeURIComponent(finYear)}&acSubhead=${encodeURIComponent(acSubhead)}`,
        ),
        fetch(
          useAllHeads
            ? `/api/accounts/bmt/mappings?finYear=${encodeURIComponent(finYear)}`
            : `/api/accounts/bmt/mappings?finYear=${encodeURIComponent(finYear)}&acSubhead=${encodeURIComponent(acSubhead)}`,
        ),
        fetch(
          useAllHeads
            ? `/api/accounts/bmt/direct-bills?finYear=${encodeURIComponent(finYear)}`
            : `/api/accounts/bmt/direct-bills?finYear=${encodeURIComponent(finYear)}&acSubhead=${encodeURIComponent(acSubhead)}`,
        ),
      ])

      const [bills, maps, direct] = await Promise.all([
        billsRes.json(),
        mapsRes.json(),
        directRes.json(),
      ])
      const pending = ((bills.data ?? []) as Array<{ isMapped: boolean }>).filter((x) => !x.isMapped).length

      setStats({
        legacyPending: pending,
        mappedCount: (maps.data ?? []).length,
        directCount: (direct.data ?? []).length,
      })
    } catch {
      setStats({ legacyPending: 0, mappedCount: 0, directCount: 0 })
    }
  }, [finYear, acSubhead])

  useEffect(() => { loadBudgetHeads() }, [loadBudgetHeads])
  useEffect(() => { loadStats() }, [loadStats])

  return (
    <BmtShell
      title="Bill Mapping and Tracking (BMT)"
      subtitle="Dedicated BMT module with feature-wise pages."
      sidebarOpen={sidebarOpen}
      onToggleSidebar={() => setSidebarOpen((v) => !v)}
      finYear={finYear}
      onFinYearChange={setFinYear}
      finYears={finYears}
      acSubhead={acSubhead}
      onAcSubheadChange={setAcSubhead}
      budgetHeads={budgetHeads}
      onRefresh={loadStats}
    >
      <div className="row g-3" style={{ marginBottom: 10 }}>
        <div className="col-md-4">
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Legacy Pending Bills</div>
            <div className={styles.statValue}>{stats.legacyPending}</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Mapped Records</div>
            <div className={styles.statValue}>{stats.mappedCount}</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Direct Bills</div>
            <div className={styles.statValue}>{stats.directCount}</div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-md-4">
          <Link href="/accounts/bmt/legacy-mapping" className={`btn btn-outline-primary w-100 ${styles.quickLinkBtn}`}>
            <i className="bi bi-diagram-3-fill me-1" /> Open Legacy Mapping
          </Link>
        </div>
        <div className="col-md-4">
          <Link href="/accounts/bmt/direct-bills" className={`btn btn-outline-primary w-100 ${styles.quickLinkBtn}`}>
            <i className="bi bi-receipt-cutoff me-1" /> Open Direct Bills
          </Link>
        </div>
        <div className="col-md-4">
          <Link href="/accounts/bmt/mapping-history" className={`btn btn-outline-primary w-100 ${styles.quickLinkBtn}`}>
            <i className="bi bi-clock-history me-1" /> Open Mapping History
          </Link>
        </div>
      </div>
    </BmtShell>
  )
}
