'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import { useLanguage } from '@/app/lib/i18n/LanguageContext'
import {
  type EmployeeAssignmentHistoryRow,
  type EmployeeDirectoryRow,
} from '../../employeeActionShared'
import { buildEmployeeMetrics, fetchEmployeeDetailRecord, loadEmployeeMasterStore } from '../../employeeStore'

function badgeClass(status: EmployeeAssignmentHistoryRow['status']) {
  if (status === 'Active') return 'text-bg-success'
  if (status === 'Pending Approval') return 'text-bg-warning'
  return 'text-bg-secondary'
}

interface EmployeeDetailsPageProps {
  params: Promise<{ employeeId: string }>
}

export default function EmployeeDetailsPage({ params }: EmployeeDetailsPageProps) {
  const { lang, T } = useLanguage()
  const mr = lang === 'mr'
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [employeeId, setEmployeeId] = useState('')
  const [employees, setEmployees] = useState<EmployeeDirectoryRow[]>([])
  const [historyRows, setHistoryRows] = useState<EmployeeAssignmentHistoryRow[]>([])

  useEffect(() => {
    params.then((resolved) => {
      setEmployeeId(decodeURIComponent(resolved.employeeId))
    })
  }, [params])

  useEffect(() => {
    if (!employeeId) {
      return
    }

    let active = true

    const load = async () => {
      const store = loadEmployeeMasterStore()
      if (!active) {
        return
      }

      setEmployees(store.employees)
      setHistoryRows(store.history)

      const foundEmployee = await fetchEmployeeDetailRecord(employeeId, store.employees)
      if (!active) {
        return
      }

      if (foundEmployee) {
        setEmployees((prev) => {
          const exists = prev.some((row) => row.employeeId === foundEmployee.employeeId)
          if (exists) {
            return prev.map((row) => (row.employeeId === foundEmployee.employeeId ? foundEmployee : row))
          }
          return [foundEmployee, ...prev]
        })
      }
    }

    load()
    return () => {
      active = false
    }
  }, [employeeId])

  const employee = useMemo(() => {
    return employees.find((row) => row.employeeId === employeeId) ?? null
  }, [employees, employeeId])

  const employeeHistory = useMemo(() => {
    if (!employee) return []
    return historyRows
      .filter((item) => item.employeeId === employee.employeeId)
      .sort((a, b) => new Date(b.effectiveDate).getTime() - new Date(a.effectiveDate).getTime())
  }, [historyRows, employee])

  const metrics = useMemo(() => {
    if (!employee) {
      return { departmentsWorked: 0, designationsHeld: 0, changes: 0 }
    }
    return buildEmployeeMetrics(employee.employeeId, employees, historyRows)
  }, [employee, employees, historyRows])

  return (
    <div className="dept-layout">
      <DeptSidebar deptKey="central-establishment-cell" isOpen={sidebarOpen} onToggle={() => setSidebarOpen((o) => !o)} />
      <main className="erp-main">
        <nav className="dash-breadcrumb" aria-label="Breadcrumb">
          <Link href="/" className="dash-breadcrumb-home"><i className="bi bi-house-door-fill" aria-hidden="true" /> {T.nav.home}</Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <Link href="/central-establishment-cell/dashboard" className="dash-breadcrumb-home">{mr ? 'मध्यवर्ती आस्थापना कक्ष' : 'Central Establishment Cell'}</Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <Link href="/central-establishment-cell/employee-directory" className="dash-breadcrumb-home">{mr ? 'कर्मचारी सूची' : 'Employee Directory'}</Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <span className="dash-breadcrumb-current">{employee?.name ?? employeeId}</span>
        </nav>

        <div className="dash-dept-header">
          <button type="button" className="dept-sidebar-toggle-btn" onClick={() => setSidebarOpen((o) => !o)} aria-label={sidebarOpen ? T.nav.closeSidebar : T.nav.openSidebar}>
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
          </button>
          <div className="dash-dept-info">
            <h1 className="dash-dept-title">{mr ? 'कर्मचारी तपशील पान' : 'Employee Details Page'}</h1>
            <p className="dash-dept-desc">{mr ? 'येथे पूर्ण तपशील, विभाग/पद असाईनमेंट आणि सेवा इतिहास एकाच ठिकाणी मिळेल.' : 'View full employee profile, assign post/department, and track complete service history in one place.'}</p>
          </div>
        </div>

        {!employee ? (
          <div className="alert alert-danger">Employee not found for ID: {employeeId}</div>
        ) : (
          <>
            <div className="card border-0 shadow-sm mb-3">
              <div className="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center">
                <strong>{mr ? 'कर्मचारी बेसिक माहिती' : 'Employee Basic Information'}</strong>
                <span className="badge text-bg-light">{employee.employeeId}</span>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  <div className="col-md-4"><div className="small text-secondary">{mr ? 'नाव' : 'Name'}</div><div className="fw-semibold">{employee.name}</div></div>
                  <div className="col-md-4"><div className="small text-secondary">{mr ? 'रोजगार प्रकार' : 'Employment Type'}</div><div className="fw-semibold">{employee.employmentType}</div></div>
                  <div className="col-md-4"><div className="small text-secondary">{mr ? 'स्थिती' : 'Status'}</div><div className="fw-semibold">{employee.status}</div></div>
                  <div className="col-md-4"><div className="small text-secondary">{mr ? 'मूळ विभाग' : 'Parent Department'}</div><div>{employee.parentDepartment}</div></div>
                  <div className="col-md-4"><div className="small text-secondary">{mr ? 'सध्याचा विभाग' : 'Current Department'}</div><div>{employee.currentDepartment}</div></div>
                  <div className="col-md-4"><div className="small text-secondary">{mr ? 'सध्याचे पदनाम' : 'Current Designation'}</div><div>{employee.designation}</div></div>
                </div>
              </div>
            </div>

            <div className="row g-3 mb-3">
              <div className="col-md-4">
                <div className="card border-0 shadow-sm h-100"><div className="card-body"><div className="small text-secondary">{mr ? 'काम केलेले विभाग' : 'Departments Worked'}</div><div className="fs-3 fw-bold">{metrics.departmentsWorked}</div></div></div>
              </div>
              <div className="col-md-4">
                <div className="card border-0 shadow-sm h-100"><div className="card-body"><div className="small text-secondary">{mr ? 'हाताळलेली पदनामे' : 'Designations Handled'}</div><div className="fs-3 fw-bold">{metrics.designationsHeld}</div></div></div>
              </div>
              <div className="col-md-4">
                <div className="card border-0 shadow-sm h-100"><div className="card-body"><div className="small text-secondary">{mr ? 'एकूण बदल इतिहास' : 'Total Change Events'}</div><div className="fs-3 fw-bold">{metrics.changes}</div></div></div>
              </div>
            </div>

            <div className="card border-0 shadow-sm mb-3">
              <div className="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center">
                <strong>{mr ? 'स्वतंत्र कृती फॉर्म' : 'Separate Action Forms'}</strong>
                <span className="badge text-bg-light">{mr ? 'Action-wise' : 'Action-wise'}</span>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  <div className="col-md-4">
                    <Link href={`/central-establishment-cell/employee-directory/${encodeURIComponent(employee.employeeId)}/department-transfer`} className="btn btn-outline-primary w-100 text-start">
                      <i className="bi bi-arrow-left-right me-2" aria-hidden="true" />
                      {mr ? 'विभाग बदली फॉर्म' : 'Department Transfer Form'}
                    </Link>
                  </div>
                  <div className="col-md-4">
                    <Link href={`/central-establishment-cell/employee-directory/${encodeURIComponent(employee.employeeId)}/designation-change`} className="btn btn-outline-secondary w-100 text-start">
                      <i className="bi bi-diagram-3 me-2" aria-hidden="true" />
                      {mr ? 'पदनाम बदल फॉर्म' : 'Designation Change Form'}
                    </Link>
                  </div>
                  <div className="col-md-4">
                    <Link href={`/central-establishment-cell/employee-directory/${encodeURIComponent(employee.employeeId)}/incharge-assignment`} className="btn btn-outline-success w-100 text-start">
                      <i className="bi bi-person-workspace me-2" aria-hidden="true" />
                      {mr ? 'प्रभारी / In-charge फॉर्म' : 'In-charge Assignment Form'}
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center">
                <strong>{mr ? 'कर्मचारी सेवा इतिहास' : 'Employee Service History'}</strong>
                <span className="badge text-bg-light">{employeeHistory.length} {mr ? 'नोंदी' : 'records'}</span>
              </div>
              <div className="card-body">
                <div className="table-responsive">
                  <table className="table table-striped align-middle mb-0">
                    <thead>
                      <tr>
                        <th>{mr ? 'दिनांक' : 'Date'}</th>
                        <th>{mr ? 'क्रिया' : 'Action'}</th>
                        <th>{mr ? 'कुठून विभाग' : 'From Dept'}</th>
                        <th>{mr ? 'कुठे विभाग' : 'To Dept'}</th>
                        <th>{mr ? 'कुठून पद' : 'From Designation'}</th>
                        <th>{mr ? 'कुठे पद' : 'To Designation'}</th>
                        <th>{mr ? 'ऑर्डर' : 'Order No.'}</th>
                        <th>{mr ? 'नियुक्ती प्रकार' : 'Appointment Type'}</th>
                        <th>{mr ? 'स्थिती' : 'Status'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {employeeHistory.length === 0 ? (
                        <tr><td colSpan={9} className="text-center text-muted py-4">{mr ? 'इतिहास उपलब्ध नाही' : 'No history available.'}</td></tr>
                      ) : (
                        employeeHistory.map((item) => (
                          <tr key={item.historyId}>
                            <td>{item.effectiveDate}</td>
                            <td>{item.actionType}</td>
                            <td>{item.fromDepartment}</td>
                            <td>{item.toDepartment}</td>
                            <td>{item.fromDesignation}</td>
                            <td>{item.toDesignation}</td>
                            <td>{item.orderNo}</td>
                            <td>{item.appointmentType}</td>
                            <td><span className={`badge ${badgeClass(item.status)}`}>{item.status}</span></td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
