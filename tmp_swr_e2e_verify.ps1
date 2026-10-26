$ErrorActionPreference = 'Stop'
$base = 'http://localhost:3000/api/women-child-welfare/single-women/register'
$ts = [int][double]::Parse((Get-Date -UFormat %s))
$aad = '9999' + ($ts % 100000000).ToString().PadLeft(8, '0')
$mob = '9' + (($ts % 1000000000).ToString().PadLeft(9, '0'))

$payload = @{
  applicationMode = 'ONLINE'
  fullName = 'QA SWR Mapping'
  dob = '1990-01-02'
  mobileNumber = $mob
  aadhaarNumber = $aad
  district = 'Sangli'
  village = 'Test Area'
  ward = 'W1'
  womenCategory = 'WIDOW'
  occupation = 'Tailor'
  annualIncome = '120000'
  officePrabhag = 'Prabhag-1'
  cityAreaPrabhag = 'Test Area'
  fullAddress = 'Addr line'
  pinCode = '416416'
  education = 'B.A'
  proofDocumentNumber = 'DOC-001'
  totalChildren = '2'
  boysCount = '1'
  girlsCount = '1'
  childrenBelow18Count = '2'
  childrenInEducation = 'YES'
  getsBalSangopanScholarship = 'NO'
  isSelfHelpGroupMember = 'YES'
  educationQualification = 'Graduate'
  currentOccupation = 'Tailor'
  womanMonthlyIncome = '10000'
  familyAnnualIncome = '220000'
  skillsJson = '["शिवणकाम"]'
  requiredSupportJson = '["आर्थिक सहाय्य"]'
  otherInfo = (@{
    profile = @{ fullAddress = 'Addr line'; pinCode = '416416'; cityAreaPrabhag = 'Test Area'; officePrabhag = 'Prabhag-1' }
    details = @{
      education = 'B.A'
      proofDocumentNumber = 'DOC-001'
      totalChildren = '2'
      boysCount = '1'
      girlsCount = '1'
      childrenBelow18Count = '2'
      childrenInEducation = 'YES'
      getsBalSangopanScholarship = 'NO'
      children = @(@{ n = 'Child1'; a = '10'; s = 'School A'; d = 'NO' }, @{ n = 'Child2'; a = '7'; s = 'School B'; d = 'NO' })
      isSelfHelpGroupMember = 'YES'
      educationQualification = 'Graduate'
    }
  } | ConvertTo-Json -Depth 8 -Compress)
}

$create = Invoke-RestMethod -Method Post -Uri $base -ContentType 'application/json' -Body ($payload | ConvertTo-Json -Depth 12 -Compress)
$regNo = $create.registrationNumber
$regId = $create.data.regId

$u = $payload.Clone()
$u.education = 'M.A'
$u.proofDocumentNumber = 'DOC-002'
$u.boysCount = '2'
$u.girlsCount = '0'
$u.childrenInEducation = 'NO'
$u.getsBalSangopanScholarship = 'YES'
$u.isSelfHelpGroupMember = 'NO'
$u.educationQualification = 'Post Graduate'
$u.otherInfo = (@{
  profile = @{ fullAddress = 'Addr line'; pinCode = '416416'; cityAreaPrabhag = 'Test Area'; officePrabhag = 'Prabhag-1' }
  details = @{
    education = 'M.A'
    proofDocumentNumber = 'DOC-002'
    totalChildren = '2'
    boysCount = '2'
    girlsCount = '0'
    childrenBelow18Count = '2'
    childrenInEducation = 'NO'
    getsBalSangopanScholarship = 'YES'
    children = @(@{ n = 'Child1'; a = '11'; s = 'School A'; d = 'NO' }, @{ n = 'Child2'; a = '8'; s = 'School B'; d = 'NO' })
    isSelfHelpGroupMember = 'NO'
    educationQualification = 'Post Graduate'
  }
} | ConvertTo-Json -Depth 8 -Compress)

$null = Invoke-RestMethod -Method Put -Uri ($base + '/' + $regId) -ContentType 'application/json' -Body ($u | ConvertTo-Json -Depth 12 -Compress)
$get = Invoke-RestMethod -Method Get -Uri ($base + '/' + $regId)
$row = $get.data
$oi = $row.other_info | ConvertFrom-Json

[pscustomobject]@{
  regId = $regId
  regNo = $regNo
  dbEducation = [string]$row.education
  dbProofNo = [string]$row.proof_document_number
  dbChildrenInEdu = [string]$row.children_in_education
  dbBoys = [string]$row.boys_count
  dbGirls = [string]$row.girls_count
  dbScholar = [string]$row.gets_bal_sangopan_scholarship
  dbShg = [string]$row.is_self_help_group_member
  detailsEducation = [string]$oi.details.education
  detailsProofNo = [string]$oi.details.proofDocumentNumber
  detailsChildrenInEdu = [string]$oi.details.childrenInEducation
  detailsBoys = [string]$oi.details.boysCount
  detailsGirls = [string]$oi.details.girlsCount
  detailsScholar = [string]$oi.details.getsBalSangopanScholarship
  detailsShg = [string]$oi.details.isSelfHelpGroupMember
  child1Age = [string]$oi.details.children[0].a
} | Format-List | Out-String