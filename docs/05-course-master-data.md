# 05 — Course Master Data

**Document Status:** Extracted and Independently Validated Against Excel Source

---

## 1. Source Verification Summary

- **Source Workbook:** [`references/Kaushalya_Prashikshan_Course_Criteria.xlsx`](../references/Kaushalya_Prashikshan_Course_Criteria.xlsx)
- **Worksheet:** `Course Criteria`
- **Columns Verified:** `Sr. No.` | `कोर्सचे नाव` | `कालावधी` | `संख्या` | `पात्रता निकष (Criteria)`
- **Total Row Handling:** Row 25 (`एकूण` / `1170`) is explicitly excluded from imported courses and verified against the computed capacity sum.
- **Validated Counts:**
  - **19** courses
  - **1,170** total listed seats
  - **96** eligibility criteria and notes (`18 × 5 = 90` plus `6` entries on Course 18 `Driving`, including 1 explicit note `टीप :`)
  - **14** criteria/notes containing `आवश्यक` (required)
  - **11** criteria containing `अपेक्षित` (expected)
  - **19** unique URL-friendly slugs

---

## 2. Extracted 19 Courses

| Sr. No. | Course Name (`कोर्सचे नाव`) | Slug | Duration | Seats (`संख्या`) | Criteria / Notes |
| ---: | --- | --- | --- | ---: | ---: |
| 1 | Tally Basic | `tally-basic` | 45 Days | 60 | 5 |
| 2 | GST Returns | `gst-returns` | 30 Days | 30 | 5 |
| 3 | Basic Graphics Designing | `basic-graphics-designing` | 45 Days | 60 | 5 |
| 4 | Digital Mantra (Computer Typing) | `digital-mantra-computer-typing` | 30 Days | 60 | 5 |
| 5 | MS-Office | `ms-office` | 45 Days | 60 | 5 |
| 6 | Tailoring | `tailoring` | 30 Days | 120 | 5 |
| 7 | Mehndi Designing | `mehndi-designing` | 30 Days | 60 | 5 |
| 8 | Cake & Chocolate Making | `cake-and-chocolate-making` | 30 Days | 60 | 5 |
| 9 | Home Appliances Basic Repair & Handling | `home-appliances-basic-repair-and-handling` | 45 Days | 30 | 5 |
| 10 | Hand Embroidery | `hand-embroidery` | 30 Days | 60 | 5 |
| 11 | Statewise Embroidery (Jardosi Work) | `statewise-embroidery-jardosi-work` | 30 Days | 60 | 5 |
| 12 | Social Media Management (Digital Marketing) | `social-media-management-digital-marketing` | 30 Days | 60 | 5 |
| 13 | Nail Art | `nail-art` | 30 Days | 60 | 5 |
| 14 | Mukhwas Making | `mukhwas-making` | 30 Days | 60 | 5 |
| 15 | Generative AI | `generative-ai` | 30 Days | 60 | 5 |
| 16 | Beauty Parlour | `beauty-parlour` | 30 Days | 90 | 5 |
| 17 | Cooking | `cooking` | 30 Days | 60 | 5 |
| 18 | Driving | `driving` | 30 Days | 60 | 6 (5 criteria + 1 `टीप :`) |
| 19 | Hastkala (Hand Craft) | `hastkala-hand-craft` | 30 Days | 60 | 5 |
| **Total** | **19 Courses** | — | — | **1,170** | **96** |

---

## 3. Integrity & Translation Separation

- **Authoritative Marathi Criteria:** Stored verbatim in [`src/config/courses.generated.json`](../src/config/courses.generated.json) and typed in [`src/config/courses.ts`](../src/config/courses.ts). No Marathi wording is rewritten, shortened, or paraphrased.
- **Distinction Between `आवश्यक` and `अपेक्षित`:** Preserved on every criterion via `marathiKeyword` and `requirementClassification` (`required_aavashyak` vs `expected_apekshit` vs `desirable_statement`).
- **Separate English Translations:** Maintained in [`src/config/course-translations.ts`](../src/config/course-translations.ts), with all 96 criterion translations explicitly flagged `reviewStatus: "pending_review"`.
- **Derived Education & Search Metadata:** Maintained separately in [`src/config/course-metadata.ts`](../src/config/course-metadata.ts) (mapping each course to `"7th" | "8th" | "10th" | "12th"`, preserving `आवश्यक` vs `अपेक्षित`, and storing Marathi display/search labels `courseLabelMr` flagged `labelMrReviewStatus: "pending_review"`). Shared catalogue and detail helper logic lives in [`src/lib/courses/catalogue.ts`](../src/lib/courses/catalogue.ts), [`src/lib/courses/catalogue-filter.ts`](../src/lib/courses/catalogue-filter.ts), [`src/lib/courses/course-detail.ts`](../src/lib/courses/course-detail.ts), and [`src/lib/courses/course-detail-builder.ts`](../src/lib/courses/course-detail-builder.ts).
- **Preliminary Document Framework:** Dynamically resolves course educational proof requirements (`7th`/`8th` mapped to `pending_confirmation` rather than unconditionally mandatory; `10th`/`12th` mapped to `proposed_mandatory`) via [`src/config/document-requirements.ts`](../src/config/document-requirements.ts).
- **Oracle Migration Readiness:** `toOracleCourseMigrationRecords()` in `src/config/courses.ts` projects strongly typed records matching future Oracle `COURSES` and `COURSE_CRITERIA` structures.
- **Repeatable Verification Commands:**
  - `npm run courses:extract` (`scripts/extract-courses.mjs`)
  - `npm run courses:validate` (`scripts/validate-courses.mjs` — validates both `courses.generated.json` and `course-metadata.ts` directly against Excel criterion #1)
