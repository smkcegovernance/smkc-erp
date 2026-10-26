'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import { useLanguage } from '@/app/lib/i18n/LanguageContext'
import type { EmployeeAssignmentHistoryRow, EmployeeDirectoryRow } from '../../../employeeActionShared'
import { buildDepartmentOptions, buildDesignationOptions, makeHistoryId, todayIso } from '../../../employeeActionShared'
import { fetchEmployeeDetailRecord, loadEmployeeMasterStore, saveEmployeeMasterStore } from '../../../employeeStore'

interface PageProps {
  params: Promise<{ employeeId: string }>
}

export default function InchargeAssignmentPage({ params }: PageProps) {
  const { lang, T } = useLanguage()
  const mr = lang === 'mr'
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [employeeId, setEmployeeId] = useState('')
  const [employees, setEmployees] = useState<EmployeeDirectoryRow[]>([])
  const [historyRows, setHistoryRows] = useState<EmployeeAssignmentHistoryRow[]>([])
  const [chargeDepartment, setChargeDepartment] = useState('')
  const [chargeDesignation, setChargeDesignation] = useState('')
  const [startDate, setStartDate] = useState(todayIso())
  const [endDate, setEndDate] = useState('')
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
  const designationOptions = useMemo(() => buildDesignationOptions(employees), [employees])

  useEffect(() => {
    if (!employee) return
    setChargeDepartment(employee.currentDepartment)
    setChargeDesignation(employee.designation)
  }, [employee])

  const inchargeHistory = useMemo(() => {
    if (!employee) return []
    return historyRows
      .filter((row) => row.employeeId === employee.employeeId && row.actionType === 'In-charge Assignment')
      .sort((a, b) => new Date(b.effectiveDate).getTime() - new Date(a.effectiveDate).getTime())
  }, [historyRows, employee])

  const saveIncharge = async () => {
    setMessage('')
    setError('')

    if (!employee) {
      setError('Employee not found.')
      return
    }

    if (!chargeDepartment || !chargeDesignation || !startDate || !orderNo.trim()) {
      setError('Please fill all required fields.')
      return
    }

    const payload = {
      actionType: 'In-Charge Assignment',
      employeeId: employee.employeeId,
      employeeName: employee.name,
      fromDepartment: employee.currentDepartment,
      toDepartment: chargeDepartment,
      fromDesignation: employee.designation,
      toDesignation: chargeDesignation,
      effectiveDate: startDate,
      orderNo: orderNo.trim(),
      remarks: remarks.trim() || 'In-charge assignment recorded',
      updatedBy: 'ADMIN001',
      inchargeStartDate: startDate,
      inchargeEndDate: endDate || undefined,
    }

    try {
      const res = await fetch('/api/central-establishment-cell/employee-action/incharge-assignment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const result = await res.json()
      if (!res.ok || !result?.success) {
        throw new Error(result?.message || 'In-charge assignment request failed.')
      }

      const historyEntry: EmployeeAssignmentHistoryRow = {
        historyId: makeHistoryId(),
        employeeId: employee.employeeId,
        employeeName: employee.name,
        actionType: 'In-charge Assignment',
        fromDepartment: employee.currentDepartment,
        toDepartment: chargeDepartment,
        fromDesignation: employee.designation,
        toDesignation: chargeDesignation,
        appointmentType: 'In-charge',
        effectiveDate: startDate,
        orderNo: orderNo.trim(),
        remarks: remarks.trim() || 'In-charge assignment recorded',
        updatedBy: 'ADMIN001',
        status: endDate ? 'Closed' : 'Active',
        inchargeStartDate: startDate,
        inchargeEndDate: endDate || undefined,
      }

      const nextEmployees = employees.map((row) =>
        row.employeeId === employee.employeeId
          ? {
              ...row,
              additionalCharge: `${chargeDesignation} (${chargeDepartment})`,
              status: 'Active',
            }
          : row
      )
      const nextHistory = [historyEntry, ...historyRows]

      setEmployees(nextEmployees)
      setHistoryRows(nextHistory)
      saveEmployeeMasterStore({ employees: nextEmployees, history: nextHistory })

      setOrderNo('')
      setRemarks('')
      setStartDate(todayIso())
      setEndDate('')
      setMessage(result?.message || 'In-charge assignment saved successfully.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'In-charge assignment request failed.')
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
          <span className="dash-breadcrumb-current">{mr ? 'प्रभारी / In-charge' : 'In-charge Assignment'}</span>
        </nav>

        <div className="dash-dept-header">
          <button type="button" className="dept-sidebar-toggle-btn" onClick={() => setSidebarOpen((o) => !o)} aria-label={sidebarOpen ? T.nav.closeSidebar : T.nav.openSidebar}>
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar-inset' : 'bi-layout-sidebar'}`} />
          </button>
          <div className="dash-dept-info">
            <h1 className="dash-dept-title">{mr ? 'प्रभारी असाईनमेंट फॉर्म' : 'In-charge Assignment Form'}</h1>
            <p className="dash-dept-desc">{mr ? 'प्रभारी विभाग/पद, सुरूवात तारीख आणि समाप्ती तारीखसह स्वतंत्र प्रभारी नोंद ठेवा.' : 'Capture in-charge posting with department/designation and assignment start/end dates.'}</p>
          </div>
        </div>

        {!employee ? (
          <div className="alert alert-danger">Employee not found for ID: {employeeId}</div>
        ) : (
          <>
            <div className="card border-0 shadow-sm mb-3">
              <div className="card-header bg-white border-0 py-3"><strong>{mr ? 'प्रभारी तपशील' : 'In-charge Details'}</strong></div>
              <div className="card-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">{mr ? 'कर्मचारी' : 'Employee'}</label>
                    <input className="form-control" value={`${employee.name} (${employee.employeeId})`} readOnly />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">{mr ? 'मूळ पद/विभाग' : 'Current Post/Department'}</label>
                    <input className="form-control" value={`${employee.designation} (${employee.currentDepartment})`} readOnly />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">{mr ? 'प्रभारी विभाग' : 'In-charge Department'} *</label>
                    <select className="form-select" value={chargeDepartment} onChange={(e) => setChargeDepartment(e.target.value)}>
                      {departmentOptions.map((dept) => <option key={dept} value={dept}>{dept}</option>)}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">{mr ? 'प्रभारी पदनाम' : 'In-charge Designation'} *</label>
                    <select className="form-select" value={chargeDesignation} onChange={(e) => setChargeDesignation(e.target.value)}>
                      {designationOptions.map((desig) => <option key={desig} value={desig}>{desig}</option>)}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">{mr ? 'सुरूवात तारीख' : 'Start Date'} *</label>
                    <input type="date" className="form-control" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">{mr ? 'समाप्ती तारीख' : 'End Date'}</label>
                    <input type="date" className="form-control" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">{mr ? 'ऑर्डर क्रमांक' : 'Order No.'} *</label>
                    <input className="form-control" value={orderNo} onChange={(e) => setOrderNo(e.target.value)} placeholder="e.g. 549/2026" />
                  </div>
                  <div className="col-12">
                    <label className="form-label">{mr ? 'टिप्पणी' : 'Remarks'}</label>
                    <textarea className="form-control" rows={2} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
                  </div>
                  <div className="col-12">
                    <button type="button" className="btn btn-primary" onClick={saveIncharge}>
                      <i className="bi bi-check2-circle me-2" aria-hidden="true" />{mr ? 'प्रभारी नोंद जतन करा' : 'Save In-charge Assignment'}
                    </button>
                  </div>
                </div>
                {error ? <div className="alert alert-danger mt-3 mb-0">{error}</div> : null}
                {message ? <div className="alert alert-success mt-3 mb-0">{message}</div> : null}
              </div>
            </div>

            <div className="card border-0 shadow-sm">
              <div className="card-header bg-white border-0 py-3 d-flex justify-content-between align-items-center">
                <strong>{mr ? 'प्रभारी इतिहास' : 'In-charge History'}</strong>
                <span className="badge text-bg-light">{inchargeHistory.length}</span>
              </div>
              <div className="card-body">
                <div className="table-responsive">
                  <table className="table table-striped align-middle mb-0">
                    <thead>
                      <tr>
                        <th>{mr ? 'ऑर्डर' : 'Order'}</th>
                        <th>{mr ? 'प्रभारी विभाग' : 'In-charge Department'}</th>
                        <th>{mr ? 'प्रभारी पद' : 'In-charge Designation'}</th>
                        <th>{mr ? 'सुरूवात' : 'Start Date'}</th>
                        <th>{mr ? 'समाप्ती' : 'End Date'}</th>
                        <th>{mr ? 'स्थिती' : 'Status'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inchargeHistory.length === 0 ? (
                        <tr><td colSpan={6} className="text-center text-muted py-4">{mr ? 'इतिहास उपलब्ध नाही' : 'No in-charge history available.'}</td></tr>
                      ) : inchargeHistory.map((item) => (
                        <tr key={item.historyId}>
                          <td>{item.orderNo}</td>
                          <td>{item.toDepartment}</td>
                          <td>{item.toDesignation}</td>
                          <td>{item.inchargeStartDate ?? item.effectiveDate}</td>
                          <td>{item.inchargeEndDate ?? '-'}</td>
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
