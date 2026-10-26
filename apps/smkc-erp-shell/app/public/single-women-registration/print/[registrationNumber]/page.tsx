'use client'

import Link from 'next/link'
import { useParams, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  getSWRPrintableSubmissionSnapshot,
  type SWRPrintableSubmissionSnapshot,
} from '../../utils/printableSubmission'

const DOCUMENT_ITEMS = [
  { key: 'docSingleWomanProof', fileKey: 'singleWomanProofFileName', label: 'एकल महिला असल्याचा वैध पुरावा' },
  { key: 'docAadhaarCopy', fileKey: 'aadhaarCopyFileName', label: 'आधार कार्डची प्रत' },
  { key: 'docRationCopy', fileKey: 'rationCopyFileName', label: 'रेशन कार्डची प्रत' },
  { key: 'docVoterCopy', fileKey: 'voterCopyFileName', label: 'मतदार ओळखपत्राची प्रत' },
  { key: 'docBankPassbookOrCheque', fileKey: 'bankPassbookFileName', label: 'बँक पासबुक / रद्द केलेला धनादेश' },
  { key: 'docIncomeCertificate', fileKey: 'incomeCertificateFileName', label: 'उत्पन्नाचा दाखला (लागू असल्यास)' },
  { key: 'docDisabilityCertificate', fileKey: 'disabilityCertificateFileName', label: 'दिव्यांगत्व प्रमाणपत्र (लागू असल्यास)' },
  { key: 'docOther', fileKey: 'otherDocumentFileName', label: 'इतर संबंधित कागदपत्र' },
] as const

function formatDate(value: unknown): string {
  if (!value) return '—'
  const text = String(value)
  const parsed = new Date(text)
  if (Number.isNaN(parsed.getTime())) return text
  return new Intl.DateTimeFormat('mr-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(parsed)
}

function formatLabel(value: unknown): string {
  const text = String(value || '').trim()
  if (!text) return '—'
  if (text === 'YES') return 'होय'
  if (text === 'NO') return 'नाही'
  if (text === 'WIDOW') return 'विधवा'
  if (text === 'DESERTED') return 'परित्यक्ता'
  if (text === 'DIVORCED') return 'घटस्फोटित'
  if (text === 'UNMARRIED_35_PLUS') return 'अविवाहित 35+'
  if (text === 'HAS_FARM') return 'शेती आहे'
  if (text === 'LANDLESS') return 'जमीन नाही'
  if (text === 'RELATIVE_OTHER') return 'नातेवाईक/इतर'
  return text
}

function valueOrDash(value: unknown): string {
  const text = String(value || '').trim()
  return text || '—'
}

function displayArray(value: unknown): string {
  if (!Array.isArray(value)) return '—'
  const values = value.map((x) => String(x || '').trim()).filter(Boolean)
  return values.length ? values.join(', ') : '—'
}

export default function PublicSingleWomenPrintablePage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const contentRef = useRef<HTMLDivElement>(null)

  const [loading, setLoading] = useState(true)
  const [isDownloading, setIsDownloading] = useState(false)
  const [snapshot, setSnapshot] = useState<SWRPrintableSubmissionSnapshot | null>(null)

  const registrationNumber = useMemo(() => {
    const value = params?.registrationNumber
    if (Array.isArray(value)) return decodeURIComponent(value[0] ?? '')
    return decodeURIComponent(value ?? '')
  }, [params])

  useEffect(() => {
    setSnapshot(getSWRPrintableSubmissionSnapshot(registrationNumber))
    setLoading(false)
  }, [registrationNumber])

  async function downloadPdf() {
    if (!contentRef.current || !snapshot) return
    setIsDownloading(true)
    try {
      const html2pdf = (await import('html2pdf.js')).default as any
      await html2pdf()
        .set({
          filename: `single-women-form-${snapshot.registrationNumber}.pdf`,
          margin: [6, 6, 6, 6],
          image: { type: 'jpeg', quality: 0.95 },
          html2canvas: { scale: 1.3, useCORS: true, scrollY: 0, backgroundColor: '#ffffff' },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          pagebreak: { mode: ['css'] },
        })
        .from(contentRef.current)
        .save()
    } finally {
      setIsDownloading(false)
    }
  }

  useEffect(() => {
    if (!snapshot || loading) return

    if (searchParams.get('download') === '1') {
      const timer = window.setTimeout(() => { downloadPdf() }, 350)
      return () => window.clearTimeout(timer)
    }

    if (searchParams.get('autoprint') === '1') {
      const timer = window.setTimeout(() => { window.print() }, 350)
      return () => window.clearTimeout(timer)
    }
  }, [snapshot, loading, searchParams])

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>फॉर्म तपशील लोड होत आहे...</div>
  }

  if (!snapshot) {
    return (
      <div style={{ maxWidth: 760, margin: '24px auto', background: '#fff', borderRadius: 12, padding: 20 }}>
        <h2 style={{ marginBottom: 8 }}>फॉर्म तपशील उपलब्ध नाही</h2>
        <p style={{ color: '#5e7388' }}>या ब्राउझरमध्ये snapshot सापडला नाही. पुन्हा फॉर्म सबमिट करून Download / Print वापरा.</p>
        <Link href="/public/single-women-registration" className="btn btn-outline-primary btn-sm">फॉर्मकडे परत जा</Link>
      </div>
    )
  }

  const formData = snapshot.formData

  const docRows = DOCUMENT_ITEMS.map((item) => {
    const fileName = valueOrDash(formData[item.fileKey])
    const hasDoc = Boolean(formData[item.key]) || fileName !== '—'
    return {
      label: item.label,
      value: hasDoc ? (fileName !== '—' ? `होय (${fileName})` : 'होय') : 'नाही',
    }
  })

  return (
    <div style={{ background: '#f3f7fb', minHeight: '100vh', padding: '18px 14px' }}>
      <style jsx global>{`
        @page {
          size: A4 portrait;
          margin: 8mm;
        }

        html,
        body {
          background: #ffffff;
        }

        @media print {
          body {
            background: #fff !important;
          }

          .toolbar-no-print { display: none !important; }

          .print-form-sheet {
            width: 100% !important;
            min-height: auto !important;
            padding: 0 !important;
            box-shadow: none !important;
            border: none !important;
            margin: 0 !important;
          }

          .print-page-wrap {
            background: #fff !important;
            padding: 0 !important;
          }
        }
      `}</style>

      <div style={{ maxWidth: 1040, margin: '0 auto 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.2rem', color: '#18324a' }}>Single Women Form Copy</h1>
          <p style={{ margin: '4px 0 0', color: '#5e7388', fontSize: '0.9rem' }}>
            नोंदणी क्र. {snapshot.registrationNumber} · सार्वजनिक अर्ज प्रिंट स्वरूप
          </p>
        </div>
        <div className="toolbar-no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={downloadPdf} disabled={isDownloading}>
            <i className="bi bi-download me-1" />{isDownloading ? 'डाउनलोड होत आहे...' : 'अर्ज डाउनलोड करा'}
          </button>
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => window.print()}>
            <i className="bi bi-printer me-1" />Print
          </button>
          <Link href="/public/single-women-registration" className="btn btn-outline-primary btn-sm">
            फॉर्मकडे जा
          </Link>
        </div>
      </div>

      <div ref={contentRef} className="print-form-sheet print-page-wrap" style={reportStyle}>
        <HeaderBlock
          registrationNo={snapshot.registrationNumber}
          applicantName={valueOrDash(formData.fullName)}
          submittedAt={formatDate(snapshot.submittedAt)}
          status="SUBMITTED"
        />

        <Section title="1) वैयक्तिक माहिती">
          <InfoRow label="फॉर्म दिनांक" value={formatDate(formData.formDate)} />
          <InfoRow label="ऑफिस/प्रभाग" value={valueOrDash(formData.officePrabhag)} />
          <InfoRow label="महिलेचे संपूर्ण नाव" value={valueOrDash(formData.fullName)} />
          <InfoRow label="जन्म दिनांक" value={formatDate(formData.dob)} />
          <InfoRow label="वय" value={valueOrDash(formData.age)} />
          <InfoRow label="आधार क्रमांक" value={valueOrDash(formData.aadhaarNumber)} />
          <InfoRow label="मोबाईल क्रमांक" value={valueOrDash(formData.mobileNumber)} />
          <InfoRow label="ईमेल" value={valueOrDash(formData.email)} />
          <InfoRow label="रेशन कार्ड क्रमांक" value={valueOrDash(formData.rationCardNumber)} />
          <InfoRow label="मतदार ओळखपत्र क्रमांक" value={valueOrDash(formData.voterIdNumber)} />
          <InfoRow label="रेशन कार्ड प्रकार" value={formatLabel(formData.rationCardType)} />
          <InfoRow label="रेशन कार्ड प्रकार (इतर)" value={valueOrDash(formData.rationCardTypeOther)} />
          <InfoRow label="शिक्षण" value={valueOrDash(formData.education)} />
          <InfoRow label="शैक्षणिक पात्रता" value={valueOrDash(formData.educationQualification)} />
          <InfoRow label="उदरनिर्वाहाचे साधन" value={valueOrDash(formData.livelihoodSource)} />
          <InfoRow label="सध्याचा व्यवसाय" value={valueOrDash(formData.currentOccupation)} />
          <InfoRow label="मासिक उत्पन्न" value={valueOrDash(formData.monthlyIncome)} />
          <InfoRow label="महिला मासिक उत्पन्न" value={valueOrDash(formData.womanMonthlyIncome)} />
          <InfoRow label="कुटुंब वार्षिक उत्पन्न" value={valueOrDash(formData.familyAnnualIncome)} />
        </Section>

        <Section title="2) एकल महिला माहिती व पत्ता">
          <InfoRow label="एकल महिला प्रकार" value={formatLabel(formData.singleWomanType)} />
          <InfoRow label="एकल महिला प्रकार (इतर)" value={valueOrDash(formData.singleWomanTypeOther)} />
          <InfoRow label="दिव्यांग एकल महिला" value={formatLabel(formData.isDivyangSingleWoman)} />
          <InfoRow label="एकल महिला पुरावा प्रकार" value={valueOrDash(formData.singleWomanProofName)} />
          <InfoRow label="पुरावा कागदपत्र क्रमांक" value={valueOrDash(formData.proofDocumentNumber)} />
          <InfoRow label="पुरावा कागदपत्र दिनांक" value={formatDate(formData.proofDocumentDate)} />
          <InfoRow label="संपूर्ण पत्ता" value={valueOrDash(formData.fullAddress)} />
          <InfoRow label="शहर / प्रभाग" value={valueOrDash(formData.cityAreaPrabhag)} />
          <InfoRow label="पिनकोड" value={valueOrDash(formData.pinCode)} />
          <InfoRow label="निवास प्रकार" value={formatLabel(formData.residenceType)} />
          <InfoRow label="जमिनीचा तपशील" value={formatLabel(formData.landStatus)} />
          <InfoRow label="शेती क्षेत्र" value={valueOrDash(formData.landAreaAcre)} />
          <InfoRow label="BPL" value={formatLabel(formData.isBpl)} />
        </Section>

        <Section title="3) कुटुंब, अपत्ये व सहाय्य">
          <InfoRow label="कुटुंब सदस्य" value={valueOrDash(formData.familyMemberCount)} />
          <InfoRow label="एकूण मुले" value={valueOrDash(formData.totalChildren)} />
          <InfoRow label="मुलगे" value={valueOrDash(formData.boysCount)} />
          <InfoRow label="मुली" value={valueOrDash(formData.girlsCount)} />
          <InfoRow label="१८ खाली मुले" value={valueOrDash(formData.childrenBelow18Count)} />
          <InfoRow label="अपत्ये शिक्षण घेत आहेत" value={formatLabel(formData.childrenInEducation)} />
          <InfoRow label="बाल संगोपन शिष्यवृत्ती" value={formatLabel(formData.getsBalSangopanScholarship)} />
          <InfoRow label="स्वयं-सहायता गट सदस्य" value={formatLabel(formData.isSelfHelpGroupMember)} />
          <InfoRow label="कौशल्ये" value={displayArray(formData.skills)} />
          <InfoRow label="कौशल्ये (इतर)" value={valueOrDash(formData.skillsOther)} />
          <InfoRow label="आवश्यक सहाय्य" value={displayArray(formData.requiredSupport)} />
          <InfoRow label="आवश्यक सहाय्य (इतर)" value={valueOrDash(formData.requiredSupportOther)} />
          <InfoRow label="शासकीय योजनेचा लाभ घेत आहे" value={formatLabel(formData.isAvailingGovtScheme)} />
          <InfoRow label="शासकीय योजनेचे नाव" value={valueOrDash(formData.govtSchemeName)} />
          <InfoRow label="स्वयंरोजगार हवा आहे" value={formatLabel(formData.wantsSelfEmployment)} />
          <InfoRow label="अपेक्षित व्यवसाय प्रकार" value={valueOrDash(formData.expectedBusinessType)} />
          <InfoRow label="प्रमुख गरज" value={valueOrDash(formData.majorNeedSupport)} />
          <div style={{ gridColumn: '1 / -1' }}>
            <ChildrenTable children={formData.children || []} />
          </div>
        </Section>

        <Section title="4) बँक व घोषणा">
          <InfoRow label="बँक" value={valueOrDash(formData.bankName)} />
          <InfoRow label="शाखा" value={valueOrDash(formData.branchName)} />
          <InfoRow label="खाते क्रमांक" value={valueOrDash(formData.accountNumber)} />
          <InfoRow label="IFSC" value={valueOrDash(formData.ifscCode)} />
          <InfoRow label="खातेदार नाव" value={valueOrDash(formData.accountHolderName)} />
          <InfoRow label="घोषणा स्वीकारली" value={formatLabel(formData.declarationAccepted ? 'YES' : 'NO')} />
          <InfoRow label="घोषणा दिनांक" value={formatDate(formData.declarationDate)} />
          <InfoRow label="घोषणा ठिकाण" value={valueOrDash(formData.declarationPlace)} />
          <InfoRow label="अर्जदार सही नाव" value={valueOrDash(formData.applicantSignatureName)} />
          <InfoRow label="ऑपरेटर सही नाव" value={valueOrDash(formData.operatorSignatureName)} />
          <InfoRow label="पडताळणी अधिकारी सही" value={valueOrDash(formData.verifyingOfficerSignatureName)} />
          <InfoRow label="पडताळणी निष्कर्ष" value={valueOrDash(formData.verificationOutcome)} />
          <InfoRow label="पडताळणी टिपण" value={valueOrDash(formData.verificationRemarks)} />
          <InfoRow label="पडताळणी दिनांक" value={formatDate(formData.verificationDate)} />
          <InfoRow label="पडताळणी अधिकारी/पदनाम" value={valueOrDash(formData.verificationOfficerNameDesignation)} />
          <InfoRow label="कार्यालयीन शिक्का/नोट" value={valueOrDash(formData.officeSealNote)} />
        </Section>

        <Section title="5) कागदपत्र चेकलिस्ट">
          {docRows.map((item) => (
            <InfoRow key={item.label} label={item.label} value={item.value} />
          ))}
          <InfoRow label="इतर कागदपत्र तपशील" value={valueOrDash(formData.docOtherText)} />
        </Section>
      </div>
    </div>
  )
}

function HeaderBlock({ registrationNo, applicantName, submittedAt, status }: { registrationNo: string; applicantName: string; submittedAt: string; status: string }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #d9ecfb',
      paddingBottom: 7, marginBottom: 10, gap: 10,
    }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <img src="/assets/SMKC_NEW_LOGO_PNG.png" alt="SMKC Logo" style={{ width: 42, height: 42, borderRadius: '50%', objectFit: 'cover', border: '1px solid #cfdce8' }} />
        <div>
          <div style={{ fontSize: '0.68rem', color: '#5e7388' }}>Sangli Miraj Kupwad City Municipal Corporation</div>
          <h2 style={{ margin: '1px 0 0', fontSize: '0.9rem', color: '#0f5fa8' }}>महिला व बाल कल्याण विभाग - एकल महिला नोंदणी अर्ज</h2>
          <div style={{ marginTop: 2, fontSize: '0.72rem', color: '#5e7388' }}>अर्जदार: {applicantName}</div>
        </div>
      </div>
      <div style={{ textAlign: 'right', fontSize: '0.68rem', color: '#18324a', minWidth: 160 }}>
        <div><strong>नोंदणी क्र.:</strong> {registrationNo}</div>
        <div><strong>स्थिती:</strong> {status}</div>
        <div><strong>सादर दिनांक:</strong> {submittedAt}</div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ marginBottom: 8, pageBreakInside: 'avoid' }}>
      <h3 style={{ margin: 0, background: '#f0f6fd', border: '1px solid #dae8f6', color: '#0f5fa8', fontSize: '0.79rem', padding: '4px 6px' }}>{title}</h3>
      <div style={{ border: '1px solid #e6edf5', borderTop: 'none', padding: '4px 6px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 8px' }}>{children}</div>
    </section>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ border: '1px solid #e7eef6', borderRadius: 4, padding: '4px 6px', breakInside: 'avoid' }}>
      <div style={{ color: '#4b5f72', fontSize: '0.68rem', lineHeight: 1.2 }}>{label}</div>
      <div style={{ color: '#102235', fontSize: '0.76rem', fontWeight: 600, lineHeight: 1.25, marginTop: 1 }}>{value || '—'}</div>
    </div>
  )
}

function ChildrenTable({ children }: { children: Array<{ childName: string; age: string; school: string; isDivyang: string }> }) {
  return (
    <div style={{ marginTop: 2, border: '1px solid #dbe7f3', breakInside: 'avoid' }}>
      <div style={{ background: '#f8fbff', borderBottom: '1px solid #dbe7f3', padding: '4px 6px', fontSize: '0.76rem', fontWeight: 700 }}>
        अपत्य तपशील
      </div>
      {children.length === 0 ? (
        <div style={{ padding: '4px 6px', fontSize: '0.75rem', color: '#5e7388' }}>अपत्य तपशील उपलब्ध नाही.</div>
      ) : (
        children.map((child, index) => (
          <div
            key={`${child.childName}-${index}`}
            style={{
              display: 'grid',
              gridTemplateColumns: '24px 1.2fr 56px 1fr 68px',
              gap: 6,
              padding: '4px 6px',
              borderTop: index === 0 ? 'none' : '1px dashed #ecf2f8',
              fontSize: '0.74rem',
            }}
          >
            <div>{index + 1}</div>
            <div>{valueOrDash(child.childName)}</div>
            <div>{valueOrDash(child.age)}</div>
            <div>{valueOrDash(child.school)}</div>
            <div>{formatLabel(child.isDivyang)}</div>
          </div>
        ))
      )}
    </div>
  )
}

const reportStyle: CSSProperties = {
  width: '194mm',
  minHeight: '297mm',
  margin: '0 auto',
  background: '#fff',
  color: '#102235',
  boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
  padding: '8mm',
  boxSizing: 'border-box',
}
