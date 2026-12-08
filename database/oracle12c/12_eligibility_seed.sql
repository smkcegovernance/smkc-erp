-- 12_eligibility_seed.sql
-- Verified 96 Original Marathi Eligibility Criteria & Notes (आवश्यक / अपेक्षित / Driving Legal Note Preserved)

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-01-crit-1', 1, 1, 'criterion', 'required_aavashyak', N'आवश्यक', N'• किमान १२ वी उत्तीर्ण असणे आवश्यक.', N'किमान १२ वी उत्तीर्ण असणे आवश्यक.', N'Minimum 12th pass is required.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-01-crit-2', 1, 2, 'criterion', 'required_aavashyak', N'आवश्यक', N'• संगणकाचे प्राथमिक ज्ञान असणे आवश्यक.', N'संगणकाचे प्राथमिक ज्ञान असणे आवश्यक.', N'Basic knowledge of computers is required.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-01-crit-3', 1, 3, 'criterion', 'desirable_statement', NULL, N'• अकाउंटिंग व फायनान्स क्षेत्रात आवड असावी.', N'अकाउंटिंग व फायनान्स क्षेत्रात आवड असावी.', N'Should have interest in the accounting and finance field.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-01-crit-4', 1, 4, 'criterion', 'required_aavashyak', N'आवश्यक', N'• बेसिक गणित व व्यवहारज्ञान असणे आवश्यक.', N'बेसिक गणित व व्यवहारज्ञान असणे आवश्यक.', N'Basic mathematics and transaction knowledge is required.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-01-crit-5', 1, 5, 'criterion', 'desirable_statement', NULL, N'• स्वयंरोजगार किंवा अकाउंटिंग क्षेत्रात रोजगार करण्याची इच्छा असावी.', N'स्वयंरोजगार किंवा अकाउंटिंग क्षेत्रात रोजगार करण्याची इच्छा असावी.', N'Should have willingness for self-employment or employment in the accounting field.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-02-crit-1', 2, 1, 'criterion', 'required_aavashyak', N'आवश्यक', N'• किमान १२ वी उत्तीर्ण असणे आवश्यक.', N'किमान १२ वी उत्तीर्ण असणे आवश्यक.', N'Minimum 12th pass is required.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-02-crit-2', 2, 2, 'criterion', 'required_aavashyak', N'आवश्यक', N'• Tally Basic किंवा अकाउंटिंगचे प्राथमिक ज्ञान असणे आवश्यक.', N'Tally Basic किंवा अकाउंटिंगचे प्राथमिक ज्ञान असणे आवश्यक.', N'Basic knowledge of Tally Basic or accounting is required.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-02-crit-3', 2, 3, 'criterion', 'desirable_statement', NULL, N'• GST व टॅक्सेशन क्षेत्रात काम करण्याची आवड असावी.', N'GST व टॅक्सेशन क्षेत्रात काम करण्याची आवड असावी.', N'Should have interest in working in the GST and taxation field.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-02-crit-4', 2, 4, 'criterion', 'desirable_statement', NULL, N'• संगणक व इंटरनेटचे प्राथमिक ज्ञान असावे.', N'संगणक व इंटरनेटचे प्राथमिक ज्ञान असावे.', N'Should have basic knowledge of computers and the internet.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-02-crit-5', 2, 5, 'criterion', 'desirable_statement', NULL, N'• अकाउंटिंग किंवा कर विवरणपत्र भरण्याच्या क्षेत्रात रोजगार करण्याची इच्छा असावी.', N'अकाउंटिंग किंवा कर विवरणपत्र भरण्याच्या क्षेत्रात रोजगार करण्याची इच्छा असावी.', N'Should have willingness to work in the accounting or tax return filing field.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-03-crit-1', 3, 1, 'criterion', 'required_aavashyak', N'आवश्यक', N'• किमान १० वी उत्तीर्ण असणे आवश्यक.', N'किमान १० वी उत्तीर्ण असणे आवश्यक.', N'Minimum 10th pass is required.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-03-crit-2', 3, 2, 'criterion', 'desirable_statement', NULL, N'• संगणक हाताळण्याचे प्राथमिक ज्ञान असावे.', N'संगणक हाताळण्याचे प्राथमिक ज्ञान असावे.', N'Should have basic knowledge of operating a computer.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-03-crit-3', 3, 3, 'criterion', 'desirable_statement', NULL, N'• कला, चित्रकला व डिझायनिंगमध्ये आवड असावी.', N'कला, चित्रकला व डिझायनिंगमध्ये आवड असावी.', N'Should have interest in art, drawing, and designing.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-03-crit-4', 3, 4, 'criterion', 'desirable_statement', NULL, N'• Photoshop / CorelDRAW शिकण्याची क्षमता असावी.', N'Photoshop / CorelDRAW शिकण्याची क्षमता असावी.', N'Should have the ability to learn Photoshop / CorelDRAW.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-03-crit-5', 3, 5, 'criterion', 'desirable_statement', NULL, N'• ग्राफिक डिझायनिंगद्वारे स्वयंरोजगार करण्याची इच्छा असावी.', N'ग्राफिक डिझायनिंगद्वारे स्वयंरोजगार करण्याची इच्छा असावी.', N'Should have willingness for self-employment through graphic designing.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-04-crit-1', 4, 1, 'criterion', 'required_aavashyak', N'आवश्यक', N'• किमान १० वी उत्तीर्ण असणे आवश्यक.', N'किमान १० वी उत्तीर्ण असणे आवश्यक.', N'Minimum 10th pass is required.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-04-crit-2', 4, 2, 'criterion', 'desirable_statement', NULL, N'• मराठी, हिंदी किंवा इंग्रजी भाषेचे प्राथमिक ज्ञान असावे.', N'मराठी, हिंदी किंवा इंग्रजी भाषेचे प्राथमिक ज्ञान असावे.', N'Should have basic knowledge of Marathi, Hindi, or English language.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-04-crit-3', 4, 3, 'criterion', 'desirable_statement', NULL, N'• संगणक व कीबोर्ड हाताळण्याची आवड असावी.', N'संगणक व कीबोर्ड हाताळण्याची आवड असावी.', N'Should have interest in handling a computer and keyboard.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-04-crit-4', 4, 4, 'criterion', 'desirable_statement', NULL, N'• टायपिंगचा सराव करण्याची तयारी असावी.', N'टायपिंगचा सराव करण्याची तयारी असावी.', N'Should be willing to practice typing.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-04-crit-5', 4, 5, 'criterion', 'desirable_statement', NULL, N'• कार्यालयीन कामकाज व डेटा एंट्री क्षेत्रात रोजगार करण्याची इच्छा असावी.', N'कार्यालयीन कामकाज व डेटा एंट्री क्षेत्रात रोजगार करण्याची इच्छा असावी.', N'Should have willingness to work in office administration and data entry.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-05-crit-1', 5, 1, 'criterion', 'required_aavashyak', N'आवश्यक', N'• किमान १० वी उत्तीर्ण असणे आवश्यक.', N'किमान १० वी उत्तीर्ण असणे आवश्यक.', N'Minimum 10th pass is required.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-05-crit-2', 5, 2, 'criterion', 'desirable_statement', NULL, N'• संगणकाचे प्राथमिक ज्ञान असावे.', N'संगणकाचे प्राथमिक ज्ञान असावे.', N'Should have basic knowledge of computers.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-05-crit-3', 5, 3, 'criterion', 'desirable_statement', NULL, N'• मराठी व इंग्रजी भाषेचे प्राथमिक ज्ञान असावे.', N'मराठी व इंग्रजी भाषेचे प्राथमिक ज्ञान असावे.', N'Should have basic knowledge of Marathi and English languages.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-05-crit-4', 5, 4, 'criterion', 'desirable_statement', NULL, N'• कार्यालयीन कामकाज, डेटा एंट्री व संगणकीय कामे शिकण्याची इच्छा असावी.', N'कार्यालयीन कामकाज, डेटा एंट्री व संगणकीय कामे शिकण्याची इच्छा असावी.', N'Should have willingness to learn office work, data entry, and computer tasks.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-05-crit-5', 5, 5, 'criterion', 'desirable_statement', NULL, N'• MS Word, Excel व PowerPoint शिकण्याची क्षमता असावी.', N'MS Word, Excel व PowerPoint शिकण्याची क्षमता असावी.', N'Should have the ability to learn MS Word, Excel, and PowerPoint.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-06-crit-1', 6, 1, 'criterion', 'expected_apekshit', N'अपेक्षित', N'• किमान ७ वी उत्तीर्ण असणे अपेक्षित.', N'किमान ७ वी उत्तीर्ण असणे अपेक्षित.', N'Minimum 7th pass is expected.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-06-crit-2', 6, 2, 'criterion', 'desirable_statement', NULL, N'• शिवणकामाची आवड असावी.', N'शिवणकामाची आवड असावी.', N'Should have interest in sewing/tailoring.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-06-crit-3', 6, 3, 'criterion', 'desirable_statement', NULL, N'• हाताने व मशीनद्वारे काम करण्याची क्षमता असावी.', N'हाताने व मशीनद्वारे काम करण्याची क्षमता असावी.', N'Should have the ability to work by hand and with a sewing machine.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-06-crit-4', 6, 4, 'criterion', 'required_aavashyak', N'आवश्यक', N'• प्रशिक्षणादरम्यान नियमित उपस्थिती आवश्यक.', N'प्रशिक्षणादरम्यान नियमित उपस्थिती आवश्यक.', N'Regular attendance during training is required.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-06-crit-5', 6, 5, 'criterion', 'desirable_statement', NULL, N'• स्वतःचा शिवणकाम व्यवसाय सुरू करण्याची इच्छा असावी.', N'स्वतःचा शिवणकाम व्यवसाय सुरू करण्याची इच्छा असावी.', N'Should have willingness to start one''s own tailoring business.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-07-crit-1', 7, 1, 'criterion', 'expected_apekshit', N'अपेक्षित', N'• किमान ७ वी उत्तीर्ण असणे अपेक्षित.', N'किमान ७ वी उत्तीर्ण असणे अपेक्षित.', N'Minimum 7th pass is expected.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-07-crit-2', 7, 2, 'criterion', 'desirable_statement', NULL, N'• चित्रकला व डिझाइनमध्ये आवड असावी.', N'चित्रकला व डिझाइनमध्ये आवड असावी.', N'Should have interest in drawing and design.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-07-crit-3', 7, 3, 'criterion', 'desirable_statement', NULL, N'• हाताने बारीक कलाकुसर करण्याची क्षमता असावी.', N'हाताने बारीक कलाकुसर करण्याची क्षमता असावी.', N'Should have the ability to do intricate handwork.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-07-crit-4', 7, 4, 'criterion', 'desirable_statement', NULL, N'• मेहंदी डिझाइनचे प्रशिक्षण घेण्याची इच्छा असावी.', N'मेहंदी डिझाइनचे प्रशिक्षण घेण्याची इच्छा असावी.', N'Should have willingness to take training in mehndi design.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-07-crit-5', 7, 5, 'criterion', 'desirable_statement', NULL, N'• मेहंदी आर्टिस्ट म्हणून स्वयंरोजगार करण्याची इच्छा असावी.', N'मेहंदी आर्टिस्ट म्हणून स्वयंरोजगार करण्याची इच्छा असावी.', N'Should have willingness for self-employment as a mehndi artist.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-08-crit-1', 8, 1, 'criterion', 'expected_apekshit', N'अपेक्षित', N'• किमान ८ वी उत्तीर्ण असणे अपेक्षित.', N'किमान ८ वी उत्तीर्ण असणे अपेक्षित.', N'Minimum 8th pass is expected.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-08-crit-2', 8, 2, 'criterion', 'desirable_statement', NULL, N'• बेकिंग व खाद्यपदार्थ तयार करण्याची आवड असावी.', N'बेकिंग व खाद्यपदार्थ तयार करण्याची आवड असावी.', N'Should have interest in baking and preparing food items.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-08-crit-3', 8, 3, 'criterion', 'desirable_statement', NULL, N'• स्वच्छता व अन्नसुरक्षेचे नियम पाळण्याची तयारी असावी.', N'स्वच्छता व अन्नसुरक्षेचे नियम पाळण्याची तयारी असावी.', N'Should be willing to follow hygiene and food safety rules.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-08-crit-4', 8, 4, 'criterion', 'desirable_statement', NULL, N'• मोजमाप व पाककृती समजून घेण्याची क्षमता असावी.', N'मोजमाप व पाककृती समजून घेण्याची क्षमता असावी.', N'Should have the ability to understand measurements and recipes.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-08-crit-5', 8, 5, 'criterion', 'desirable_statement', NULL, N'• केक व चॉकलेट निर्मितीद्वारे व्यवसाय करण्याची इच्छा असावी.', N'केक व चॉकलेट निर्मितीद्वारे व्यवसाय करण्याची इच्छा असावी.', N'Should have willingness to do business through cake and chocolate making.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-09-crit-1', 9, 1, 'criterion', 'required_aavashyak', N'आवश्यक', N'• किमान १० वी उत्तीर्ण असणे आवश्यक.', N'किमान १० वी उत्तीर्ण असणे आवश्यक.', N'Minimum 10th pass is required.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-09-crit-2', 9, 2, 'criterion', 'desirable_statement', NULL, N'• इलेक्ट्रिकल व इलेक्ट्रॉनिक्स क्षेत्रात आवड असावी.', N'इलेक्ट्रिकल व इलेक्ट्रॉनिक्स क्षेत्रात आवड असावी.', N'Should have interest in the electrical and electronics field.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-09-crit-3', 9, 3, 'criterion', 'desirable_statement', NULL, N'• प्राथमिक गणित व तांत्रिक बाबी समजण्याची क्षमता असावी.', N'प्राथमिक गणित व तांत्रिक बाबी समजण्याची क्षमता असावी.', N'Should have the ability to understand basic mathematics and technical aspects.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-09-crit-4', 9, 4, 'criterion', 'desirable_statement', NULL, N'• उपकरणांची दुरुस्ती करण्याची आवड असावी.', N'उपकरणांची दुरुस्ती करण्याची आवड असावी.', N'Should have interest in repairing appliances.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-09-crit-5', 9, 5, 'criterion', 'desirable_statement', NULL, N'• विद्युत सुरक्षेचे नियम पाळण्याची तयारी असावी.', N'विद्युत सुरक्षेचे नियम पाळण्याची तयारी असावी.', N'Should be willing to follow electrical safety rules.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-10-crit-1', 10, 1, 'criterion', 'expected_apekshit', N'अपेक्षित', N'• किमान ७ वी उत्तीर्ण असणे अपेक्षित.', N'किमान ७ वी उत्तीर्ण असणे अपेक्षित.', N'Minimum 7th pass is expected.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-10-crit-2', 10, 2, 'criterion', 'desirable_statement', NULL, N'• शिवणकाम व कलाकुसरीची आवड असावी.', N'शिवणकाम व कलाकुसरीची आवड असावी.', N'Should have interest in sewing and fine craftsmanship.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-10-crit-3', 10, 3, 'criterion', 'desirable_statement', NULL, N'• हाताने बारीक काम करण्याची क्षमता असावी.', N'हाताने बारीक काम करण्याची क्षमता असावी.', N'Should have the ability to do intricate handwork.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-10-crit-4', 10, 4, 'criterion', 'desirable_statement', NULL, N'• विविध प्रकारचे टाके व भरतकाम शिकण्याची इच्छा असावी.', N'विविध प्रकारचे टाके व भरतकाम शिकण्याची इच्छा असावी.', N'Should have willingness to learn various stitches and embroidery.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-10-crit-5', 10, 5, 'criterion', 'desirable_statement', NULL, N'• भरतकामाद्वारे स्वयंरोजगार करण्याची इच्छा असावी.', N'भरतकामाद्वारे स्वयंरोजगार करण्याची इच्छा असावी.', N'Should have willingness for self-employment through embroidery.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-11-crit-1', 11, 1, 'criterion', 'expected_apekshit', N'अपेक्षित', N'• किमान ७ वी उत्तीर्ण असणे अपेक्षित.', N'किमान ७ वी उत्तीर्ण असणे अपेक्षित.', N'Minimum 7th pass is expected.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-11-crit-2', 11, 2, 'criterion', 'desirable_statement', NULL, N'• भरतकाम व पारंपरिक कलाकुसरीची आवड असावी.', N'भरतकाम व पारंपरिक कलाकुसरीची आवड असावी.', N'Should have interest in embroidery and traditional craftsmanship.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-11-crit-3', 11, 3, 'criterion', 'desirable_statement', NULL, N'• हाताने बारीक व नाजूक काम करण्याची क्षमता असावी.', N'हाताने बारीक व नाजूक काम करण्याची क्षमता असावी.', N'Should have the ability to do fine and delicate handwork.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-11-crit-4', 11, 4, 'criterion', 'desirable_statement', NULL, N'• आरी वर्क व जरदोजी काम शिकण्याची तयारी असावी.', N'आरी वर्क व जरदोजी काम शिकण्याची तयारी असावी.', N'Should be willing to learn aari work and zardozi work.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-11-crit-5', 11, 5, 'criterion', 'desirable_statement', NULL, N'• कपड्यांवरील डिझायनिंगद्वारे व्यवसाय करण्याची इच्छा असावी.', N'कपड्यांवरील डिझायनिंगद्वारे व्यवसाय करण्याची इच्छा असावी.', N'Should have willingness to do business through garment designing.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-12-crit-1', 12, 1, 'criterion', 'required_aavashyak', N'आवश्यक', N'• किमान १२ वी उत्तीर्ण असणे आवश्यक.', N'किमान १२ वी उत्तीर्ण असणे आवश्यक.', N'Minimum 12th pass is required.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-12-crit-2', 12, 2, 'criterion', 'desirable_statement', NULL, N'• संगणक व स्मार्टफोन वापरण्याचे ज्ञान असावे.', N'संगणक व स्मार्टफोन वापरण्याचे ज्ञान असावे.', N'Should have knowledge of using a computer and smartphone.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-12-crit-3', 12, 3, 'criterion', 'desirable_statement', NULL, N'• इंटरनेट व सोशल मीडिया प्लॅटफॉर्मचे प्राथमिक ज्ञान असावे.', N'इंटरनेट व सोशल मीडिया प्लॅटफॉर्मचे प्राथमिक ज्ञान असावे.', N'Should have basic knowledge of the internet and social media platforms.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-12-crit-4', 12, 4, 'criterion', 'desirable_statement', NULL, N'• मराठी किंवा इंग्रजी भाषेत लेखन करण्याची क्षमता असावी.', N'मराठी किंवा इंग्रजी भाषेत लेखन करण्याची क्षमता असावी.', N'Should have the ability to write in Marathi or English.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-12-crit-5', 12, 5, 'criterion', 'desirable_statement', NULL, N'• डिजिटल मार्केटिंग व ऑनलाइन व्यवसाय क्षेत्रात रोजगार करण्याची इच्छा असावी.', N'डिजिटल मार्केटिंग व ऑनलाइन व्यवसाय क्षेत्रात रोजगार करण्याची इच्छा असावी.', N'Should have willingness to work in digital marketing and online business.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-13-crit-1', 13, 1, 'criterion', 'expected_apekshit', N'अपेक्षित', N'• किमान ८ वी उत्तीर्ण असणे अपेक्षित.', N'किमान ८ वी उत्तीर्ण असणे अपेक्षित.', N'Minimum 8th pass is expected.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-13-crit-2', 13, 2, 'criterion', 'desirable_statement', NULL, N'• ब्युटी व फॅशन क्षेत्रात आवड असावी.', N'ब्युटी व फॅशन क्षेत्रात आवड असावी.', N'Should have interest in the beauty and fashion field.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-13-crit-3', 13, 3, 'criterion', 'desirable_statement', NULL, N'• हाताने बारीक कलाकुसर करण्याची क्षमता असावी.', N'हाताने बारीक कलाकुसर करण्याची क्षमता असावी.', N'Should have the ability to do intricate handwork.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-13-crit-4', 13, 4, 'criterion', 'desirable_statement', NULL, N'• स्वच्छता व निर्जंतुकीकरणाचे नियम पाळण्याची तयारी असावी.', N'स्वच्छता व निर्जंतुकीकरणाचे नियम पाळण्याची तयारी असावी.', N'Should be willing to follow hygiene and sterilization rules.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-13-crit-5', 13, 5, 'criterion', 'desirable_statement', NULL, N'• नेल आर्टिस्ट म्हणून स्वयंरोजगार करण्याची इच्छा असावी.', N'नेल आर्टिस्ट म्हणून स्वयंरोजगार करण्याची इच्छा असावी.', N'Should have willingness for self-employment as a nail artist.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-14-crit-1', 14, 1, 'criterion', 'expected_apekshit', N'अपेक्षित', N'• किमान ८ वी उत्तीर्ण असणे अपेक्षित.', N'किमान ८ वी उत्तीर्ण असणे अपेक्षित.', N'Minimum 8th pass is expected.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-14-crit-2', 14, 2, 'criterion', 'desirable_statement', NULL, N'• खाद्यपदार्थ तयार करण्याची आवड असावी.', N'खाद्यपदार्थ तयार करण्याची आवड असावी.', N'Should have interest in preparing food items.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-14-crit-3', 14, 3, 'criterion', 'desirable_statement', NULL, N'• साहित्याचे मोजमाप व मिश्रण करण्याची क्षमता असावी.', N'साहित्याचे मोजमाप व मिश्रण करण्याची क्षमता असावी.', N'Should have the ability to measure and mix ingredients.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-14-crit-4', 14, 4, 'criterion', 'desirable_statement', NULL, N'• अन्नपदार्थांची स्वच्छता व साठवणूक याबाबत जागरूकता असावी.', N'अन्नपदार्थांची स्वच्छता व साठवणूक याबाबत जागरूकता असावी.', N'Should have awareness regarding hygiene and storage of food items.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-14-crit-5', 14, 5, 'criterion', 'desirable_statement', NULL, N'• मुखवास निर्मिती व विक्रीचा व्यवसाय करण्याची इच्छा असावी.', N'मुखवास निर्मिती व विक्रीचा व्यवसाय करण्याची इच्छा असावी.', N'Should have willingness to run a mukhwas production and sales business.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-15-crit-1', 15, 1, 'criterion', 'required_aavashyak', N'आवश्यक', N'• किमान १२ वी उत्तीर्ण असणे आवश्यक.', N'किमान १२ वी उत्तीर्ण असणे आवश्यक.', N'Minimum 12th pass is required.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-15-crit-2', 15, 2, 'criterion', 'desirable_statement', NULL, N'• संगणक व स्मार्टफोन हाताळण्याचे ज्ञान असावे.', N'संगणक व स्मार्टफोन हाताळण्याचे ज्ञान असावे.', N'Should have knowledge of operating a computer and smartphone.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-15-crit-3', 15, 3, 'criterion', 'desirable_statement', NULL, N'• इंटरनेट वापरण्याचे प्राथमिक ज्ञान असावे.', N'इंटरनेट वापरण्याचे प्राथमिक ज्ञान असावे.', N'Should have basic knowledge of using the internet.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-15-crit-4', 15, 4, 'criterion', 'desirable_statement', NULL, N'• नवीन तंत्रज्ञान शिकण्याची आवड असावी.', N'नवीन तंत्रज्ञान शिकण्याची आवड असावी.', N'Should have interest in learning new technology.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-15-crit-5', 15, 5, 'criterion', 'desirable_statement', NULL, N'• डिजिटल सेवा, कंटेंट क्रिएशन व ऑनलाइन कामाद्वारे रोजगार करण्याची इच्छा असावी.', N'डिजिटल सेवा, कंटेंट क्रिएशन व ऑनलाइन कामाद्वारे रोजगार करण्याची इच्छा असावी.', N'Should have willingness to earn employment through digital services, content creation, and online work.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-16-crit-1', 16, 1, 'criterion', 'expected_apekshit', N'अपेक्षित', N'• किमान ८ वी उत्तीर्ण असणे अपेक्षित.', N'किमान ८ वी उत्तीर्ण असणे अपेक्षित.', N'Minimum 8th pass is expected.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-16-crit-2', 16, 2, 'criterion', 'desirable_statement', NULL, N'• ब्युटी व वेलनेस क्षेत्रात आवड असावी.', N'ब्युटी व वेलनेस क्षेत्रात आवड असावी.', N'Should have interest in the beauty and wellness field.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-16-crit-3', 16, 3, 'criterion', 'desirable_statement', NULL, N'• वैयक्तिक स्वच्छता व ग्राहकांशी संवाद साधण्याचे कौशल्य असावे.', N'वैयक्तिक स्वच्छता व ग्राहकांशी संवाद साधण्याचे कौशल्य असावे.', N'Should have personal hygiene and skills in communicating with customers.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-16-crit-4', 16, 4, 'criterion', 'desirable_statement', NULL, N'• प्रशिक्षणादरम्यान प्रात्यक्षिकांमध्ये सहभाग घेण्याची तयारी असावी.', N'प्रशिक्षणादरम्यान प्रात्यक्षिकांमध्ये सहभाग घेण्याची तयारी असावी.', N'Should be willing to participate in practical sessions during training.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-16-crit-5', 16, 5, 'criterion', 'desirable_statement', NULL, N'• स्वतःचे ब्युटी पार्लर सुरू करण्याची किंवा या क्षेत्रात रोजगार करण्याची इच्छा असावी.', N'स्वतःचे ब्युटी पार्लर सुरू करण्याची किंवा या क्षेत्रात रोजगार करण्याची इच्छा असावी.', N'Should have willingness to start one''s own beauty parlour or work in this field.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-17-crit-1', 17, 1, 'criterion', 'expected_apekshit', N'अपेक्षित', N'• किमान ८ वी उत्तीर्ण असणे अपेक्षित.', N'किमान ८ वी उत्तीर्ण असणे अपेक्षित.', N'Minimum 8th pass is expected.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-17-crit-2', 17, 2, 'criterion', 'desirable_statement', NULL, N'• स्वयंपाक करण्याची आवड असावी.', N'स्वयंपाक करण्याची आवड असावी.', N'Should have interest in cooking.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-17-crit-3', 17, 3, 'criterion', 'desirable_statement', NULL, N'• अन्नपदार्थांची स्वच्छता व सुरक्षितता राखण्याची तयारी असावी.', N'अन्नपदार्थांची स्वच्छता व सुरक्षितता राखण्याची तयारी असावी.', N'Should be willing to maintain food hygiene and safety.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-17-crit-4', 17, 4, 'criterion', 'desirable_statement', NULL, N'• विविध खाद्यपदार्थ तयार करण्याची आवड असावी.', N'विविध खाद्यपदार्थ तयार करण्याची आवड असावी.', N'Should have interest in preparing various food dishes.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-17-crit-5', 17, 5, 'criterion', 'desirable_statement', NULL, N'• घरगुती खाद्यपदार्थ, टिफिन सर्व्हिस किंवा केटरिंग व्यवसाय करण्याची इच्छा असावी.', N'घरगुती खाद्यपदार्थ, टिफिन सर्व्हिस किंवा केटरिंग व्यवसाय करण्याची इच्छा असावी.', N'Should have willingness to run a homemade food, tiffin service, or catering business.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-18-crit-1', 18, 1, 'criterion', 'expected_apekshit', N'अपेक्षित', N'• किमान ८ वी उत्तीर्ण असणे अपेक्षित.', N'किमान ८ वी उत्तीर्ण असणे अपेक्षित.', N'Minimum 8th pass is expected.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-18-crit-2', 18, 2, 'criterion', 'desirable_statement', NULL, N'• मोटार वाहन चालविण्याची आवड व शारीरिक क्षमता असावी.', N'मोटार वाहन चालविण्याची आवड व शारीरिक क्षमता असावी.', N'Should have interest in driving motor vehicles and physical fitness/ability.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-18-crit-3', 18, 3, 'criterion', 'desirable_statement', NULL, N'• वाहतूक नियम व रस्ते सुरक्षेचे ज्ञान घेण्याची तयारी असावी.', N'वाहतूक नियम व रस्ते सुरक्षेचे ज्ञान घेण्याची तयारी असावी.', N'Should be willing to learn traffic rules and road safety.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-18-crit-4', 18, 4, 'criterion', 'required_aavashyak', N'आवश्यक', N'• वैध शिकाऊ वाहन परवाना (Learner''s Licence) घेण्यासाठी आवश्यक पात्रता असावी.', N'वैध शिकाऊ वाहन परवाना (Learner''s Licence) घेण्यासाठी आवश्यक पात्रता असावी.', N'Should meet the required eligibility to obtain a valid Learner''s Licence.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-18-crit-5', 18, 5, 'criterion', 'desirable_statement', NULL, N'• वाहन चालविण्याचे प्रशिक्षण घेऊन रोजगार करण्याची इच्छा असावी.', N'वाहन चालविण्याचे प्रशिक्षण घेऊन रोजगार करण्याची इच्छा असावी.', N'Should have willingness to take driving training and seek employment.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-18-crit-6', 18, 6, 'note', 'required_aavashyak', N'आवश्यक', N'• टीप : वाहन परवाना व इतर कायदेशीर अटी मोटार वाहन कायद्यानुसार पूर्ण करणे आवश्यक राहील.', N'टीप : वाहन परवाना व इतर कायदेशीर अटी मोटार वाहन कायद्यानुसार पूर्ण करणे आवश्यक राहील.', N'Note: Fulfilling driving licence and other legal conditions as per the Motor Vehicles Act will be required.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-19-crit-1', 19, 1, 'criterion', 'expected_apekshit', N'अपेक्षित', N'• किमान ७ वी उत्तीर्ण असणे अपेक्षित.', N'किमान ७ वी उत्तीर्ण असणे अपेक्षित.', N'Minimum 7th pass is expected.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-19-crit-2', 19, 2, 'criterion', 'desirable_statement', NULL, N'• हस्तकला व सजावटीच्या वस्तू तयार करण्याची आवड असावी.', N'हस्तकला व सजावटीच्या वस्तू तयार करण्याची आवड असावी.', N'Should have interest in handicrafts and making decorative items.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-19-crit-3', 19, 3, 'criterion', 'desirable_statement', NULL, N'• कल्पकता व कलात्मक कौशल्य असावे.', N'कल्पकता व कलात्मक कौशल्य असावे.', N'Should have creativity and artistic skills.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-19-crit-4', 19, 4, 'criterion', 'desirable_statement', NULL, N'• विविध साहित्य वापरून वस्तू तयार करण्याची तयारी असावी.', N'विविध साहित्य वापरून वस्तू तयार करण्याची तयारी असावी.', N'Should be willing to make items using various materials.', 'pending_review');

INSERT INTO EP_COURSE_CRITERIA (CRITERION_ID, COURSE_ID, DISPLAY_ORDER, ENTRY_TYPE, REQUIREMENT_CLASS, MARATHI_KEYWORD, RAW_LINE_MR, CRITERION_TEXT_MR, CRITERION_TEXT_EN, EN_REVIEW_STATUS)
VALUES ('SMKC-SKILL-19-crit-5', 19, 5, 'criterion', 'desirable_statement', NULL, N'• हस्तकलेच्या वस्तूंचे उत्पादन व विक्री करून स्वयंरोजगार करण्याची इच्छा असावी.', N'हस्तकलेच्या वस्तूंचे उत्पादन व विक्री करून स्वयंरोजगार करण्याची इच्छा असावी.', N'Should have willingness for self-employment by producing and selling handicraft items.', 'pending_review');

COMMIT;
