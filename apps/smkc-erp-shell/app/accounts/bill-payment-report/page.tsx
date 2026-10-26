'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import DeptSidebar from '@/app/components/DeptSidebar'

// ── Types ─────────────────────────────────────────────────────────────────────

interface BillPaymentRow {
  finYear: string
  acSubhead: string
  acSubheadName: string
  totalBudgetAmount: number
  totalExpenditureAmount: number
  budgetBalanceAmount: number
}

interface BillPaymentPayload {
  fromDate: string
  toDate: string
  rows: BillPaymentRow[]
  grandTotalBudget: number
  grandTotalExpenditure: number
  grandTotalBalance: number
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function fmtAmount(value: number): string {
  return new Intl.NumberFormat('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value || 0)
}

function fmtCompactInr(value: number): string {
  const amount = Number(value || 0)
  const abs = Math.abs(amount)
  if (abs >= 10000000) return `Rs ${(amount / 10000000).toFixed(abs >= 100000000 ? 1 : 2)} Cr`
  if (abs >= 100000) return `Rs ${(amount / 100000).toFixed(abs >= 1000000 ? 1 : 2)} L`
  return `Rs ${fmtAmount(amount)}`
}

function fmtDate(value: string): string {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

function csvEscape(value: string | number): string {
  const str = String(value ?? '')
  return str.includes(',') || str.includes('"') || str.includes('\n')
    ? `"${str.replace(/"/g, '""')}"`
    : str
}

const LABEL_STYLE: React.CSSProperties = {
  display: 'block', marginBottom: 4, fontSize: '0.8rem', fontWeight: 600, color: '#5e7388',
}

const KPI_GRID_STYLE: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
  gap: 10,
}

const KPI_CARD_STYLE: React.CSSProperties = {
  background: '#ffffff',
  border: '1px solid #dce7f2',
  borderRadius: 10,
  padding: '9px 12px',
  boxShadow: '0 1px 4px rgba(15, 23, 42, 0.05)',
}

const KPI_LABEL_STYLE: React.CSSProperties = {
  fontSize: '0.72rem',
  color: '#5d6b7b',
  fontWeight: 600,
  letterSpacing: '0.02em',
}

const KPI_VALUE_STYLE: React.CSSProperties = {
  marginTop: 2,
  fontSize: '1.1rem',
  fontWeight: 800,
  color: '#1e3a56',
  lineHeight: 1.2,
}

const STICKY_TOP_PANEL_STYLE: React.CSSProperties = {
  position: 'relative',
  zIndex: 60,
  background: '#f0f4f8',
  borderBottom: '1px solid #dbe6ef',
  boxShadow: '0 8px 22px rgba(15, 23, 42, 0.08)',
  paddingTop: 8,
  paddingBottom: 12,
  paddingLeft: 24,
  paddingRight: 24,
  isolation: 'isolate',
  flexShrink: 0,
}

const ACTION_BUTTON_BASE: React.CSSProperties = {
  borderRadius: 10,
  border: 'none',
  padding: '10px 16px',
  fontSize: '0.9rem',
  fontWeight: 700,
  display: 'inline-flex',
  alignItems: 'center',
  gap: 7,
  cursor: 'pointer',
  boxShadow: '0 4px 10px rgba(15, 23, 42, 0.08)',
}

const ACTION_REFRESH_STYLE: React.CSSProperties = {
  ...ACTION_BUTTON_BASE,
  color: '#ffffff',
  background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
}

const ACTION_EXCEL_STYLE: React.CSSProperties = {
  ...ACTION_BUTTON_BASE,
  color: '#ffffff',
  background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
}

const ACTION_CSV_STYLE: React.CSSProperties = {
  ...ACTION_BUTTON_BASE,
  color: '#0b5d3f',
  background: 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)',
  border: '1px solid #6ee7b7',
}

const ACTION_PRINT_STYLE: React.CSSProperties = {
  ...ACTION_BUTTON_BASE,
  color: '#ffffff',
  background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)',
}

// ── Page ───────────────────────────────────────────────────────────────────────

export default function BillPaymentReportPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<BillPaymentPayload | null>(null)

  const loadReport = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/accounts/budget-book/bill-payment-report', { cache: 'no-store' })
      const json = await res.json().catch(() => ({})) as { success?: boolean; data?: BillPaymentPayload; message?: string }
      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.message || `Failed to load report (HTTP ${res.status})`)
      }
      setData(json.data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load report')
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { setSidebarOpen(window.innerWidth > 720); loadReport() }, [loadReport])

  const exportCsv = useCallback(() => {
    if (!data || data.rows.length === 0) return
    const lines: string[] = [
      ['Financial Year', 'Budget Code', 'Account Head Name', 'Total Budget Amount', 'Payable Expenditure', 'Budget Balance'].map(csvEscape).join(','),
      ...data.rows.map(row => [row.finYear, row.acSubhead, row.acSubheadName || '', row.totalBudgetAmount, row.totalExpenditureAmount, row.budgetBalanceAmount].map(csvEscape).join(',')),
      ['', '', 'GRAND TOTAL', data.grandTotalBudget, data.grandTotalExpenditure, data.grandTotalBalance].map(csvEscape).join(','),
    ]
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `bill-payment-report-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a); a.click(); document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [data])

  const exportExcel = useCallback(async () => {
    if (!data || data.rows.length === 0) return
    const XLSX = await import('xlsx')
    const sheetRows = [
      ['Financial Year', 'Budget Code', 'Account Head Name', 'Total Budget Amount', 'Payable Expenditure', 'Budget Balance'],
      ...data.rows.map(row => [row.finYear, row.acSubhead, row.acSubheadName || '', row.totalBudgetAmount, row.totalExpenditureAmount, row.budgetBalanceAmount]),
      ['', '', 'GRAND TOTAL', data.grandTotalBudget, data.grandTotalExpenditure, data.grandTotalBalance],
    ]
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.aoa_to_sheet(sheetRows)
    ws['!cols'] = [{ wch: 14 }, { wch: 14 }, { wch: 58 }, { wch: 22 }, { wch: 22 }, { wch: 18 }]
    XLSX.utils.book_append_sheet(wb, ws, 'Bill Payment Report')
    XLSX.writeFile(wb, `bill-payment-report-${new Date().toISOString().slice(0, 10)}.xlsx`)
  }, [data])

  const rowCountLabel = useMemo(() => data ? `${data.rows.length} rows` : '0 rows', [data])

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f0f4f8', fontFamily: "'Segoe UI', 'Noto Sans Devanagari', sans-serif" }}>
      <DeptSidebar deptKey="accounts" isOpen={sidebarOpen} onToggle={() => setSidebarOpen(v => !v)} />

      <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <div className="report-content-scroll" style={{ padding: '12px 24px 28px 24px' }}>
        <div className="report-top-panel" style={STICKY_TOP_PANEL_STYLE}>
        <nav className="dash-breadcrumb" aria-label="Breadcrumb">
          <button
            type="button"
            className="report-sidebar-toggle-inline"
            onClick={() => setSidebarOpen(v => !v)}
            aria-label={sidebarOpen ? 'Hide sidebar menu' : 'Show sidebar menu'}
          >
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset-reverse' : 'bi-list'}`} aria-hidden="true" />
            <span>{sidebarOpen ? 'Hide Menu' : 'Menu'}</span>
          </button>
          <Link href="/" className="dash-breadcrumb-home"><i className="bi bi-house-door-fill" aria-hidden="true" /> Home</Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <Link href="/accounts/dashboard" className="dash-breadcrumb-home">Accounts</Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <span className="dash-breadcrumb-current">Bill Payment Report</span>
        </nav>

        <div className="report-hero" style={{
          background: 'linear-gradient(135deg, #1a3a5c 0%, #112540 100%)',
          padding: '22px 28px', color: '#fff',
          display: 'flex', alignItems: 'center', gap: 12,
          borderRadius: 16, marginBottom: 14, boxShadow: '0 4px 20px rgba(26,58,92,0.30)',
        }}>
          <div style={{ width: 50, height: 50, borderRadius: 12, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <i className="bi bi-receipt-cutoff" style={{ fontSize: '1.5rem' }} />
          </div>
          <div>
            <div style={{ fontSize: '0.78rem', opacity: 0.85, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Accounts Department
            </div>
            <h1 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800 }}>Bill Payment Report</h1>
            <div style={{ fontSize: '0.88rem', opacity: 0.9 }}>
              Account head-wise proposed &amp; payable amounts based on regular bills (1-Apr to current date).
            </div>
          </div>
        </div>

        <div className="filters-panel no-print">
          <div className="report-filter-row" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'end', gap: 12 }}>
            <div>
              <label style={LABEL_STYLE}>Report Period</label>
              <div style={{ background: '#eef5fb', color: '#334e68', border: '1px solid #d7e3ef', borderRadius: 10, padding: '9px 12px', fontSize: '0.86rem', fontWeight: 700 }}>
                {fmtDate(data?.fromDate || '')} to {fmtDate(data?.toDate || '')}
              </div>
            </div>
            <button type="button" style={ACTION_REFRESH_STYLE} onClick={loadReport} disabled={loading}><i className="bi bi-arrow-clockwise me-1" /> Refresh</button>
            <button type="button" style={ACTION_EXCEL_STYLE} onClick={exportExcel} disabled={!data || data.rows.length === 0}><i className="bi bi-file-earmark-excel me-1" /> Export Excel (.xlsx)</button>
            <button type="button" style={ACTION_CSV_STYLE} onClick={exportCsv} disabled={!data || data.rows.length === 0}><i className="bi bi-file-earmark-spreadsheet me-1" /> Export CSV</button>
            <button type="button" style={ACTION_PRINT_STYLE} onClick={() => window.print()} disabled={!data || data.rows.length === 0}><i className="bi bi-printer me-1" /> Print A4 / Save PDF</button>
          </div>
          <div className="report-meta-row" style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <span style={{ background: '#ecfdf3', color: '#1f5137', border: '1px solid #ccefd9', borderRadius: 999, padding: '4px 10px', fontSize: '0.75rem', fontWeight: 700 }}>{rowCountLabel}</span>
          </div>
        </div>

        {!loading && !error && data && (
          <div style={KPI_GRID_STYLE}>
            <div style={KPI_CARD_STYLE}><div style={KPI_LABEL_STYLE}>Budget Heads</div><div style={KPI_VALUE_STYLE}>{data.rows.length}</div></div>
            <div style={KPI_CARD_STYLE}><div style={KPI_LABEL_STYLE}>Budget Provision</div><div style={KPI_VALUE_STYLE}>{fmtCompactInr(data.grandTotalBudget)}</div></div>
            <div style={KPI_CARD_STYLE}><div style={KPI_LABEL_STYLE}>Payable Expenditure</div><div style={KPI_VALUE_STYLE}>{fmtCompactInr(data.grandTotalExpenditure)}</div></div>
            <div style={KPI_CARD_STYLE}><div style={KPI_LABEL_STYLE}>Budget Balance</div><div style={KPI_VALUE_STYLE}>{fmtCompactInr(data.grandTotalBalance)}</div></div>
          </div>
        )}
        </div>
        <section className="card p-3 p-md-4 shadow-sm border-0" id="bill-payment-report-sheet" style={{ borderRadius: 12, background: '#fff' }}>

          {loading && <div className="alert alert-info mb-0">Loading report...</div>}
          {!loading && error && <div className="alert alert-danger mb-0">{error}</div>}

          {!loading && !error && data && (
            <>
              <div className="table-responsive" style={{ maxHeight: '58vh', overflow: 'auto', border: '1px solid #e0eaf2', borderRadius: 10 }}>
                <table className="table table-bordered align-middle mb-0 report-table" style={{ minWidth: 1000 }}>
                  <thead className="table-light">
                    <tr>
                      <th style={{ minWidth: 110, background: '#f8fafc' }}>Financial Year</th>
                      <th style={{ minWidth: 120, background: '#f8fafc' }}>Budget Code</th>
                      <th style={{ minWidth: 360, background: '#f8fafc' }}>Account Head Name</th>
                      <th className="text-end" style={{ minWidth: 175, background: '#f8fafc' }}>Total Budget Amount</th>
                      <th className="text-end" style={{ minWidth: 175, background: '#f8fafc' }}>Payable Expenditure</th>
                      <th className="text-end" style={{ minWidth: 160, background: '#f8fafc' }}>Budget Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.rows.length === 0 && (
                      <tr><td colSpan={6} className="text-center text-muted py-4">No records found for the selected period.</td></tr>
                    )}
                    {data.rows.map((row, idx) => (
                      <tr key={`${row.finYear}-${row.acSubhead}-${idx}`}>
                        <td>{row.finYear}</td>
                        <td>{row.acSubhead}</td>
                        <td style={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>{row.acSubheadName || '—'}</td>
                        <td className="text-end">{fmtAmount(row.totalBudgetAmount)}</td>
                        <td className="text-end">{fmtAmount(row.totalExpenditureAmount)}</td>
                        <td className="text-end fw-semibold">{fmtAmount(row.budgetBalanceAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="table-secondary fw-bold">
                    <tr>
                      <td colSpan={3}>GRAND TOTAL</td>
                      <td className="text-end">{fmtAmount(data.grandTotalBudget)}</td>
                      <td className="text-end">{fmtAmount(data.grandTotalExpenditure)}</td>
                      <td className="text-end">{fmtAmount(data.grandTotalBalance)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </>
          )}
        </section>
        </div>
      </main>

      <style jsx global>{`
        .erp-shell-header {
          position: static !important;
        }

        .dept-sidebar {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          height: 100dvh !important;
          z-index: 220 !important;
          overflow: hidden !important;
          box-shadow: none !important;
        }

        .dept-sidebar.open {
          width: min(82vw, 280px) !important;
          min-width: min(82vw, 280px) !important;
          overflow-y: auto !important;
          overflow-x: hidden !important;
          box-shadow: 10px 0 30px rgba(15, 23, 42, 0.22) !important;
        }

        .dept-sidebar-header {
          position: static !important;
        }

        .dept-sidebar-nav {
          overflow-y: auto !important;
          overflow-x: hidden !important;
        }

        .dept-sidebar-backdrop {
          display: block !important;
          position: fixed !important;
          inset: 0 !important;
          background: rgba(15, 23, 42, 0.42) !important;
          z-index: 219 !important;
        }

        .report-sidebar-toggle-inline {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #d7e3ef;
          background: #ffffff;
          color: #17324d;
          border-radius: 999px;
          padding: 6px 12px;
          font-size: 0.82rem;
          font-weight: 700;
          line-height: 1;
          box-shadow: 0 4px 14px rgba(15, 23, 42, 0.07);
          cursor: pointer;
          margin-right: 8px;
        }

        .report-table tbody tr:nth-child(even) td {
          background: #fbfdff;
        }

        @media (max-height: 820px) {
          .report-top-panel {
            padding-bottom: 10px !important;
          }

          .report-content-scroll {
            padding-top: 10px !important;
          }

          .report-top-panel .filters-panel > div {
            gap: 8px !important;
          }
        }

        @media (max-width: 1200px) {
          .report-top-panel {
            padding-left: 16px !important;
            padding-right: 16px !important;
          }

          .report-content-scroll {
            padding-left: 16px !important;
            padding-right: 16px !important;
          }
        }

        @media (max-width: 992px) {
          .report-hero {
            padding: 16px 18px !important;
            border-radius: 12px !important;
            flex-wrap: wrap !important;
            align-items: flex-start !important;
          }

          .report-hero > button {
            margin-left: 0 !important;
          }

          .report-filter-row {
            display: grid !important;
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            align-items: stretch !important;
            gap: 10px !important;
          }

          .report-filter-row > * {
            min-width: 0 !important;
          }

          .report-filter-row button {
            width: 100% !important;
            justify-content: center !important;
          }
        }

        @media (max-width: 640px) {
          .report-sidebar-toggle-inline {
            padding: 6px 10px;
            font-size: 0.76rem;
            margin-right: 6px;
          }

          .report-top-panel {
            padding-left: 10px !important;
            padding-right: 10px !important;
          }

          .report-content-scroll {
            padding: 8px 10px 20px !important;
          }

          .report-hero {
            padding: 14px !important;
            margin-bottom: 10px !important;
          }

          .report-hero h1 {
            font-size: 1.08rem !important;
          }

          .report-filter-row {
            grid-template-columns: 1fr !important;
          }

          .report-meta-row {
            margin-top: 8px !important;
          }

          .report-content-scroll .table-responsive {
            max-height: none !important;
          }
        }

        @media print {
          @page { size: A4 landscape; margin: 10mm; }
          body * { visibility: hidden !important; }
          #bill-payment-report-sheet, #bill-payment-report-sheet * { visibility: visible !important; }
          #bill-payment-report-sheet { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none !important; }
          .no-print { display: none !important; }
          .report-table th, .report-table td { font-size: 9pt !important; padding: 5px 7px !important; }

          .report-kpi-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 6px;
          }

          .report-kpi-card {
            border-color: #d0d7de !important;
            background: #fff !important;
          }
        }
      `}</style>
    </div>
  )
}
