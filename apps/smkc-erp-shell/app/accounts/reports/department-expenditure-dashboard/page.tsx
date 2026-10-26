'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import bmtStyles from '@/app/accounts/bmt/components/bmt-ui.module.css'

interface ProposalDetail {
  proposalNo: string
  proposalDate: string
  workName: string
  department: string
  proposalType: string
  budgetHead: string
  primaryBookEntry: string
  finalBookEntry: string
  qualifiedAmount: number
  status: string
  workOrderGenerated: boolean
  workOrderNo?: string
}

interface WorkOrderDetail {
  workOrderNo: string
  workOrderDate: string
  workName: string
  agency: string
  approvedAmount: number
  workOrderAmount: number
  department: string
  status: string
}

interface DashboardDepartment {
  departmentId: number
  departmentName: string
  departmentProposalCount: number
  qualifiedProposalCount: number
  primaryEntryCount: number
  finalEntryCount: number
  proposalAmount: number
  workOrderCount: number
  workOrderAmount: number
  workOrderConversionPct: number
  proposalShare: number
  proposalType: string
  departmentStatus: string
  latestProposalNo: string
  latestWoNo: string
  proposalDetails: ProposalDetail[]
  workOrderDetails: WorkOrderDetail[]
}

interface DashboardSummary {
  financialYear: string
  departmentProposals: number
  qualifiedProposals: number
  proposalAmount: number
  departmentCount: number
  workOrderCount: number
  workOrderAmount: number
  workOrderDepartmentCount: number
}

interface DashboardApiPayload {
  summary: DashboardSummary
  departments: DashboardDepartment[]
}

const CARD_STYLE: React.CSSProperties = {
  background: '#ffffff',
  border: '1px solid #dfeaf4',
  borderRadius: 14,
  boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
}

const ACTION_BUTTON_BASE: React.CSSProperties = {
  borderRadius: 10,
  border: '1px solid transparent',
  padding: '8px 14px',
  fontSize: '0.85rem',
  fontWeight: 700,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  cursor: 'pointer',
  transition: 'all 0.2s ease',
}

const DETAIL_PAGE_SIZE = 5

function formatIndianNumber(value: number): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(value || 0))
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(value || 0))
}

function formatCrore(value: number): string {
  const crore = value / 10000000
  return `₹ ${crore >= 100 ? crore.toFixed(1) : crore.toFixed(2)} Cr`
}

function getFinancialYearOptions(): string[] {
  const today = new Date()
  const base = today.getMonth() >= 3 ? today.getFullYear() : today.getFullYear() - 1
  return [
    `${base - 4}-${base - 3}`,
    `${base - 3}-${base - 2}`,
    `${base - 2}-${base - 1}`,
    `${base - 1}-${base}`,
    `${base}-${base + 1}`,
    `${base + 1}-${base + 2}`,
  ]
}

function getDefaultFinancialYear(options: string[]): string {
  const today = new Date()
  const base = today.getMonth() >= 3 ? today.getFullYear() : today.getFullYear() - 1
  const current = `${base}-${base + 1}`
  return options.includes(current) ? current : options[options.length - 2] ?? options[0] ?? `${base}-${base + 1}`
}

function hasBookEntryDone(value?: string): boolean {
  return typeof value === 'string' && value.trim().length > 0
}

function buildCsv(data: DashboardDepartment[]): string {
  const lines = [
    ['Department', 'Department Proposed Proposals', 'Proposal Amount', 'Primary Entries', 'Final Entries', 'Work Order Count', 'Work Order Amount', 'WO Conversion %'],
    ...data.map((dept) => [
      dept.departmentName,
      dept.departmentProposalCount,
      dept.proposalAmount,
      dept.primaryEntryCount,
      dept.finalEntryCount,
      dept.workOrderCount,
      dept.workOrderAmount,
      `${dept.workOrderConversionPct.toFixed(1)}%`,
    ]),
  ]

  return lines
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\r\n')
}

export default function DepartmentExpenditureDashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<DashboardApiPayload | null>(null)
  const [financialYear, setFinancialYear] = useState<string>('')
  const [departmentFilter, setDepartmentFilter] = useState('All')
  const [proposalTypeFilter, setProposalTypeFilter] = useState('All')
  const [budgetHeadFilter, setBudgetHeadFilter] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<number | null>(null)
  const [workOrderMode, setWorkOrderMode] = useState<'count' | 'amount'>('count')
  const [proposalDetailPage, setProposalDetailPage] = useState(1)
  const [workOrderDetailPage, setWorkOrderDetailPage] = useState(1)

  const financialYearOptions = useMemo(() => getFinancialYearOptions(), [])

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams()
      const year = financialYear || getDefaultFinancialYear(financialYearOptions)
      params.set('financialYear', year)
      if (departmentFilter !== 'All') params.set('department', departmentFilter)
      if (proposalTypeFilter !== 'All') params.set('proposalType', proposalTypeFilter)
      if (budgetHeadFilter !== 'All') params.set('budgetHead', budgetHeadFilter)

      const response = await fetch(`/api/accounts/reports/department-expenditure-dashboard?${params.toString()}`, {
        cache: 'no-store',
      })

      const payload = await response.json().catch(() => null) as { success?: boolean; data?: DashboardApiPayload; message?: string }

      if (!response.ok || !payload?.success || !payload.data) {
        throw new Error(payload?.message || 'Unable to load dashboard data')
      }

      setData(payload.data)
      const resolvedFinancialYear = payload.data.summary?.financialYear
      if (resolvedFinancialYear && resolvedFinancialYear !== financialYear) {
        setFinancialYear(resolvedFinancialYear)
      }
      setSelectedDepartmentId(payload.data.departments[0]?.departmentId ?? null)
      setPage(1)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load dashboard data')
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [budgetHeadFilter, departmentFilter, financialYear, financialYearOptions, proposalTypeFilter])

  useEffect(() => {
    const fallbackYear = getDefaultFinancialYear(financialYearOptions)
    setFinancialYear(fallbackYear)
    setSidebarOpen(window.innerWidth > 720)
  }, [financialYearOptions])

  useEffect(() => {
    if (financialYear) {
      void loadDashboard()
    }
  }, [loadDashboard, financialYear])

  const selectedDepartment = useMemo(() => {
    if (!data) return null
    return data.departments.find((dept) => dept.departmentId === selectedDepartmentId) ?? data.departments[0] ?? null
  }, [data, selectedDepartmentId])

  const selectedProposalDetails = selectedDepartment?.proposalDetails ?? []
  const selectedWorkOrderDetails = selectedDepartment?.workOrderDetails ?? []

  const proposalDetailPageCount = useMemo(
    () => Math.max(1, Math.ceil(selectedProposalDetails.length / DETAIL_PAGE_SIZE)),
    [selectedProposalDetails]
  )

  const workOrderDetailPageCount = useMemo(
    () => Math.max(1, Math.ceil(selectedWorkOrderDetails.length / DETAIL_PAGE_SIZE)),
    [selectedWorkOrderDetails]
  )

  const pagedProposalDetails = useMemo(() => {
    const start = (proposalDetailPage - 1) * DETAIL_PAGE_SIZE
    return selectedProposalDetails.slice(start, start + DETAIL_PAGE_SIZE)
  }, [proposalDetailPage, selectedProposalDetails])

  const pagedWorkOrderDetails = useMemo(() => {
    const start = (workOrderDetailPage - 1) * DETAIL_PAGE_SIZE
    return selectedWorkOrderDetails.slice(start, start + DETAIL_PAGE_SIZE)
  }, [workOrderDetailPage, selectedWorkOrderDetails])

  useEffect(() => {
    setProposalDetailPage(1)
    setWorkOrderDetailPage(1)
  }, [selectedDepartmentId])

  useEffect(() => {
    setProposalDetailPage((current) => Math.min(current, proposalDetailPageCount))
  }, [proposalDetailPageCount])

  useEffect(() => {
    setWorkOrderDetailPage((current) => Math.min(current, workOrderDetailPageCount))
  }, [workOrderDetailPageCount])

  const departmentOptions = useMemo(() => {
    if (!data) return []
    return ['All', ...data.departments.map((dept) => dept.departmentName)]
  }, [data])

  const filteredDepartments = useMemo(() => {
    if (!data) return []

    let rows = data.departments
      .map((dept) => {
        const validProposalDetails = dept.proposalDetails.filter((detail) =>
          hasBookEntryDone(detail.primaryBookEntry) || hasBookEntryDone(detail.finalBookEntry)
        )

        return {
          ...dept,
          proposalDetails: validProposalDetails,
          workOrderDetails: dept.workOrderDetails,
        }
      })
      .filter((dept) => dept.proposalDetails.length > 0 || dept.workOrderDetails.length > 0)

    if (departmentFilter !== 'All') {
      rows = rows.filter((dept) => dept.departmentName === departmentFilter)
    }

    if (proposalTypeFilter !== 'All') {
      rows = rows.filter((dept) => dept.proposalType === proposalTypeFilter)
    }

    if (budgetHeadFilter !== 'All') {
      rows = rows.filter((dept) => dept.proposalDetails.some((detail) => detail.budgetHead === budgetHeadFilter) || dept.workOrderDetails.some((detail) => detail.workOrderAmount > 0))
    }

    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase()
      rows = rows.filter((dept) => dept.departmentName.toLowerCase().includes(term) || dept.latestProposalNo.toLowerCase().includes(term))
    }

    return rows.sort((a, b) => b.proposalAmount - a.proposalAmount)
  }, [budgetHeadFilter, data, departmentFilter, proposalTypeFilter, searchTerm])

  const summary = useMemo(() => {
    const rows = filteredDepartments.length > 0 ? filteredDepartments : data?.departments ?? []
    const departmentProposals = rows.reduce((sum, dept) => sum + (dept.departmentProposalCount || dept.qualifiedProposalCount || 0), 0)
    return {
      departmentProposals,
      qualifiedProposals: departmentProposals,
      proposalAmount: rows.reduce((sum, dept) => sum + dept.proposalAmount, 0),
      departmentCount: new Set(rows.map((dept) => dept.departmentName)).size,
      workOrderCount: rows.reduce((sum, dept) => sum + dept.workOrderCount, 0),
      workOrderAmount: rows.reduce((sum, dept) => sum + dept.workOrderAmount, 0),
      workOrderDepartmentCount: rows.filter((dept) => dept.workOrderCount > 0).length,
    }
  }, [data, filteredDepartments])

  const maxDepartmentProposal = useMemo(() => Math.max(...filteredDepartments.map((dept) => dept.proposalAmount), 1), [filteredDepartments])
  const maxDepartmentWorkOrder = useMemo(() => {
    if (workOrderMode === 'count') return Math.max(...filteredDepartments.map((dept) => dept.workOrderCount), 1)
    return Math.max(...filteredDepartments.map((dept) => dept.workOrderAmount), 1)
  }, [filteredDepartments, workOrderMode])

  const paginatedRows = useMemo(() => {
    const rows = filteredDepartments
    const limit = 10
    const start = (page - 1) * limit
    return rows.slice(start, start + limit)
  }, [filteredDepartments, page])

  const pageCount = Math.max(1, Math.ceil(filteredDepartments.length / 10))

  const resetFilters = useCallback(() => {
    setDepartmentFilter('All')
    setProposalTypeFilter('All')
    setBudgetHeadFilter('All')
    setSearchTerm('')
    setPage(1)
  }, [])

  const exportCsv = useCallback(() => {
    if (!filteredDepartments.length) return
    const csv = buildCsv(filteredDepartments)
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `SMKC_Department_Expenditure_WorkOrder_FY_${financialYear}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }, [filteredDepartments, financialYear])

  const exportExcel = useCallback(async () => {
    if (!filteredDepartments.length) return
    const XLSX = await import('xlsx')
    const rows = [
      ['Department', 'Department Proposed Proposals', 'Proposal Amount', 'Primary Entries', 'Final Entries', 'Work Order Count', 'Work Order Amount', 'WO Conversion %'],
      ...filteredDepartments.map((dept) => [
        dept.departmentName,
        dept.departmentProposalCount || dept.qualifiedProposalCount,
        dept.proposalAmount,
        dept.primaryEntryCount,
        dept.finalEntryCount,
        dept.workOrderCount,
        dept.workOrderAmount,
        `${dept.workOrderConversionPct.toFixed(1)}%`,
      ]),
    ]
    const workbook = XLSX.utils.book_new()
    const sheet = XLSX.utils.aoa_to_sheet(rows)
    sheet['!cols'] = [
      { wch: 26 }, { wch: 18 }, { wch: 18 }, { wch: 16 }, { wch: 16 }, { wch: 18 }, { wch: 18 }, { wch: 15 },
    ]
    XLSX.utils.book_append_sheet(workbook, sheet, 'Department Dashboard')
    XLSX.writeFile(workbook, `SMKC_Department_Expenditure_WorkOrder_FY_${financialYear}.xlsx`)
  }, [filteredDepartments, financialYear])

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f3f7fb', fontFamily: "'Segoe UI', 'Noto Sans Devanagari', sans-serif" }}>
      <DeptSidebar deptKey="accounts" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((value) => !value)} />

      <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <div className="report-content-scroll" style={{ padding: '12px 22px 28px' }}>
          <div className="report-top-panel" style={{ background: '#f0f4f8', borderBottom: '1px solid #dfeaf4', padding: '14px 18px 12px', borderRadius: 14, marginBottom: 16 }}>
            <nav className="dash-breadcrumb" aria-label="Breadcrumb" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: '0.78rem', color: '#597088', marginBottom: 10 }}>
              <Link href="/accounts/dashboard" style={{ color: '#1d5a9d', textDecoration: 'none' }}>Accounts</Link>
              <span>/</span>
              <span>Reports</span>
              <span>/</span>
              <span style={{ color: '#2f3d4d', fontWeight: 700 }}>Department Expenditure &amp; Work Order Dashboard</span>
            </nav>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <h1 style={{ margin: 0, fontSize: 'clamp(1.5rem, 2vw, 2.2rem)', color: '#1b2a3a', fontWeight: 800 }}>Department Expenditure &amp; Work Order Dashboard</h1>
                <div style={{ marginTop: 4, color: '#5f7387', fontWeight: 600 }}>Accounts Department – SMKC ERP</div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" style={{ ...ACTION_BUTTON_BASE, color: '#0c4a6e', background: '#e0f2fe', borderColor: '#bae6fd' }} onClick={() => void loadDashboard()}>
                  <i className="bi bi-arrow-clockwise" aria-hidden="true" /> Refresh
                </button>
                <button type="button" style={{ ...ACTION_BUTTON_BASE, color: '#fff', background: '#16a34a', borderColor: '#15803d' }} onClick={exportExcel}>
                  <i className="bi bi-file-earmark-excel-fill" aria-hidden="true" /> Export Excel
                </button>
              </div>
            </div>

            <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
              <div>
                <label style={{ display: 'block', marginBottom: 4, fontSize: '0.75rem', fontWeight: 700, color: '#52677c' }}>Financial Year</label>
                <select value={financialYear} onChange={(event) => setFinancialYear(event.target.value)} style={{ width: '100%', border: '1px solid #c7d8e8', borderRadius: 8, padding: '8px 10px', background: '#fff' }}>
                  {financialYearOptions.map((year) => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: 4, fontSize: '0.75rem', fontWeight: 700, color: '#52677c' }}>Department</label>
                <select value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)} style={{ width: '100%', border: '1px solid #c7d8e8', borderRadius: 8, padding: '8px 10px', background: '#fff' }}>
                  {departmentOptions.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: 4, fontSize: '0.75rem', fontWeight: 700, color: '#52677c' }}>Proposal Type</label>
                <select value={proposalTypeFilter} onChange={(event) => setProposalTypeFilter(event.target.value)} style={{ width: '100%', border: '1px solid #c7d8e8', borderRadius: 8, padding: '8px 10px', background: '#fff' }}>
                  {['All', 'Tender', 'Quotation'].map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: 4, fontSize: '0.75rem', fontWeight: 700, color: '#52677c' }}>Budget Head</label>
                <select value={budgetHeadFilter} onChange={(event) => setBudgetHeadFilter(event.target.value)} style={{ width: '100%', border: '1px solid #c7d8e8', borderRadius: 8, padding: '8px 10px', background: '#fff' }}>
                  {['All', '2215-81-001-01', '2215-81-001-03', '2215-81-004-02'].map((head) => (
                    <option key={head} value={head}>{head}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
              <button type="button" onClick={resetFilters} style={{ ...ACTION_BUTTON_BASE, color: '#334155', background: '#f8fafc', borderColor: '#dfe9f2' }}>
                <i className="bi bi-arrow-counterclockwise" aria-hidden="true" /> Reset Filters
              </button>
            </div>
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 240, color: '#425466', fontWeight: 600 }}>
              <div className="spinner-border text-primary" role="status" style={{ marginRight: 10 }} /> Loading dashboard...
            </div>
          ) : error ? (
            <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', color: '#9a4d00', borderRadius: 12, padding: '16px 18px' }}>
              {error}
            </div>
          ) : (
            <>
              <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12, marginBottom: 18 }}>
                {[
                  { label: 'Booked Department Proposals', value: summary.departmentProposals, icon: 'bi-file-earmark-text-fill', color: '#2563eb' },
                  { label: 'Booked Proposal Amount', value: formatCrore(summary.proposalAmount), icon: 'bi-currency-rupee', color: '#0f766e' },
                  { label: 'Departments with Expenditure', value: summary.departmentCount, icon: 'bi-building', color: '#7c3aed' },
                  { label: 'Total Work Orders', value: summary.workOrderCount, icon: 'bi-clipboard-check-fill', color: '#0ea5e9' },
                  { label: 'Total Work Order Value', value: formatCrore(summary.workOrderAmount), icon: 'bi-bank2', color: '#16a34a' },
                  { label: 'Departments with Work Orders', value: summary.workOrderDepartmentCount, icon: 'bi-diagram-3-fill', color: '#f59e0b' },
                ].map((card) => (
                  <div key={card.label} style={{ ...CARD_STYLE, padding: '12px 14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#64748b', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      <span>{card.label}</span>
                      <i className={`bi ${card.icon}`} style={{ color: card.color, fontSize: '1rem' }} aria-hidden="true" />
                    </div>
                    <div style={{ marginTop: 10, fontWeight: 800, fontSize: '1.4rem', color: '#1e293b' }}>{card.value}</div>
                  </div>
                ))}
              </section>

              <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: 16, marginBottom: 18 }}>
                <div style={{ ...CARD_STYLE, padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <h2 style={{ margin: 0, fontSize: '1.05rem', color: '#1f2937' }}>Department-wise Proposal Expenditure</h2>
                    <span style={{ fontSize: '0.72rem', color: '#64748b', background: '#eff6ff', borderRadius: 999, padding: '4px 8px' }}>Primary/Final entry based</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 420, overflowY: 'auto', paddingRight: 4 }}>
                    {filteredDepartments.map((dept) => (
                      <button
                        type="button"
                        key={dept.departmentId}
                        onClick={() => setSelectedDepartmentId(dept.departmentId)}
                        style={{
                          border: selectedDepartmentId === dept.departmentId ? '1px solid #93c5fd' : '1px solid #e2e8f0',
                          background: selectedDepartmentId === dept.departmentId ? '#f8fbff' : '#fff',
                          borderRadius: 12,
                          padding: '8px 10px',
                          textAlign: 'left',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', marginBottom: 6 }}>
                          <span style={{ fontWeight: 700, color: '#22314a' }}>{dept.departmentName}</span>
                          <span style={{ color: '#475569' }}>{formatCrore(dept.proposalAmount)}</span>
                        </div>
                        <div style={{ height: 10, borderRadius: 999, background: '#ecf3fb', overflow: 'hidden' }}>
                          <div style={{ width: `${Math.min((dept.proposalAmount / maxDepartmentProposal) * 100, 100)}%`, height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #2563eb, #60a5fa)' }} />
                        </div>
                        <div style={{ marginTop: 6, display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.72rem' }}>
                          <span>{dept.departmentProposalCount || dept.qualifiedProposalCount} proposals with book entry</span>
                          <span>{((dept.proposalAmount / summary.proposalAmount) * 100 || 0).toFixed(1)}% share</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ ...CARD_STYLE, padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 8, flexWrap: 'wrap' }}>
                    <h2 style={{ margin: 0, fontSize: '1.05rem', color: '#1f2937' }}>Department-wise Work Orders</h2>
                    <div style={{ display: 'flex', gap: 6, background: '#f8fafc', borderRadius: 10, padding: 4, border: '1px solid #e2e8f0' }}>
                      {(['count', 'amount'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setWorkOrderMode(mode)}
                          style={{
                            border: 'none',
                            background: workOrderMode === mode ? '#1d4ed8' : 'transparent',
                            color: workOrderMode === mode ? '#ffffff' : '#475569',
                            borderRadius: 8,
                            padding: '6px 10px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {mode === 'count' ? 'Count' : 'Amount'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 420, overflowY: 'auto', paddingRight: 4 }}>
                    {filteredDepartments.map((dept) => {
                      const amount = workOrderMode === 'count' ? dept.workOrderCount : dept.workOrderAmount
                      const percent = Math.min((amount / maxDepartmentWorkOrder) * 100, 100)
                      return (
                        <button
                          key={`${dept.departmentId}-wo`}
                          type="button"
                          onClick={() => setSelectedDepartmentId(dept.departmentId)}
                          style={{
                            border: selectedDepartmentId === dept.departmentId ? '1px solid #86efac' : '1px solid #e2e8f0',
                            background: selectedDepartmentId === dept.departmentId ? '#f0fdf4' : '#fff',
                            borderRadius: 12,
                            padding: '8px 10px',
                            textAlign: 'left',
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', marginBottom: 6 }}>
                            <span style={{ fontWeight: 700, color: '#22314a' }}>{dept.departmentName}</span>
                            <span style={{ color: '#475569' }}>{workOrderMode === 'count' ? `${dept.workOrderCount} WOs` : formatCrore(dept.workOrderAmount)}</span>
                          </div>
                          <div style={{ height: 10, borderRadius: 999, background: '#edfdf5', overflow: 'hidden' }}>
                            <div style={{ width: `${percent}%`, height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #16a34a, #4ade80)' }} />
                          </div>
                          <div style={{ marginTop: 6, display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.72rem' }}>
                            <span>{dept.workOrderCount} generated</span>
                            <span>{dept.workOrderConversionPct.toFixed(1)}% conversion</span>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </section>

              <section style={{ ...CARD_STYLE, padding: 14, marginBottom: 18 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.05rem', color: '#1f2937' }}>Combined Department Performance</h2>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(event) => {
                        setSearchTerm(event.target.value)
                        setPage(1)
                      }}
                      placeholder="Search department..."
                      style={{ border: '1px solid #cfe0ee', borderRadius: 8, padding: '8px 10px', minWidth: 180, background: '#fff' }}
                    />
                    <button type="button" style={{ ...ACTION_BUTTON_BASE, color: '#fff', background: '#0f766e', borderColor: '#0f766e' }} onClick={exportCsv}>
                      <i className="bi bi-download" aria-hidden="true" /> Export CSV
                    </button>
                  </div>
                </div>

                <div style={{ overflowX: 'auto', border: '1px solid #cbd5e1', borderRadius: 10 }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 940 }}>
                    <thead>
                      <tr style={{ background: '#f8fafc' }}>
                        <th style={{ padding: '12px 10px', textAlign: 'left', borderBottom: '1px solid #cbd5e1', color: '#3d5166', fontSize: '0.78rem', textTransform: 'uppercase' }}>Department</th>
                        <th style={{ padding: '12px 10px', textAlign: 'right', borderBottom: '1px solid #cbd5e1', color: '#3d5166', fontSize: '0.78rem', textTransform: 'uppercase' }}>Department Proposals</th>
                        <th style={{ padding: '12px 10px', textAlign: 'right', borderBottom: '1px solid #cbd5e1', color: '#3d5166', fontSize: '0.78rem', textTransform: 'uppercase' }}>Proposal Amount</th>
                        <th style={{ padding: '12px 10px', textAlign: 'right', borderBottom: '1px solid #cbd5e1', color: '#3d5166', fontSize: '0.78rem', textTransform: 'uppercase' }}>Work Orders</th>
                        <th style={{ padding: '12px 10px', textAlign: 'right', borderBottom: '1px solid #cbd5e1', color: '#3d5166', fontSize: '0.78rem', textTransform: 'uppercase' }}>Work Order Amount</th>
                        <th style={{ padding: '12px 10px', textAlign: 'right', borderBottom: '1px solid #cbd5e1', color: '#3d5166', fontSize: '0.78rem', textTransform: 'uppercase' }}>WO Conversion %</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedRows.map((dept) => (
                        <tr key={dept.departmentId} onClick={() => setSelectedDepartmentId(dept.departmentId)} style={{ cursor: 'pointer', background: selectedDepartmentId === dept.departmentId ? '#f8fbff' : 'transparent' }}>
                          <td style={{ padding: '11px 10px', borderBottom: '1px solid #d7e0ea', fontWeight: 700, color: '#1f2d3d' }}>{dept.departmentName}</td>
                          <td style={{ padding: '11px 10px', borderBottom: '1px solid #d7e0ea', textAlign: 'right', color: '#334155' }}>{dept.departmentProposalCount || dept.qualifiedProposalCount}</td>
                          <td style={{ padding: '11px 10px', borderBottom: '1px solid #d7e0ea', textAlign: 'right', color: '#334155' }}>{formatCurrency(dept.proposalAmount)}</td>
                          <td style={{ padding: '11px 10px', borderBottom: '1px solid #d7e0ea', textAlign: 'right', color: '#334155' }}>{dept.workOrderCount}</td>
                          <td style={{ padding: '11px 10px', borderBottom: '1px solid #d7e0ea', textAlign: 'right', color: '#334155' }}>{formatCurrency(dept.workOrderAmount)}</td>
                          <td style={{ padding: '11px 10px', borderBottom: '1px solid #d7e0ea', textAlign: 'right', color: '#334155' }}>{dept.workOrderConversionPct.toFixed(1)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ color: '#64748b', fontSize: '0.8rem' }}>
                    Showing {paginatedRows.length} of {filteredDepartments.length} departments
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <button type="button" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1} style={{ ...ACTION_BUTTON_BASE, color: '#334155', background: '#fff', borderColor: '#dfeaf4', opacity: page === 1 ? 0.5 : 1, cursor: page === 1 ? 'not-allowed' : 'pointer' }}>
                      Prev
                    </button>
                    <span style={{ fontSize: '0.8rem', color: '#475569', fontWeight: 700 }}>{page} / {pageCount}</span>
                    <button type="button" onClick={() => setPage((value) => Math.min(pageCount, value + 1))} disabled={page >= pageCount} style={{ ...ACTION_BUTTON_BASE, color: '#334155', background: '#fff', borderColor: '#dfeaf4', opacity: page >= pageCount ? 0.5 : 1, cursor: page >= pageCount ? 'not-allowed' : 'pointer' }}>
                      Next
                    </button>
                  </div>
                </div>
              </section>

              {selectedDepartment && (
                <section style={{ ...CARD_STYLE, padding: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
                    <div>
                      <h3 style={{ margin: 0, color: '#1f2937' }}>{selectedDepartment.departmentName}</h3>
                      <div style={{ color: '#64748b', fontSize: '0.82rem', marginTop: 4 }}>Latest proposal: {selectedDepartment.latestProposalNo} • Latest WO: {selectedDepartment.latestWoNo}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ background: '#e0f2fe', color: '#075985', borderRadius: 999, padding: '5px 10px', fontSize: '0.72rem', fontWeight: 700 }}>Department Proposals: {selectedDepartment.departmentProposalCount || selectedDepartment.qualifiedProposalCount}</span>
                      <span style={{ background: '#dcfce7', color: '#166534', borderRadius: 999, padding: '5px 10px', fontSize: '0.72rem', fontWeight: 700 }}>Work Orders: {selectedDepartment.workOrderCount}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ background: '#f8fafc', border: '1px solid #bfdbfe', borderRadius: 12, padding: 12 }}>
                      <h4 style={{ margin: '0 0 10px', fontSize: '0.96rem', color: '#1f2937' }}>Proposal Details</h4>
                      <div style={{ maxHeight: 380, overflow: 'auto', border: '1px solid #bfdbfe', borderRadius: 10, background: '#fff' }}>
                        {selectedProposalDetails.length > 0 ? (
                          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 860 }}>
                            <thead>
                              <tr style={{ background: '#f0f7ff' }}>
                                <th style={{ position: 'sticky', top: 0, zIndex: 1, padding: '10px 8px', textAlign: 'left', borderBottom: '1px solid #bfdbfe', color: '#3d5166', fontSize: '0.74rem', textTransform: 'uppercase', background: '#f0f7ff' }}>Proposal No</th>
                                <th style={{ position: 'sticky', top: 0, zIndex: 1, padding: '10px 8px', textAlign: 'left', borderBottom: '1px solid #bfdbfe', color: '#3d5166', fontSize: '0.74rem', textTransform: 'uppercase', background: '#f0f7ff' }}>Work Name</th>
                                <th style={{ position: 'sticky', top: 0, zIndex: 1, padding: '10px 8px', textAlign: 'left', borderBottom: '1px solid #bfdbfe', color: '#3d5166', fontSize: '0.74rem', textTransform: 'uppercase', background: '#f0f7ff' }}>Type</th>
                                <th style={{ position: 'sticky', top: 0, zIndex: 1, padding: '10px 8px', textAlign: 'left', borderBottom: '1px solid #bfdbfe', color: '#3d5166', fontSize: '0.74rem', textTransform: 'uppercase', background: '#f0f7ff' }}>Budget Head</th>
                                <th style={{ position: 'sticky', top: 0, zIndex: 1, padding: '10px 8px', textAlign: 'left', borderBottom: '1px solid #bfdbfe', color: '#3d5166', fontSize: '0.74rem', textTransform: 'uppercase', background: '#f0f7ff' }}>Primary</th>
                                <th style={{ position: 'sticky', top: 0, zIndex: 1, padding: '10px 8px', textAlign: 'left', borderBottom: '1px solid #bfdbfe', color: '#3d5166', fontSize: '0.74rem', textTransform: 'uppercase', background: '#f0f7ff' }}>Final</th>
                                <th style={{ position: 'sticky', top: 0, zIndex: 1, padding: '10px 8px', textAlign: 'right', borderBottom: '1px solid #bfdbfe', color: '#3d5166', fontSize: '0.74rem', textTransform: 'uppercase', background: '#f0f7ff' }}>Amount</th>
                                <th style={{ position: 'sticky', top: 0, zIndex: 1, padding: '10px 8px', textAlign: 'left', borderBottom: '1px solid #bfdbfe', color: '#3d5166', fontSize: '0.74rem', textTransform: 'uppercase', background: '#f0f7ff' }}>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {pagedProposalDetails.map((proposal) => (
                                <tr key={`${proposal.proposalNo}-${proposal.workName}`}>
                                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #dbeafe', color: '#1f2d3d', fontWeight: 700 }}>{proposal.proposalNo}</td>
                                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #dbeafe', color: '#334155', minWidth: 220 }}>{proposal.workName}</td>
                                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #dbeafe', color: '#334155' }}>{proposal.proposalType}</td>
                                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #dbeafe', color: '#334155' }}>{proposal.budgetHead}</td>
                                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #dbeafe', color: '#334155' }}>{proposal.primaryBookEntry || '—'}</td>
                                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #dbeafe', color: '#334155' }}>{proposal.finalBookEntry || '—'}</td>
                                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #dbeafe', color: '#334155', textAlign: 'right', whiteSpace: 'nowrap' }}>{formatCurrency(proposal.qualifiedAmount)}</td>
                                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #dbeafe', color: '#334155', whiteSpace: 'nowrap' }}>{proposal.status}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <div style={{ color: '#64748b', fontSize: '0.85rem', padding: 12 }}>No detailed proposal rows are available for this department in the current filtered view.</div>
                        )}
                      </div>
                      {selectedProposalDetails.length > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, gap: 8, flexWrap: 'wrap' }}>
                          <div style={{ color: '#64748b', fontSize: '0.78rem' }}>
                            Showing {pagedProposalDetails.length} of {selectedProposalDetails.length} proposals
                          </div>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <button
                              type="button"
                              onClick={() => setProposalDetailPage((value) => Math.max(1, value - 1))}
                              disabled={proposalDetailPage === 1}
                              style={{ ...ACTION_BUTTON_BASE, color: '#334155', background: '#fff', borderColor: '#dfeaf4', opacity: proposalDetailPage === 1 ? 0.5 : 1, cursor: proposalDetailPage === 1 ? 'not-allowed' : 'pointer', padding: '6px 10px' }}
                            >
                              Prev
                            </button>
                            <span style={{ fontSize: '0.78rem', color: '#475569', fontWeight: 700 }}>
                              {proposalDetailPage} / {proposalDetailPageCount}
                            </span>
                            <button
                              type="button"
                              onClick={() => setProposalDetailPage((value) => Math.min(proposalDetailPageCount, value + 1))}
                              disabled={proposalDetailPage >= proposalDetailPageCount}
                              style={{ ...ACTION_BUTTON_BASE, color: '#334155', background: '#fff', borderColor: '#dfeaf4', opacity: proposalDetailPage >= proposalDetailPageCount ? 0.5 : 1, cursor: proposalDetailPage >= proposalDetailPageCount ? 'not-allowed' : 'pointer', padding: '6px 10px' }}
                            >
                              Next
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div style={{ background: '#f8fafc', border: '1px solid #bbf7d0', borderRadius: 12, padding: 12 }}>
                      <h4 style={{ margin: '0 0 10px', fontSize: '0.96rem', color: '#1f2937' }}>Work Order Details</h4>
                      <div style={{ maxHeight: 380, overflow: 'auto', border: '1px solid #bbf7d0', borderRadius: 10, background: '#fff' }}>
                        {selectedWorkOrderDetails.length > 0 ? (
                          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760 }}>
                            <thead>
                              <tr style={{ background: '#f0fdf4' }}>
                                <th style={{ position: 'sticky', top: 0, zIndex: 1, padding: '10px 8px', textAlign: 'left', borderBottom: '1px solid #bbf7d0', color: '#3d5166', fontSize: '0.74rem', textTransform: 'uppercase', background: '#f0fdf4' }}>WO No</th>
                                <th style={{ position: 'sticky', top: 0, zIndex: 1, padding: '10px 8px', textAlign: 'left', borderBottom: '1px solid #bbf7d0', color: '#3d5166', fontSize: '0.74rem', textTransform: 'uppercase', background: '#f0fdf4' }}>Work Name</th>
                                <th style={{ position: 'sticky', top: 0, zIndex: 1, padding: '10px 8px', textAlign: 'left', borderBottom: '1px solid #bbf7d0', color: '#3d5166', fontSize: '0.74rem', textTransform: 'uppercase', background: '#f0fdf4' }}>Agency</th>
                                <th style={{ position: 'sticky', top: 0, zIndex: 1, padding: '10px 8px', textAlign: 'right', borderBottom: '1px solid #bbf7d0', color: '#3d5166', fontSize: '0.74rem', textTransform: 'uppercase', background: '#f0fdf4' }}>Approved</th>
                                <th style={{ position: 'sticky', top: 0, zIndex: 1, padding: '10px 8px', textAlign: 'right', borderBottom: '1px solid #bbf7d0', color: '#3d5166', fontSize: '0.74rem', textTransform: 'uppercase', background: '#f0fdf4' }}>WO Amount</th>
                                <th style={{ position: 'sticky', top: 0, zIndex: 1, padding: '10px 8px', textAlign: 'left', borderBottom: '1px solid #bbf7d0', color: '#3d5166', fontSize: '0.74rem', textTransform: 'uppercase', background: '#f0fdf4' }}>WO Issue Date</th>
                              </tr>
                            </thead>
                            <tbody className={bmtStyles.legacyMarathiText}>
                              {pagedWorkOrderDetails.map((wo) => (
                                <tr key={`${wo.workOrderNo}-${wo.workName}`}>
                                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #dcfce7', color: '#1f2d3d', fontWeight: 700 }}>{wo.workOrderNo}</td>
                                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #dcfce7', color: '#334155', minWidth: 220 }}>{wo.workName}</td>
                                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #dcfce7', color: '#334155' }}>{wo.agency}</td>
                                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #dcfce7', color: '#334155', textAlign: 'right', whiteSpace: 'nowrap' }}>{formatCurrency(wo.approvedAmount)}</td>
                                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #dcfce7', color: '#334155', textAlign: 'right', whiteSpace: 'nowrap' }}>{formatCurrency(wo.workOrderAmount)}</td>
                                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #dcfce7', color: '#334155', whiteSpace: 'nowrap' }}>{wo.workOrderDate || '—'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <div style={{ color: '#64748b', fontSize: '0.85rem', padding: 12 }}>No work order rows are available for this department in the current filtered view.</div>
                        )}
                      </div>
                      {selectedWorkOrderDetails.length > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, gap: 8, flexWrap: 'wrap' }}>
                          <div style={{ color: '#64748b', fontSize: '0.78rem' }}>
                            Showing {pagedWorkOrderDetails.length} of {selectedWorkOrderDetails.length} work orders
                          </div>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <button
                              type="button"
                              onClick={() => setWorkOrderDetailPage((value) => Math.max(1, value - 1))}
                              disabled={workOrderDetailPage === 1}
                              style={{ ...ACTION_BUTTON_BASE, color: '#334155', background: '#fff', borderColor: '#dfeaf4', opacity: workOrderDetailPage === 1 ? 0.5 : 1, cursor: workOrderDetailPage === 1 ? 'not-allowed' : 'pointer', padding: '6px 10px' }}
                            >
                              Prev
                            </button>
                            <span style={{ fontSize: '0.78rem', color: '#475569', fontWeight: 700 }}>
                              {workOrderDetailPage} / {workOrderDetailPageCount}
                            </span>
                            <button
                              type="button"
                              onClick={() => setWorkOrderDetailPage((value) => Math.min(workOrderDetailPageCount, value + 1))}
                              disabled={workOrderDetailPage >= workOrderDetailPageCount}
                              style={{ ...ACTION_BUTTON_BASE, color: '#334155', background: '#fff', borderColor: '#dfeaf4', opacity: workOrderDetailPage >= workOrderDetailPageCount ? 0.5 : 1, cursor: workOrderDetailPage >= workOrderDetailPageCount ? 'not-allowed' : 'pointer', padding: '6px 10px' }}
                            >
                              Next
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}
