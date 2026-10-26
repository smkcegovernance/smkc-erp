'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import DeptSidebar from '@/app/components/DeptSidebar'
import type { BudgetHead } from './shared'
import styles from './bmt-ui.module.css'

interface BmtShellProps {
  title: string
  subtitle: string
  sidebarOpen: boolean
  onToggleSidebar: () => void
  finYear: string
  onFinYearChange: (value: string) => void
  finYears: string[]
  acSubhead: string
  onAcSubheadChange: (value: string) => void
  budgetHeads: BudgetHead[]
  onRefresh: () => void
  children: React.ReactNode
}

const BMT_LINKS = [
  { href: '/accounts/bmt/dashboard', label: 'Dashboard', icon: 'bi-grid-1x2-fill' },
  { href: '/accounts/bmt/legacy-mapping', label: 'Legacy Mapping', icon: 'bi-diagram-3-fill' },
  { href: '/accounts/bmt/direct-bills', label: 'Direct Bills', icon: 'bi-receipt-cutoff' },
  { href: '/accounts/bmt/mapping-history', label: 'History', icon: 'bi-clock-history' },
]

export default function BmtShell(props: BmtShellProps) {
  const pathname = usePathname()
  const [headSearch, setHeadSearch] = useState('')
  const [headListOpen, setHeadListOpen] = useState(false)
  const headPickerRef = useRef<HTMLDivElement | null>(null)

  const selectedHead = useMemo(
    () => props.budgetHeads.find((h) => h.acSubhead === props.acSubhead) ?? null,
    [props.budgetHeads, props.acSubhead],
  )

  const fmtHead = (h: BudgetHead) => `${h.acSubhead} - ${h.acSubheadName}`

  useEffect(() => {
    if (selectedHead) {
      setHeadSearch(fmtHead(selectedHead))
      return
    }

    if (props.acSubhead) {
      setHeadSearch(props.acSubhead)
      return
    }

    setHeadSearch('')
  }, [selectedHead, props.acSubhead])

  useEffect(() => {
    const onDocClick = (event: MouseEvent) => {
      if (!headPickerRef.current) return
      const node = event.target as Node
      if (!headPickerRef.current.contains(node)) {
        setHeadListOpen(false)
      }
    }

    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  const filteredHeads = useMemo(() => {
    const q = headSearch.trim().toLowerCase()
    if (!q) return props.budgetHeads
    return props.budgetHeads.filter((h) =>
      h.acSubhead.toLowerCase().includes(q) ||
      h.acSubheadName.toLowerCase().includes(q),
    )
  }, [props.budgetHeads, headSearch])

  const pickHead = (h: BudgetHead) => {
    setHeadSearch(fmtHead(h))
    props.onAcSubheadChange(h.acSubhead)
    setHeadListOpen(false)
  }

  return (
    <div className={styles.pageWrap}>
      <DeptSidebar deptKey="accounts" isOpen={props.sidebarOpen} onToggle={props.onToggleSidebar} />
      <main className={styles.mainArea}>
        <nav className="dash-breadcrumb" aria-label="Breadcrumb">
          <Link href="/" className="dash-breadcrumb-home"><i className="bi bi-house-door-fill" /> Home</Link>
          <span className="dash-breadcrumb-sep">›</span>
          <Link href="/accounts/dashboard" className="dash-breadcrumb-home">Accounts</Link>
          <span className="dash-breadcrumb-sep">›</span>
          <span className="dash-breadcrumb-current">BMT</span>
        </nav>

        <div className={styles.hero}>
          <div className={styles.heroRow}>
            <span className={styles.heroIcon} aria-hidden="true">
              <i className="bi bi-link-45deg" />
            </span>
            <div>
              <h1 className={styles.heroTitle}>{props.title}</h1>
              <div className={styles.heroSubtitle}>{props.subtitle}</div>
            </div>
          </div>
        </div>

        <section className={`card border-0 ${styles.panel}`}>
          <div className={`card-body ${styles.filterGrid}`}>
            <div>
              <label className={styles.label}>Financial Year</label>
              <select className="form-select" value={props.finYear} onChange={(e) => props.onFinYearChange(e.target.value)}>
                {props.finYears.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div>
              <label className={styles.label}>Budget Head</label>
              <div className={styles.searchableSelect} ref={headPickerRef}>
                <input
                  type="text"
                  className="form-control"
                  value={headSearch}
                  placeholder="Type budget head or name..."
                  onFocus={() => setHeadListOpen(true)}
                  onChange={(e) => {
                    setHeadSearch(e.target.value)
                    setHeadListOpen(true)
                  }}
                />
                <button
                  type="button"
                  className={styles.searchableSelectToggle}
                  onClick={() => setHeadListOpen((v) => !v)}
                  aria-label="Toggle budget head options"
                >
                  <i className="bi bi-chevron-down" />
                </button>
                {headListOpen && (
                  <div className={styles.searchableSelectList}>
                    {filteredHeads.length === 0 && (
                      <div className={styles.searchableSelectEmpty}>No matching budget head</div>
                    )}
                    {filteredHeads.map((h) => {
                      const active = h.acSubhead === props.acSubhead
                      return (
                        <button
                          key={h.acSubhead}
                          type="button"
                          className={`${styles.searchableSelectItem}${active ? ` ${styles.active}` : ''}`}
                          onClick={() => pickHead(h)}
                        >
                          <span className={styles.code}>{h.acSubhead}</span>
                          <span className={styles.name}>{h.acSubheadName}</span>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
            <button className={`btn btn-outline-primary ${styles.refreshBtn}`} onClick={props.onRefresh}>
              <i className="bi bi-arrow-clockwise" /> Refresh
            </button>
          </div>
        </section>

        <section className={`card border-0 ${styles.panel}`}>
          <div className={`card-body ${styles.switcher}`}>
            {BMT_LINKS.map((item) => {
              const active = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`btn ${styles.switchBtn} ${active ? 'btn-primary' : 'btn-outline-primary'}`}
                >
                  <i className={`bi ${item.icon} me-1`} /> {item.label}
                </Link>
              )
            })}
          </div>
        </section>

        <section className={`card border-0 ${styles.contentCard}`}>
          <div className="card-body">{props.children}</div>
        </section>
      </main>
    </div>
  )
}
