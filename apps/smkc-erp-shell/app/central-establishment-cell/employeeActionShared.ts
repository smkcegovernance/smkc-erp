export type TransferTypeOption = 'वेतन देयकासह' | 'कामाच्या सोयीसाठी' | 'अन्य'

export const TRANSFER_TYPE_OPTIONS: TransferTypeOption[] = ['वेतन देयकासह', 'कामाच्या सोयीसाठी', 'अन्य']

export interface EmployeeDirectoryRow {
  employeeId: string
  name: string
  employmentType: string
  parentDepartment: string
  currentDepartment: string
  designation: string
  mainDepartment?: string
  currentWorkingDepartment?: string
  salaryDepartment?: string
  mainPost?: string
  currentWorkingPost?: string
  salaryPost?: string
  additionalCharge?: string
  status: string
}

export interface EmployeeAssignmentHistoryRow {
  historyId: string
  employeeId: string
  employeeName: string
  actionType: string
  fromDepartment: string
  toDepartment: string
  fromDesignation: string
  toDesignation: string
  appointmentType: string
  effectiveDate: string
  effectiveFrom?: string
  effectiveTo?: string
  orderDate?: string
  orderNo?: string
  remarks?: string
  updatedBy?: string
  status?: string
  relievingDate?: string
  joiningDate?: string
  transferType?: string
  inchargeStartDate?: string
  inchargeEndDate?: string
  mainDepartment?: string
  currentWorkingDepartment?: string
  salaryDepartment?: string
  mainPost?: string
  currentWorkingPost?: string
  salaryPost?: string
}

export interface DesignationPreviewRow {
  serialNo: number
  ruleDepartment: string
  designation: string
  gradeService: string
  appointmentMethod: string
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

export function makeHistoryId() {
  const randomPart = Math.floor(Math.random() * 9000 + 1000)
  return `HIS-${new Date().getFullYear()}-${randomPart}`
}

export function buildDepartmentOptions(employees: EmployeeDirectoryRow[]) {
  return Array.from(new Set(employees.flatMap((row) => [row.parentDepartment, row.currentDepartment]).filter(Boolean))).sort((a, b) => a.localeCompare(b))
}

export function buildDesignationOptions(employees: EmployeeDirectoryRow[]) {
  const all = [...employees.map((row) => row.designation)]
  return Array.from(new Set(all.filter(Boolean))).sort((a, b) => a.localeCompare(b))
}
