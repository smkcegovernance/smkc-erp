const base = 'http://localhost:3000';

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function nowStamp() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

async function readJson(res, label) {
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`${label} returned non-JSON. status=${res.status} body=${text.slice(0, 500)}`);
  }
  return { json, text };
}

const stamp = nowStamp();
const mobile = `98${stamp.slice(-8)}`;
const aadhaar = `77${stamp.slice(-10)}`;

const publicPayload = {
  applicationMode: 'ONLINE',
  fullName: `Public E2E ${stamp}`,
  dob: '1993-06-12',
  mobileNumber: mobile,
  aadhaarNumber: aadhaar,
  district: 'Sangli',
  village: 'City Prabhag Test',
  ward: 'Office Prabhag Test',
  womenCategory: 'WIDOW',
  ageGroup: '30-44',
  occupation: 'Tailoring',
  annualIncome: '120000',
  childrenBelow6: '1',
  children6To14: '1',
  officePrabhag: 'Office Prabhag Test',
  fullAddress: 'House 1, Main Road, Sangli, Maharashtra',
  cityAreaPrabhag: 'City Prabhag Test',
  pinCode: '416416',
  singleWomanProofName: 'Death Certificate',
  proofDocumentNumber: `PRF-${stamp}`,
  proofDocumentDate: '2024-01-15',
  majorNeedSupport: 'Need livelihood and education support',
  declarationPlace: 'Sangli',
  declarationDate: '2026-09-03',
  applicantSignatureName: 'Applicant Public',
  requiredSupportSummary: 'Training|Loan|Scholarship',
  bankName: 'Bank of Maharashtra',
  branchName: 'Sangli Main',
  accountNumber: `1234567890${stamp.slice(-6)}`,
  ifscCode: 'MAHB0000123',
  accountHolderName: 'Applicant Public',
  familyMemberCount: '4',
  rationCardNumber: `RC-${stamp}`,
  voterIdNumber: `VN-${stamp}`,
  rationCardType: 'YELLOW',
  rationCardTypeOther: '',
  email: `public.${stamp}@example.com`,
  livelihoodSource: 'Self employment',
  isDivyangSingleWoman: 'N',
  residenceType: 'RENTED',
  landStatus: 'NO_LAND',
  landAreaAcre: '0',
  isBpl: 'Y',
  totalChildren: '2',
  boysCount: '1',
  girlsCount: '1',
  childrenBelow18Count: '2',
  childrenInEducation: 'Y',
  getsBalSangopanScholarship: 'N',
  educationQualification: 'HSC',
  currentOccupation: 'Tailoring and stitching',
  monthlyIncome: '10000',
  womanMonthlyIncome: '10000',
  familyAnnualIncome: '120000',
  isSelfHelpGroupMember: 'Y',
  requiredSupportOther: 'Assistance with market linkage',
  isAvailingGovtScheme: 'Y',
  govtSchemeName: 'Sanjay Gandhi Niradhar',
  wantsSelfEmployment: 'Y',
  expectedBusinessType: 'Small tailoring unit',
  skillsJson: JSON.stringify(['Tailoring', 'Embroidery']),
  requiredSupportJson: JSON.stringify(['Training', 'Loan', 'Scholarship']),
  otherInfo: JSON.stringify({
    profile: {
      officePrabhag: 'Office Prabhag Test',
      fullAddress: 'House 1, Main Road, Sangli, Maharashtra',
      cityAreaPrabhag: 'City Prabhag Test',
      pinCode: '416416'
    },
    details: {
      bankName: 'Bank of Maharashtra',
      branchName: 'Sangli Main',
      accountNumber: `1234567890${stamp.slice(-6)}`,
      ifscCode: 'MAHB0000123',
      accountHolderName: 'Applicant Public',
      familyMemberCount: '4',
      rationCardNumber: `RC-${stamp}`,
      voterIdNumber: `VN-${stamp}`
    },
    documents: {
      singleWomanProof: false,
      aadhaarCopy: false,
      rationCopy: false,
      voterCopy: false,
      bankPassbookOrCheque: false,
      incomeCertificate: false,
      disabilityCertificate: false,
      other: false,
      files: {}
    }
  }),
  schemes: ['SGN|Y', 'SHG|Y']
};

console.log('STEP 1: Public submit');
const createRes = await fetch(`${base}/api/public/single-women-registration`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(publicPayload)
});
const createOut = await readJson(createRes, 'Public submit');
assert(createRes.ok, `Public submit failed: ${createRes.status} ${createOut.text.slice(0, 500)}`);
assert(createOut.json?.success === true, `Public submit success=false: ${createOut.text.slice(0, 500)}`);

const regId = createOut.json?.data?.regId;
const regNo = createOut.json?.data?.registrationNumber;
assert(regId, 'Public submit did not return regId');
assert(regNo, 'Public submit did not return registrationNumber');
console.log(`CREATED regId=${regId} regNo=${regNo}`);

console.log('STEP 2: Department list/search includes new record');
const searchRes = await fetch(`${base}/api/women-child-welfare/single-women/register?q=${encodeURIComponent(regNo)}`);
const searchOut = await readJson(searchRes, 'Department search');
assert(searchRes.ok, `Department search failed: ${searchRes.status}`);
assert(searchOut.json?.success === true, `Department search success=false: ${searchOut.text.slice(0, 500)}`);
const rows = searchOut.json?.data || [];
assert(Array.isArray(rows), 'Department search data is not array');
assert(rows.some((r) => String(r.reg_id || r.REG_ID) === String(regId)), 'New record not found in department list');
console.log(`SEARCH rows=${rows.length} foundRegId=${regId}`);

console.log('STEP 3: Department VIEW (detail open)');
const viewRes = await fetch(`${base}/api/women-child-welfare/single-women/register/${encodeURIComponent(String(regId))}`);
const viewOut = await readJson(viewRes, 'Department view');
assert(viewRes.ok, `Department view failed: ${viewRes.status}`);
assert(viewOut.json?.success === true, `Department view success=false: ${viewOut.text.slice(0, 500)}`);
const row = viewOut.json?.data || {};
assert(String(row.reg_id) === String(regId), 'Department view returned wrong reg_id');
assert(String(row.ration_card_number || '') === `RC-${stamp}`, 'View mismatch for ration_card_number');
assert(String(row.voter_id_number || '') === `VN-${stamp}`, 'View mismatch for voter_id_number');
assert(String(row.email || '') === `public.${stamp}@example.com`, 'View mismatch for email');
console.log('VIEW verified: ration/voter/email matched');

console.log('STEP 4: Department EDIT (update)');
const editPayload = {
  ...publicPayload,
  fullName: `Public E2E Updated ${stamp}`,
  majorNeedSupport: 'Need support updated via edit flow',
  monthlyIncome: '12500',
  womanMonthlyIncome: '12500',
  familyAnnualIncome: '150000',
  expectedBusinessType: 'Tailoring and snacks unit',
  skillsJson: JSON.stringify(['Tailoring', 'Embroidery', 'Food Processing'])
};
const editRes = await fetch(`${base}/api/women-child-welfare/single-women/register/${encodeURIComponent(String(regId))}`, {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(editPayload)
});
const editOut = await readJson(editRes, 'Department edit');
assert(editRes.ok, `Department edit failed: ${editRes.status} ${editOut.text.slice(0, 500)}`);
assert(editOut.json?.success === true, `Department edit success=false: ${editOut.text.slice(0, 500)}`);
console.log('EDIT submit succeeded');

console.log('STEP 5: Department EDIT verify via detail fetch');
const verifyRes = await fetch(`${base}/api/women-child-welfare/single-women/register/${encodeURIComponent(String(regId))}`);
const verifyOut = await readJson(verifyRes, 'Department verify');
assert(verifyRes.ok, `Department verify failed: ${verifyRes.status}`);
assert(verifyOut.json?.success === true, `Department verify success=false: ${verifyOut.text.slice(0, 500)}`);
const updated = verifyOut.json?.data || {};
assert(String(updated.full_name || '') === `Public E2E Updated ${stamp}`, 'Edit verify mismatch for full_name');
assert(String(updated.monthly_income || '') === '12500', 'Edit verify mismatch for monthly_income');
assert(String(updated.family_annual_income || '') === '150000', 'Edit verify mismatch for family_annual_income');
console.log('EDIT verify passed');

console.log('STEP 6: Department VIEW for every record (management page open-details equivalent)');
const allRes = await fetch(`${base}/api/women-child-welfare/single-women/register`);
const allOut = await readJson(allRes, 'Department all-list');
assert(allRes.ok, `Department all-list failed: ${allRes.status}`);
assert(allOut.json?.success === true, `Department all-list success=false: ${allOut.text.slice(0, 500)}`);
const allRows = Array.isArray(allOut.json?.data) ? allOut.json.data : [];

let okCount = 0;
let failCount = 0;
const failures = [];
for (const r of allRows) {
  const id = r.reg_id || r.REG_ID;
  if (!id) {
    failCount += 1;
    failures.push('missing reg_id in list row');
    continue;
  }
  const oneRes = await fetch(`${base}/api/women-child-welfare/single-women/register/${encodeURIComponent(String(id))}`);
  const oneOut = await readJson(oneRes, `View record ${id}`);
  if (oneRes.ok && oneOut.json?.success === true) {
    okCount += 1;
  } else {
    failCount += 1;
    failures.push(`reg_id=${id} status=${oneRes.status}`);
  }
}

console.log(`ALL_RECORD_VIEW_CHECK total=${allRows.length} ok=${okCount} fail=${failCount}`);
if (failures.length > 0) {
  console.log('FAILURES:', failures.slice(0, 20));
}

assert(failCount === 0, `Some records failed view check. failCount=${failCount}`);

console.log('RESULT: PASS public-submit + department-view + department-edit + all-record-view-check');
