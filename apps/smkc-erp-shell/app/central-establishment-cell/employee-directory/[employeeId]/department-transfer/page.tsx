'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import { useLanguage } from '@/app/lib/i18n/LanguageContext'
import type { EmployeeAssignmentHistoryRow, EmployeeDirectoryRow, TransferTypeOption } from '../../../employeeActionShared'
import { TRANSFER_TYPE_OPTIONS } from '../../../employeeActionShared'
import { buildDepartmentOptions, makeHistoryId } from '../../../employeeActionShared'
import { fetchEmployeeDetailRecord, loadEmployeeMasterStore, saveEmployeeMasterStore } from '../../../employeeStore'

interface PageProps {
  params: Promise<{ employeeId: string }>
}

export default function DepartmentTransferPage({ params }: PageProps) {
  const { lang, T } = useLanguage()
  const mr = lang === 'mr'
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [employeeId, setEmployeeId] = useState('')
  const [employees, setEmployees] = useState<EmployeeDirectoryRow[]>([])
  const [historyRows, setHistoryRows] = useState<EmployeeAssignmentHistoryRow[]>([])
  const [toDepartment, setToDepartment] = useState('')
  const [transferType, setTransferType] = useState<TransferTypeOption>('वेतन देयकासह')
  const [relievingDate, setRelievingDate] = useState('')
  const [joiningDate, setJoiningDate] = useState('')
  const [orderDate, setOrderDate] = useState('')
  const [orderNo, setOrderNo] = useState('')
  const [remarks, setRemarks] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    params.then((resolved) => setEmployeeId(decodeURIComponent(resolved.employeeId)))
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

  const employee = useMemo(() => employees.find((row) => row.employeeId === employeeId) ?? null, [employees, employeeId])
  const departmentOptions = useMemo(() => buildDepartmentOptions(employees), [employees])

  useEffect(() => {
    if (!employee) return
    setToDepartment(employee.currentDepartment)
  }, [employee])

  const transferHistory = useMemo(() => {
    if (!employee) return []
    return historyRows
      .filter((row) => row.employeeId === employee.employeeId && row.actionType === 'Department Transfer')
      .sort((a, b) => new Date(b.effectiveDate).getTime() - new Date(a.effectiveDate).getTime())
  }, [historyRows, employee])

  const saveTransfer = async () => {
    setMessage('')
    setError('')

    if (!employee) {
      setError('Employee not found.')
      return
    }

    if (!toDepartment || !transferType || !relievingDate || !joiningDate || !orderDate || !orderNo.trim()) {
      setError('Please fill all required fields, including transfer type and order date.')
      return
    }

    const payload = {
      actionType: 'Department Transfer',
      employeeId: employee.employeeId,
      employeeName: employee.name,
      fromDepartment: employee.currentDepartment,
      toDepartment,
      fromDesignation: employee.designation,
      toDesignation: employee.designation,
      transferType,
      effectiveDate: joiningDate,
      relievingDate,
      joiningDate,
      orderDate,
      orderNo: orderNo.trim(),
      remarks: remarks.trim() || 'Department transfer recorded',
      updatedBy: 'ADMIN001',
    }

    try {
      const res = await fetch('/api/central-establishment-cell/employee-action/department-transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const result = await res.json()
      if (!res.ok || !result?.success) {
        throw new Error(result?.message || 'Department transfer request failed.')
      }

      const mainDepartment = employee.mainDepartment ?? employee.parentDepartment ?? employee.currentDepartment
      const currentWorkingDepartment = employee.currentWorkingDepartment ?? employee.currentDepartment
      const salaryDepartment = employee.salaryDepartment ?? employee.currentDepartment ?? employee.parentDepartment
      const nextMainDepartment = transferType === 'वेतन देयकासह' ? toDepartment : mainDepartment
      const nextCurrentWorkingDepartment = toDepartment
      const nextSalaryDepartment = transferType === 'वेतन देयकासह' ? toDepartment : salaryDepartment

      const historyEntry: EmployeeAssignmentHistoryRow = {
        historyId: makeHistoryId(),
        employeeId: employee.employeeId,
        employeeName: employee.name,
        actionType: 'Department Transfer',
        fromDepartment: employee.currentDepartment,
        toDepartment,
        fromDesignation: employee.designation,
        toDesignation: employee.designation,
        appointmentType: 'Transfer Order',
        effectiveDate: joiningDate,
        effectiveFrom: joiningDate,
        effectiveTo: '',
        orderDate,
        orderNo: orderNo.trim(),
        remarks: remarks.trim() || 'Department transfer recorded',
        updatedBy: 'ADMIN001',
        status: 'Active',
        relievingDate,
        joiningDate,
        transferType,
        mainDepartment: nextMainDepartment,
        currentWorkingDepartment: nextCurrentWorkingDepartment,
        salaryDepartment: nextSalaryDepartment,
      }

      const nextEmployees = employees.map((row) =>
        row.employeeId === employee.employeeId
          ? {
              ...row,
              parentDepartment: nextMainDepartment,
              currentDepartment: nextCurrentWorkingDepartment,
              mainDepartment: nextMainDepartment,
              currentWorkingDepartment: nextCurrentWorkingDepartment,
              salaryDepartment: nextSalaryDepartment,
              additionalCharge: undefined,
              status: 'Active',
            }
          : row
      )
      const nextHistory = [historyEntry, ...historyRows]

      setEmployees(nextEmployees)
      setHistoryRows(nextHistory)
      saveEmployeeMasterStore({ employees: nextEmployees, history: nextHistory })

      setRelievingDate('')
      setJoiningDate('')
      setOrderDate('')
      setOrderNo('')
      setRemarks('')
      setMessage(result?.message || 'Department transfer saved successfully.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Department transfer request failed.')
    }
  }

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
          <Link href={`/central-establishment-cell/employee-directory/${encodeURIComponent(employeeId)}`} className="dash-breadcrumb-home">{employee?.name ?? employeeId}</Link>
          <span className="dash-breadcrumb-sep" aria-hidden="true">›</span>
          <span className="dash-breadcrumb-current">{mr ? 'विभाग बदली' : 'Department Transfer'}</span>
        </nav>

        <div className="dash-dept-header">
          <button type="button" className="dept-sidebar-toggle-btn" onClick={() => setSidebarOpen((o) => !o)} aria-label={sidebarOpen ? T.nav.closeSidebar : T.nav.openSidebar}>
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
          </button>
          <div className="dash-dept-info">
            <h1 className="dash-dept-title">{mr ? 'विभाग बदली फॉर्म' : 'Department Transfer Form'}</h1>
            <p className="dash-dept-desc">{mr ? 'सध्याच्या विभागातून मुक्तता तारीख आणि नवीन विभागात जॉइनिंग तारीखसह बदली नोंदवा.' : 'Record transfer with relieving date from current department and joining date in new department.'}</p>
          </div>
        </div>

        {!employee ? (
          <div className="alert alert-danger">Employee not found for ID: {employeeId}</div>
        ) : (
          <>
            <div className="card border-0 shadow-sm mb-3">
              <div className="card-header bg-white border-0 py-3"><strong>{mr ? 'बदली तपशील' : 'Transfer Details'}</strong></div>
              <div className="card-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">{mr ? 'कर्मचारी' : 'Employee'}</label>
                    <input className="form-control" value={`${employee.name} (${employee.employeeId})`} readOnly />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">{mr ? 'सध्याचा विभाग' : 'Current Department'}</label>
                    <input className="form-control" value={employee.currentDepartment} readOnly />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">{mr ? 'नवीन विभाग' : 'Transfer To Department'} *</label>
                    <select className="form-select" value={toDepartment} onChange={(e) => setToDepartment(e.target.value)}>
                      {departmentOptions.map((dept) => <option key={dept} value={dept}>{dept}</option>)}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Transfer Type / बदल प्रकार *</label>
                    <select className="form-select" value={transferType} onChange={(e) => setTransferType(e.target.value as TransferTypeOption)}>
                      {TRANSFER_TYPE_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">{mr ? 'ऑर्डर क्रमांक' : 'Order No.'} *</label>
                    <input className="form-control" value={orderNo} onChange={(e) => setOrderNo(e.target.value)} placeholder="e.g. EOFF/2026/118" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">{mr ? 'ऑर्डर तारीख' : 'Order Date'} *</label>
                    <input type="date" className="form-control" value={orderDate} onChange={(e) => setOrderDate(e.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">{mr ? 'सध्याच्या विभागातून मुक्तता तारीख' : 'Current Department Relieving Date'} *</label>
                    <input type="date" className="form-control" value={relievingDate} onChange={(e) => setRelievingDate(e.target.value)} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">{mr ? 'नवीन विभागात जॉइनिंग तारीख' : 'Transferred Department Joining Date'} *</label>
                    <input type="date" className="form-control" value={joiningDate} onChange={(e) => setJoiningDate(e.target.value)} />
                  </div>
                  <div className="col-12">
                    <label className="form-label">{mr ? 'टिप्पणी' : 'Remarks'}</label>
                    <textarea className="form-control" rows={2} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
                  </div>
                  <div className="col-12">
                    <button type="button" className="btn btn-primary" onClick={saveTransfer}>
                      <i className="bi bi-check2-circle me-2" aria-hidden="true" />{mr ? 'बदली जतन करा' : 'Save Transfer'}
                    </button>
                  </div>
                </div>
                {error ? <div className="alert alert-danger mt-3 mb-0">{error}</div> : null}
                {message ? <div className="alert alert-success mt-3 mb-0">{message}</div> : null}
              </div>
            </div>

            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center">
                <strong>{mr ? 'विभाग बदली इतिहास' : 'Department Transfer History'}</strong>
                <span className="badge text-bg-light">{transferHistory.length}</span>
              </div>
              <div className="card-body">
                <div className="table-responsive">
                  <table className="table table-striped align-middle mb-0">
                    <thead>
                      <tr>
                        <th>{mr ? 'ऑर्डर' : 'Order'}</th>
                        <th>{mr ? 'कुठून विभाग' : 'From Department'}</th>
                        <th>{mr ? 'कुठे विभाग' : 'To Department'}</th>
                        <th>{mr ? 'मुक्तता तारीख' : 'Relieving Date'}</th>
                        <th>{mr ? 'जॉइनिंग तारीख' : 'Joining Date'}</th>
                        <th>{mr ? 'स्थिती' : 'Status'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transferHistory.length === 0 ? (
                        <tr><td colSpan={6} className="text-center text-muted py-4">{mr ? 'इतिहास उपलब्ध नाही' : 'No transfer history available.'}</td></tr>
                      ) : transferHistory.map((item) => (
                        <tr key={item.historyId}>
                          <td>{item.orderNo}</td>
                          <td>{item.fromDepartment}</td>
                          <td>{item.toDepartment}</td>
                          <td>{item.relievingDate ?? '-'}</td>
                          <td>{item.joiningDate ?? item.effectiveDate}</td>
                          <td><span className={`badge ${item.status === 'Active' ? 'text-bg-success' : item.status === 'Pending Approval' ? 'text-bg-warning' : 'text-bg-secondary'}`}>{item.status}</span></td>
                        </tr>
                      ))}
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
