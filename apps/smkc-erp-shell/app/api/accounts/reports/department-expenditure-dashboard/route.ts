import { NextRequest, NextResponse } from 'next/server'
import { classifyUpstreamFetchError, fetchWithTimeout } from '@/lib/apiErrors'

type DashboardPayload = ReturnType<typeof buildDashboardPayload>

const DASHBOARD_CACHE_TTL_MS = 60_000
const dashboardCache = new Map<string, { cachedAt: number; payload: DashboardPayload }>()

function getApiBaseUrl(): string {
  const base = process.env.SMKC_API_BASE_URL ?? ''
  if (!base) throw new Error('SMKC_API_BASE_URL environment variable is not set')
  return base.replace(/\/+$/, '')
}

function getCurrentFinancialYear(): string {
  const today = new Date()
  const year = today.getFullYear()
  const start = today.getMonth() >= 3 ? year : year - 1
  return `${start}-${start + 1}`
}

function asNumber(value: unknown, fallback = 0): number {
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : fallback
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : value != null ? String(value) : fallback
}

function normalizeArray(value: unknown): any[] {
  if (Array.isArray(value)) return value
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    if (Array.isArray(record.data)) return record.data as any[]
    if (Array.isArray(record.items)) return record.items as any[]
  }
  return []
}

async function fetchProposalRows(apiBaseUrl: string, financialYear: string): Promise<any[]> {
  try {
    // Pull a large first page to avoid many backend round-trips/timeouts.
    const url = `${apiBaseUrl}/api/gad/work-proposals/list?finYear=${encodeURIComponent(financialYear)}&pageNo=1&pageSize=2000`
    const response = await fetchWithTimeout(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    })
    if (!response.ok) return []
    const payload = await response.json().catch(() => null)
    return normalizeArray(payload?.data ?? payload)
  } catch {
    return []
  }
}

async function fetchWorkOrderRows(apiBaseUrl: string, financialYear: string): Promise<any[]> {
  try {
    const workOrderUrl = `${apiBaseUrl}/api/gad/work-order/list?finYear=${encodeURIComponent(financialYear)}`
    const workOrderResponse = await fetchWithTimeout(workOrderUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    })
    if (!workOrderResponse.ok) return []
    const workOrderPayload = await workOrderResponse.json().catch(() => null)
    return normalizeArray(workOrderPayload?.data ?? workOrderPayload)
  } catch {
    return []
  }
}

async function fetchLiabilityReportTotal(apiBaseUrl: string): Promise<number> {
  try {
    const url = `${apiBaseUrl}/api/accounts/budget-book/liability-report`
    const response = await fetchWithTimeout(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    })
    if (!response.ok) return 0
    const payload = await response.json().catch(() => null)
    const total = asNumber(payload?.data?.grandTotalExpenditure ?? payload?.grandTotalExpenditure, 0)
    return total
  } catch {
    return 0
  }
}

function hasBookEntryDone(value?: string): boolean {
  return typeof value === 'string' && value.trim().length > 0
}

function buildDepartmentKey(item: Record<string, unknown>, fallback = 'unknown'): string {
  const deptCode = item.deptCode ?? item.departmentCode ?? item.deptId ?? item.departmentId
  if (deptCode != null && deptCode !== '') return `dept-${String(deptCode)}`
  const deptName = item.deptName ?? item.departmentName ?? item.department
  return deptName ? `name-${String(deptName)}` : fallback
}

function resolveBookEntryStatus(record: Record<string, unknown>): 'primary' | 'final' | null {
  const primaryValue = asString(
    record.primaryBookEntry ?? record.PrimaryBookEntry ?? record.primaryEntryNo ?? record.PrimaryEntryNo ?? record.primaryBookEntryNo ?? record.PrimaryBookEntryNo,
    ''
  )
  const finalValue = asString(
    record.finalBookEntry ?? record.FinalBookEntry ?? record.finalEntryNo ?? record.FinalEntryNo ?? record.finalBookEntryNo ?? record.FinalBookEntryNo,
    ''
  )
  const status = asString(record.budgetEntryStatus ?? record.BudgetEntryStatus ?? record.entryStatus ?? record.EntryStatus, '').toLowerCase()

  if (status === 'final' || hasBookEntryDone(finalValue)) return 'final'
  if (status === 'primary' || hasBookEntryDone(primaryValue)) return 'primary'
  return null
}

function getProposalAmount(record: Record<string, unknown>): number {
  const finalAmount = asNumber(
    record.finalProposedWorkAmount ??
    record.FinalProposedWorkAmount ??
    record.finalApprovedAmount ??
    record.FinalApprovedAmount ??
    record.finalWorkAmount ??
    record.FinalWorkAmount,
    0
  )
  if (finalAmount > 0) return finalAmount

  const primaryAmount = asNumber(
    record.primaryProposedWorkAmount ??
    record.PrimaryProposedWorkAmount ??
    record.proposedWorkAmount ??
    record.ProposedWorkAmount ??
    record.workAmount ??
    record.WorkAmount,
    0
  )
  if (primaryAmount > 0) return primaryAmount

  return asNumber(record.proposalCost ?? record.ProposalCost, 0)
}

function buildDashboardPayload(financialYear: string, proposalRows: unknown[], workOrderRows: unknown[]) {
  const byDepartment = new Map<string, any>()

  const addDepartment = (item: Record<string, unknown>) => {
    const key = buildDepartmentKey(item)
    const deptName = asString(item.deptName ?? item.departmentName ?? item.department, 'Unknown Department')
    const deptCode = asNumber(item.deptCode ?? item.departmentCode ?? item.deptId ?? item.departmentId, 0)

    if (!byDepartment.has(key)) {
      byDepartment.set(key, {
        departmentId: deptCode || byDepartment.size + 1,
        departmentName: deptName,
        departmentProposalCount: 0,
        qualifiedProposalCount: 0,
        primaryEntryCount: 0,
        finalEntryCount: 0,
        proposalAmount: 0,
        workOrderCount: 0,
        workOrderAmount: 0,
        workOrderConversionPct: 0,
        proposalShare: 0,
        proposalType: 'Tender',
        departmentStatus: 'Active',
        latestProposalNo: '—',
        latestWoNo: '—',
        proposalDetails: [],
        workOrderDetails: [],
      })
    }

    return byDepartment.get(key)
  }

  for (const item of proposalRows) {
    const record = (item && typeof item === 'object' ? item as Record<string, unknown> : {})
    const entryStatus = resolveBookEntryStatus(record)
    if (!entryStatus) continue

    const dept = addDepartment(record)
    const proposalNo = asString(record.nastiNo ?? record.NastiNo ?? record.orderNo ?? record.OrderNo, '—')
    const amount = getProposalAmount(record)
    const workName = asString(record.workName ?? record.WorkName, 'Untitled work')
    const proposalType = asString(record.proposalType ?? record.ProposalType, 'Tender')
    const budgetHead = asString(record.acSubhead ?? record.AcSubhead ?? record.budgetHead ?? record.BudgetHead, '—')
    const primaryBookNumber = asString(record.primaryBookEntry ?? record.PrimaryBookEntry ?? record.primaryEntryNo ?? record.PrimaryEntryNo ?? record.primaryBookEntryNo ?? record.PrimaryBookEntryNo, '')
    const finalBookNumber = asString(record.finalBookEntry ?? record.FinalBookEntry ?? record.finalEntryNo ?? record.FinalEntryNo ?? record.finalBookEntryNo ?? record.FinalBookEntryNo, '')

    dept.departmentProposalCount += 1
    dept.qualifiedProposalCount = dept.departmentProposalCount
    dept.proposalAmount += amount
    dept.proposalType = dept.proposalType === 'Tender' || dept.proposalType === 'Quotation' ? dept.proposalType : proposalType
    if (entryStatus === 'primary' || hasBookEntryDone(primaryBookNumber)) dept.primaryEntryCount += 1
    if (entryStatus === 'final' || hasBookEntryDone(finalBookNumber)) dept.finalEntryCount += 1

    const proposalDetail = {
      proposalNo,
      proposalDate: asString(record.entryDate ?? record.EntryDate ?? record.entDt ?? record.EntDt, ''),
      workName,
      department: dept.departmentName,
      proposalType,
      budgetHead,
      primaryBookEntry: primaryBookNumber || (entryStatus === 'primary' ? proposalNo : ''),
      finalBookEntry: finalBookNumber || (entryStatus === 'final' ? proposalNo : ''),
      qualifiedAmount: amount,
      status: entryStatus === 'final' ? 'Final Entry Done' : 'Primary Entry Done',
      workOrderGenerated: false,
      workOrderNo: '',
    }

    dept.proposalDetails.push(proposalDetail)
    const currentLatest = Number(String(proposalNo).replace(/\D/g, '')) || 0
    if (currentLatest > 0) {
      const existingLatest = Number(String(dept.latestProposalNo).replace(/\D/g, '')) || 0
      if (currentLatest > existingLatest) dept.latestProposalNo = proposalNo
    }
  }

  for (const item of workOrderRows) {
    const record = (item && typeof item === 'object' ? item as Record<string, unknown> : {})
    const dept = addDepartment(record)
    const workOrderNo = asString(record.workOrderNo ?? record.WorkOrderNo ?? record.workOrderDisplayNo ?? record.WorkOrderDisplayNo, '—')
    const workOrderAmount = asNumber(record.vendorProposedAmount ?? record.VendorProposedAmount ?? record.workOrderAmount ?? record.WorkOrderAmount, 0)
    const workOrderDate = asString(record.workOrderDate ?? record.WorkOrderDate, '')
    const workName = asString(record.proposalName ?? record.ProposalName ?? record.workName ?? record.WorkName, 'Untitled work')
    const agency = asString(record.eligibleVendorName ?? record.EligibleVendorName, 'N/A')

    dept.workOrderCount += 1
    dept.workOrderAmount += workOrderAmount
    dept.workOrderDetails.push({
      workOrderNo,
      workOrderDate,
      workName,
      agency,
      approvedAmount: workOrderAmount,
      workOrderAmount,
      department: dept.departmentName,
      status: 'Generated',
    })

    const currentLatest = Number(String(workOrderNo).replace(/\D/g, '')) || 0
    if (currentLatest > 0) {
      const existingLatest = Number(String(dept.latestWoNo).replace(/\D/g, '')) || 0
      if (currentLatest > existingLatest) dept.latestWoNo = workOrderNo
    }
  }

  const departments = Array.from(byDepartment.values()).map((dept: any) => {
    const totalProposalAmount = Array.from(byDepartment.values()).reduce((sum: number, item: any) => sum + item.proposalAmount, 0)
    const workOrderConversionPct = dept.departmentProposalCount > 0 ? (dept.workOrderCount / dept.departmentProposalCount) * 100 : 0
    const proposalShare = totalProposalAmount > 0 ? (dept.proposalAmount / totalProposalAmount) * 100 : 0

    return {
      ...dept,
      proposalShare,
      workOrderConversionPct,
      proposalType: dept.proposalDetails[0]?.proposalType ?? dept.proposalType,
      latestProposalNo: dept.latestProposalNo || (dept.proposalDetails[0]?.proposalNo ?? '—'),
      latestWoNo: dept.latestWoNo || (dept.workOrderDetails[0]?.workOrderNo ?? '—'),
      proposalAmount: dept.proposalAmount || 0,
      workOrderAmount: dept.workOrderAmount || 0,
      workOrderCount: dept.workOrderCount || 0,
      departmentProposalCount: dept.departmentProposalCount || 0,
      qualifiedProposalCount: dept.departmentProposalCount || 0,
      primaryEntryCount: dept.primaryEntryCount || 0,
      finalEntryCount: dept.finalEntryCount || 0,
    }
  })

  const summary = {
    financialYear,
    departmentProposals: departments.reduce((sum: number, dept: any) => sum + dept.departmentProposalCount, 0),
    qualifiedProposals: departments.reduce((sum: number, dept: any) => sum + dept.departmentProposalCount, 0),
    proposalAmount: departments.reduce((sum: number, dept: any) => sum + dept.proposalAmount, 0),
    departmentCount: departments.length,
    workOrderCount: departments.reduce((sum: number, dept: any) => sum + dept.workOrderCount, 0),
    workOrderAmount: departments.reduce((sum: number, dept: any) => sum + dept.workOrderAmount, 0),
    workOrderDepartmentCount: departments.filter((dept: any) => dept.workOrderCount > 0).length,
  }

  return {
    summary,
    departments,
    filterOptions: {
      financialYears: [
        `${Number(financialYear.split('-')[0]) - 1}-${financialYear.split('-')[0]}`,
        financialYear,
        `${Number(financialYear.split('-')[1])}-${Number(financialYear.split('-')[1]) + 1}`,
      ],
      departments: departments.map((dept: any) => ({ id: dept.departmentId, name: dept.departmentName })),
      proposalTypes: ['All', 'Tender', 'Quotation'],
      budgetHeads: ['All'],
    },
  }
}

export async function GET(req: NextRequest) {
  const requestedFinancialYear = req.nextUrl.searchParams.get('financialYear') ?? getCurrentFinancialYear()

  const cached = dashboardCache.get(requestedFinancialYear)
  if (cached && Date.now() - cached.cachedAt < DASHBOARD_CACHE_TTL_MS) {
    const hasProposalCounts = cached.payload.summary.departmentProposals > 0
    return NextResponse.json({
      success: true,
      message: hasProposalCounts
        ? 'Department expenditure dashboard loaded successfully (cached).'
        : 'No proposal book-entry records were returned for the selected financial year (cached).',
      data: cached.payload,
    })
  }

  try {
    const apiBaseUrl = getApiBaseUrl()
    const [proposalRows, workOrderRows, liabilityTotal] = await Promise.all([
      fetchProposalRows(apiBaseUrl, requestedFinancialYear),
      fetchWorkOrderRows(apiBaseUrl, requestedFinancialYear),
      fetchLiabilityReportTotal(apiBaseUrl),
    ])

    const payload = buildDashboardPayload(requestedFinancialYear, proposalRows, workOrderRows)
    if (liabilityTotal > 0) {
      const rawProposalTotal = payload.departments.reduce((sum: number, dept: any) => sum + (Number(dept.proposalAmount) || 0), 0)
      payload.summary.proposalAmount = liabilityTotal
      payload.summary.qualifiedProposals = Math.max(payload.summary.qualifiedProposals, payload.summary.departmentProposals)
      payload.departments = payload.departments.map((dept: any) => {
        const currentProposalAmount = Number(dept.proposalAmount) || 0
        const adjustedAmount = rawProposalTotal > 0 ? (currentProposalAmount / rawProposalTotal) * liabilityTotal : currentProposalAmount

        return {
          ...dept,
          proposalAmount: adjustedAmount,
          qualifiedProposalCount: Math.max(dept.qualifiedProposalCount || 0, dept.departmentProposalCount || 0),
        }
      })
    }

    const hasProposalCounts = payload.summary.departmentProposals > 0

    dashboardCache.set(requestedFinancialYear, {
      cachedAt: Date.now(),
      payload,
    })

    return NextResponse.json({
      success: true,
      message: hasProposalCounts
        ? 'Department expenditure dashboard loaded successfully.'
        : 'No proposal book-entry records were returned for the selected financial year.',
      data: payload,
    })
  } catch (err) {
    const { message } = classifyUpstreamFetchError(err)
    console.warn('Department expenditure dashboard fallback used:', message)
  }

  return NextResponse.json({
    success: true,
    message: 'No proposal or work-order records were returned for the selected financial year.',
    data: buildDashboardPayload(requestedFinancialYear, [], []),
  })
}
