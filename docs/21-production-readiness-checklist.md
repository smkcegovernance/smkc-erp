# Phase 6 — Production Readiness & Go-Live Checklist

## 1. Infrastructure & Deployment Blockers (Must Complete Before Phase 6 Go-Live)
- [ ] **Approved Oracle 12c Schema & Track B Verification:** Run `database/oracle12c/install_all.sql` and `15_verification.sql` on authorized Dev/Test & Production Oracle 12c (`AL32UTF8`), verify Marathi Unicode round-trip and `FOR UPDATE WAIT 5` concurrency.
- [ ] **API & Portal Hosting, TLS, DNS, Reverse Proxy & Firewall:** Provision separate External API Server and Next.js Portal hosts behind HTTPS/TLS, restrict API ingress to Portal BFF / approved origins, configure `EXTERNAL_API_BASE_URL`.
- [ ] **Secrets & Pool Sizing:** Provision `SESSION_SECRET`, Oracle pool credentials, and `poolMin`/`poolMax` sizing in server-only environment variables (never committed).
- [ ] **Persistent Session Store & Log Aggregation:** Configure Oracle-backed session persistence and centralized structured log shipping (no PII/tokens/OTPs).
- [ ] **Real Document Storage & Malware Scanning (PD-04):** Provision private non-public object/file storage and active AV/malware scanning before enabling real citizen uploads.
- [ ] **Real Citizen OTP / SMS Gateway (PD-06):** Integrate approved municipal SMS/OTP gateway and disable `ALLOW_SYNTHETIC_TEST_MODE`.
- [ ] **Real Officer Accounts & Password Policy:** Provision departmental officer accounts and disable synthetic test accounts.
- [ ] **Formal VAPT, Departmental UAT Sign-Off, Backup & Rollback Plan:** Complete independent VAPT, obtain formal SMKC departmental UAT sign-off (`docs/19-uat-checklist.md`), and verify database backup/rollback procedures.

## 2. Pending Decisions Classification (`docs/12-pending-decisions.md`)
- **Required Before Live Oracle Test (Track B):** Finalized Oracle 12c Dev/Test connection & schema sign-off.
- **Required Before Departmental UAT Sign-Off:** Confirmed registration open/close windows, capacity/waitlist policy, and standard rejection reason catalog.
- **Blocking Production Go-Live:** Real SMS/OTP gateway (PD-06), real document storage + malware scan (PD-04), real municipal officer accounts, VAPT, and deployment authorization.
