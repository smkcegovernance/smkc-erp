import {
  type EmployeeAssignmentHistoryRow,
  type EmployeeDirectoryRow,
} from './employeeActionShared'

const EMPLOYEE_STORE_KEY = 'smkc_cec_employee_store'
const HISTORY_STORE_KEY = 'smkc_cec_history_store'

interface EmployeeMasterStore {
  employees: EmployeeDirectoryRow[]
  history: EmployeeAssignmentHistoryRow[]
}

function isBrowser() {
  return typeof window !== 'undefined'
}

function cloneDefaults(): EmployeeMasterStore {
  return {
    employees: [],
    history: [],
  }
}

export function loadEmployeeMasterStore(): EmployeeMasterStore {
  if (!isBrowser()) {
    return cloneDefaults()
  }

  try {
    const employeesRaw = window.localStorage.getItem(EMPLOYEE_STORE_KEY)
    const historyRaw = window.localStorage.getItem(HISTORY_STORE_KEY)

    if (!employeesRaw || !historyRaw) {
      const defaults = cloneDefaults()
      saveEmployeeMasterStore(defaults)
      return defaults
    }

    const employees = JSON.parse(employeesRaw) as EmployeeDirectoryRow[]
    const history = JSON.parse(historyRaw) as EmployeeAssignmentHistoryRow[]

    if (!Array.isArray(employees) || !Array.isArray(history)) {
      const defaults = cloneDefaults()
      saveEmployeeMasterStore(defaults)
      return defaults
    }

    return { employees, history }
  } catch {
    const defaults = cloneDefaults()
    saveEmployeeMasterStore(defaults)
    return defaults
  }
}

export function saveEmployeeMasterStore(store: EmployeeMasterStore) {
  if (!isBrowser()) {
    return
  }

  window.localStorage.setItem(EMPLOYEE_STORE_KEY, JSON.stringify(store.employees))
  window.localStorage.setItem(HISTORY_STORE_KEY, JSON.stringify(store.history))
}

function normalizeEmployeeRecord(record: Record<string, unknown> | null | undefined): EmployeeDirectoryRow | null {
  if (!record || typeof record !== 'object') {
    return null
  }

  const rawEmployeeId = String(
    record.employeeId ??
      record.empCode ??
      record.employee_code ??
      record.emp_id ??
      ''
  ).trim()

  if (!rawEmployeeId) {
    return null
  }

  const parentDepartment = String(
    record.parentDepartment ?? record.parent_department ?? record.mainDepartment ?? record.currentDepartment ?? ''
  )
  const currentDepartment = String(
    record.currentDepartment ?? record.current_department ?? record.currentWorkingDepartment ?? record.parentDepartment ?? ''
  )

  return {
    employeeId: rawEmployeeId,
    name: String(record.name ?? record.employeeName ?? record.empName ?? 'Unknown Employee'),
    employmentType: String(record.employmentType ?? record.employment_type ?? 'Permanent'),
    parentDepartment,
    currentDepartment,
    designation: String(record.designation ?? record.currentDesignation ?? record.postName ?? ''),
    mainDepartment: typeof record.mainDepartment === 'string' ? record.mainDepartment : parentDepartment || undefined,
    currentWorkingDepartment: typeof record.currentWorkingDepartment === 'string' ? record.currentWorkingDepartment : currentDepartment || undefined,
    salaryDepartment: typeof record.salaryDepartment === 'string' ? record.salaryDepartment : currentDepartment || undefined,
    mainPost: typeof record.mainPost === 'string' ? record.mainPost : undefined,
    currentWorkingPost: typeof record.currentWorkingPost === 'string' ? record.currentWorkingPost : undefined,
    salaryPost: typeof record.salaryPost === 'string' ? record.salaryPost : undefined,
    additionalCharge: typeof record.additionalCharge === 'string' ? record.additionalCharge : undefined,
    status: String(record.status ?? 'Active'),
  }
}

export async function fetchEmployeeDetailRecord(employeeId: string, fallbackEmployees: EmployeeDirectoryRow[] = []) {
  const normalizedId = String(employeeId ?? '').trim()
  if (!normalizedId) {
    return null
  }

  try {
    const detailResponse = await fetch(`/api/central-establishment-cell/employee/${encodeURIComponent(normalizedId)}`, { cache: 'no-store' })
    if (detailResponse.ok) {
      const payload = await detailResponse.json()
      const direct = Array.isArray(payload?.data)
        ? payload.data.find((row: Partial<EmployeeDirectoryRow>) => normalizeEmployeeRecord(row)?.employeeId === normalizedId)
        : normalizeEmployeeRecord(payload?.data)
      if (direct) {
        return direct
      }
    }
  } catch {
    // no local fallback: live PMS/EMS data is the source of truth
  }

  try {
    const directoryResponse = await fetch('/api/central-establishment-cell/employee-directory', { cache: 'no-store' })
    if (directoryResponse.ok) {
      const payload = await directoryResponse.json()
      const rows = Array.isArray(payload?.data) ? payload.data : []
      const fromDirectory = rows.find((row: Partial<EmployeeDirectoryRow>) => normalizeEmployeeRecord(row)?.employeeId === normalizedId)
      if (fromDirectory) {
        return normalizeEmployeeRecord(fromDirectory)
      }
    }
  } catch {
    // no local fallback: live PMS/EMS data is the source of truth
  }

  const fromFallback = (fallbackEmployees ?? []).find((row) => row.employeeId === normalizedId)
  if (fromFallback) {
    return fromFallback
  }

  return null
}

export function buildEmployeeMetrics(employeeId: string, employees: EmployeeDirectoryRow[], historyRows: EmployeeAssignmentHistoryRow[]) {
  const employee = employees.find((row) => row.employeeId === employeeId)
  if (!employee) {
    return { departmentsWorked: 0, designationsHeld: 0, changes: 0 }
  }

  const empHistory = historyRows.filter((row) => row.employeeId === employeeId)
  const departments = new Set<string>([employee.parentDepartment, employee.currentDepartment])
  const designations = new Set<string>([employee.designation])

  empHistory.forEach((entry) => {
    departments.add(entry.fromDepartment)
    departments.add(entry.toDepartment)
    designations.add(entry.fromDesignation)
    designations.add(entry.toDesignation)
  })

  return {
    departmentsWorked: Array.from(departments).filter(Boolean).length,
    designationsHeld: Array.from(designations).filter(Boolean).length,
    changes: empHistory.length,
  }
}
