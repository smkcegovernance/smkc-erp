-- 13_document_requirement_seed.sql
-- Preliminary Per-Course Document Requirements (Subject to Departmental Sign-Off)

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-01-doc-doc-identity-aadhaar', 1, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-01-doc-doc-identity-secondary', 1, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-01-doc-doc-age-lc-or-birth', 1, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-01-doc-doc-education-12th', 1, 'doc-education-12th', 'education', 'proposed_mandatory', N'एच.एस.सी. (इयत्ता १२ वी) गुणपत्रिका किंवा उत्तीर्ण प्रमाणपत्र', N'HSC (12th Standard) Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार किमान १२ वी उत्तीर्ण ''आवश्यक'' आहे (अंतिम दस्तऐवज सूची विभागीय पुष्टीच्या अधीन).', N'Course Excel criteria state minimum 12th pass as Required (आवश्यक); final accepted document format remains subject to departmental approval.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-01-doc-doc-residence-smkc', 1, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-01-doc-doc-other-photos', 1, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-01-doc-doc-other-undertaking', 1, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-01-doc-doc-other-bank-passbook', 1, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-01-doc-doc-other-income', 1, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-01-doc-doc-other-ration-category', 1, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-01-doc-doc-other-caste', 1, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-02-doc-doc-identity-aadhaar', 2, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-02-doc-doc-identity-secondary', 2, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-02-doc-doc-age-lc-or-birth', 2, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-02-doc-doc-education-12th', 2, 'doc-education-12th', 'education', 'proposed_mandatory', N'एच.एस.सी. (इयत्ता १२ वी) गुणपत्रिका किंवा उत्तीर्ण प्रमाणपत्र', N'HSC (12th Standard) Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार किमान १२ वी उत्तीर्ण ''आवश्यक'' आहे (अंतिम दस्तऐवज सूची विभागीय पुष्टीच्या अधीन).', N'Course Excel criteria state minimum 12th pass as Required (आवश्यक); final accepted document format remains subject to departmental approval.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-02-doc-doc-residence-smkc', 2, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-02-doc-doc-other-photos', 2, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-02-doc-doc-other-undertaking', 2, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-02-doc-doc-other-bank-passbook', 2, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-02-doc-doc-other-income', 2, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-02-doc-doc-other-ration-category', 2, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-02-doc-doc-other-caste', 2, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-03-doc-doc-identity-aadhaar', 3, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-03-doc-doc-identity-secondary', 3, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-03-doc-doc-age-lc-or-birth', 3, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-03-doc-doc-education-10th', 3, 'doc-education-10th', 'education', 'proposed_mandatory', N'एस.एस.सी. (इयत्ता १० वी) गुणपत्रिका किंवा उत्तीर्ण प्रमाणपत्र', N'SSC (10th Standard) Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार किमान १० वी उत्तीर्ण ''आवश्यक'' आहे (अंतिम दस्तऐवज सूची विभागीय पुष्टीच्या अधीन).', N'Course Excel criteria state minimum 10th pass as Required (आवश्यक); final accepted document format remains subject to departmental approval.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-03-doc-doc-residence-smkc', 3, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-03-doc-doc-other-photos', 3, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-03-doc-doc-other-undertaking', 3, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-03-doc-doc-other-bank-passbook', 3, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-03-doc-doc-other-income', 3, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-03-doc-doc-other-ration-category', 3, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-03-doc-doc-other-caste', 3, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-04-doc-doc-identity-aadhaar', 4, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-04-doc-doc-identity-secondary', 4, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-04-doc-doc-age-lc-or-birth', 4, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-04-doc-doc-education-10th', 4, 'doc-education-10th', 'education', 'proposed_mandatory', N'एस.एस.सी. (इयत्ता १० वी) गुणपत्रिका किंवा उत्तीर्ण प्रमाणपत्र', N'SSC (10th Standard) Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार किमान १० वी उत्तीर्ण ''आवश्यक'' आहे (अंतिम दस्तऐवज सूची विभागीय पुष्टीच्या अधीन).', N'Course Excel criteria state minimum 10th pass as Required (आवश्यक); final accepted document format remains subject to departmental approval.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-04-doc-doc-residence-smkc', 4, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-04-doc-doc-other-photos', 4, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-04-doc-doc-other-undertaking', 4, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-04-doc-doc-other-bank-passbook', 4, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-04-doc-doc-other-income', 4, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-04-doc-doc-other-ration-category', 4, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-04-doc-doc-other-caste', 4, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-05-doc-doc-identity-aadhaar', 5, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-05-doc-doc-identity-secondary', 5, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-05-doc-doc-age-lc-or-birth', 5, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-05-doc-doc-education-10th', 5, 'doc-education-10th', 'education', 'proposed_mandatory', N'एस.एस.सी. (इयत्ता १० वी) गुणपत्रिका किंवा उत्तीर्ण प्रमाणपत्र', N'SSC (10th Standard) Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार किमान १० वी उत्तीर्ण ''आवश्यक'' आहे (अंतिम दस्तऐवज सूची विभागीय पुष्टीच्या अधीन).', N'Course Excel criteria state minimum 10th pass as Required (आवश्यक); final accepted document format remains subject to departmental approval.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-05-doc-doc-residence-smkc', 5, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-05-doc-doc-other-photos', 5, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-05-doc-doc-other-undertaking', 5, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-05-doc-doc-other-bank-passbook', 5, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-05-doc-doc-other-income', 5, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-05-doc-doc-other-ration-category', 5, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-05-doc-doc-other-caste', 5, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-06-doc-doc-identity-aadhaar', 6, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-06-doc-doc-identity-secondary', 6, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-06-doc-doc-age-lc-or-birth', 6, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-06-doc-doc-education-7th', 6, 'doc-education-7th', 'education', 'pending_confirmation', N'इयत्ता ७ वी उत्तीर्ण गुणपत्रिका किंवा प्रमाणपत्र', N'7th Standard Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार ७ वी उत्तीर्ण ''अपेक्षित'' आहे. विभागीय अंतिम मंजुरी मिळेपर्यंत हा दस्तऐवज बिनशर्त अनिवार्य मानला जात नाही.', N'Course Excel criteria list 7th pass as Expected (अपेक्षित). Not treated as unconditionally mandatory until confirmed by the department.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-06-doc-doc-residence-smkc', 6, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-06-doc-doc-other-photos', 6, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-06-doc-doc-other-undertaking', 6, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-06-doc-doc-other-bank-passbook', 6, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-06-doc-doc-other-income', 6, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-06-doc-doc-other-ration-category', 6, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-06-doc-doc-other-caste', 6, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-07-doc-doc-identity-aadhaar', 7, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-07-doc-doc-identity-secondary', 7, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-07-doc-doc-age-lc-or-birth', 7, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-07-doc-doc-education-7th', 7, 'doc-education-7th', 'education', 'pending_confirmation', N'इयत्ता ७ वी उत्तीर्ण गुणपत्रिका किंवा प्रमाणपत्र', N'7th Standard Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार ७ वी उत्तीर्ण ''अपेक्षित'' आहे. विभागीय अंतिम मंजुरी मिळेपर्यंत हा दस्तऐवज बिनशर्त अनिवार्य मानला जात नाही.', N'Course Excel criteria list 7th pass as Expected (अपेक्षित). Not treated as unconditionally mandatory until confirmed by the department.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-07-doc-doc-residence-smkc', 7, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-07-doc-doc-other-photos', 7, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-07-doc-doc-other-undertaking', 7, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-07-doc-doc-other-bank-passbook', 7, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-07-doc-doc-other-income', 7, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-07-doc-doc-other-ration-category', 7, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-07-doc-doc-other-caste', 7, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-08-doc-doc-identity-aadhaar', 8, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-08-doc-doc-identity-secondary', 8, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-08-doc-doc-age-lc-or-birth', 8, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-08-doc-doc-education-8th', 8, 'doc-education-8th', 'education', 'pending_confirmation', N'इयत्ता ८ वी उत्तीर्ण गुणपत्रिका किंवा प्रमाणपत्र', N'8th Standard Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार ८ वी उत्तीर्ण ''अपेक्षित'' आहे. विभागीय अंतिम मंजुरी मिळेपर्यंत हा दस्तऐवज बिनशर्त अनिवार्य मानला जात नाही.', N'Course Excel criteria list 8th pass as Expected (अपेक्षित). Not treated as unconditionally mandatory until confirmed by the department.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-08-doc-doc-residence-smkc', 8, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-08-doc-doc-other-photos', 8, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-08-doc-doc-other-undertaking', 8, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-08-doc-doc-other-bank-passbook', 8, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-08-doc-doc-other-income', 8, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-08-doc-doc-other-ration-category', 8, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-08-doc-doc-other-caste', 8, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-09-doc-doc-identity-aadhaar', 9, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-09-doc-doc-identity-secondary', 9, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-09-doc-doc-age-lc-or-birth', 9, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-09-doc-doc-education-10th', 9, 'doc-education-10th', 'education', 'proposed_mandatory', N'एस.एस.सी. (इयत्ता १० वी) गुणपत्रिका किंवा उत्तीर्ण प्रमाणपत्र', N'SSC (10th Standard) Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार किमान १० वी उत्तीर्ण ''आवश्यक'' आहे (अंतिम दस्तऐवज सूची विभागीय पुष्टीच्या अधीन).', N'Course Excel criteria state minimum 10th pass as Required (आवश्यक); final accepted document format remains subject to departmental approval.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-09-doc-doc-residence-smkc', 9, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-09-doc-doc-other-photos', 9, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-09-doc-doc-other-undertaking', 9, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-09-doc-doc-other-bank-passbook', 9, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-09-doc-doc-other-income', 9, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-09-doc-doc-other-ration-category', 9, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-09-doc-doc-other-caste', 9, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-10-doc-doc-identity-aadhaar', 10, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-10-doc-doc-identity-secondary', 10, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-10-doc-doc-age-lc-or-birth', 10, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-10-doc-doc-education-7th', 10, 'doc-education-7th', 'education', 'pending_confirmation', N'इयत्ता ७ वी उत्तीर्ण गुणपत्रिका किंवा प्रमाणपत्र', N'7th Standard Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार ७ वी उत्तीर्ण ''अपेक्षित'' आहे. विभागीय अंतिम मंजुरी मिळेपर्यंत हा दस्तऐवज बिनशर्त अनिवार्य मानला जात नाही.', N'Course Excel criteria list 7th pass as Expected (अपेक्षित). Not treated as unconditionally mandatory until confirmed by the department.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-10-doc-doc-residence-smkc', 10, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-10-doc-doc-other-photos', 10, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-10-doc-doc-other-undertaking', 10, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-10-doc-doc-other-bank-passbook', 10, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-10-doc-doc-other-income', 10, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-10-doc-doc-other-ration-category', 10, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-10-doc-doc-other-caste', 10, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-11-doc-doc-identity-aadhaar', 11, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-11-doc-doc-identity-secondary', 11, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-11-doc-doc-age-lc-or-birth', 11, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-11-doc-doc-education-7th', 11, 'doc-education-7th', 'education', 'pending_confirmation', N'इयत्ता ७ वी उत्तीर्ण गुणपत्रिका किंवा प्रमाणपत्र', N'7th Standard Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार ७ वी उत्तीर्ण ''अपेक्षित'' आहे. विभागीय अंतिम मंजुरी मिळेपर्यंत हा दस्तऐवज बिनशर्त अनिवार्य मानला जात नाही.', N'Course Excel criteria list 7th pass as Expected (अपेक्षित). Not treated as unconditionally mandatory until confirmed by the department.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-11-doc-doc-residence-smkc', 11, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-11-doc-doc-other-photos', 11, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-11-doc-doc-other-undertaking', 11, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-11-doc-doc-other-bank-passbook', 11, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-11-doc-doc-other-income', 11, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-11-doc-doc-other-ration-category', 11, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-11-doc-doc-other-caste', 11, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-12-doc-doc-identity-aadhaar', 12, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-12-doc-doc-identity-secondary', 12, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-12-doc-doc-age-lc-or-birth', 12, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-12-doc-doc-education-12th', 12, 'doc-education-12th', 'education', 'proposed_mandatory', N'एच.एस.सी. (इयत्ता १२ वी) गुणपत्रिका किंवा उत्तीर्ण प्रमाणपत्र', N'HSC (12th Standard) Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार किमान १२ वी उत्तीर्ण ''आवश्यक'' आहे (अंतिम दस्तऐवज सूची विभागीय पुष्टीच्या अधीन).', N'Course Excel criteria state minimum 12th pass as Required (आवश्यक); final accepted document format remains subject to departmental approval.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-12-doc-doc-residence-smkc', 12, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-12-doc-doc-other-photos', 12, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-12-doc-doc-other-undertaking', 12, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-12-doc-doc-other-bank-passbook', 12, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-12-doc-doc-other-income', 12, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-12-doc-doc-other-ration-category', 12, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-12-doc-doc-other-caste', 12, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-13-doc-doc-identity-aadhaar', 13, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-13-doc-doc-identity-secondary', 13, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-13-doc-doc-age-lc-or-birth', 13, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-13-doc-doc-education-8th', 13, 'doc-education-8th', 'education', 'pending_confirmation', N'इयत्ता ८ वी उत्तीर्ण गुणपत्रिका किंवा प्रमाणपत्र', N'8th Standard Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार ८ वी उत्तीर्ण ''अपेक्षित'' आहे. विभागीय अंतिम मंजुरी मिळेपर्यंत हा दस्तऐवज बिनशर्त अनिवार्य मानला जात नाही.', N'Course Excel criteria list 8th pass as Expected (अपेक्षित). Not treated as unconditionally mandatory until confirmed by the department.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-13-doc-doc-residence-smkc', 13, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-13-doc-doc-other-photos', 13, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-13-doc-doc-other-undertaking', 13, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-13-doc-doc-other-bank-passbook', 13, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-13-doc-doc-other-income', 13, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-13-doc-doc-other-ration-category', 13, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-13-doc-doc-other-caste', 13, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-14-doc-doc-identity-aadhaar', 14, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-14-doc-doc-identity-secondary', 14, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-14-doc-doc-age-lc-or-birth', 14, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-14-doc-doc-education-8th', 14, 'doc-education-8th', 'education', 'pending_confirmation', N'इयत्ता ८ वी उत्तीर्ण गुणपत्रिका किंवा प्रमाणपत्र', N'8th Standard Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार ८ वी उत्तीर्ण ''अपेक्षित'' आहे. विभागीय अंतिम मंजुरी मिळेपर्यंत हा दस्तऐवज बिनशर्त अनिवार्य मानला जात नाही.', N'Course Excel criteria list 8th pass as Expected (अपेक्षित). Not treated as unconditionally mandatory until confirmed by the department.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-14-doc-doc-residence-smkc', 14, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-14-doc-doc-other-photos', 14, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-14-doc-doc-other-undertaking', 14, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-14-doc-doc-other-bank-passbook', 14, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-14-doc-doc-other-income', 14, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-14-doc-doc-other-ration-category', 14, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-14-doc-doc-other-caste', 14, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-15-doc-doc-identity-aadhaar', 15, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-15-doc-doc-identity-secondary', 15, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-15-doc-doc-age-lc-or-birth', 15, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-15-doc-doc-education-12th', 15, 'doc-education-12th', 'education', 'proposed_mandatory', N'एच.एस.सी. (इयत्ता १२ वी) गुणपत्रिका किंवा उत्तीर्ण प्रमाणपत्र', N'HSC (12th Standard) Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार किमान १२ वी उत्तीर्ण ''आवश्यक'' आहे (अंतिम दस्तऐवज सूची विभागीय पुष्टीच्या अधीन).', N'Course Excel criteria state minimum 12th pass as Required (आवश्यक); final accepted document format remains subject to departmental approval.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-15-doc-doc-residence-smkc', 15, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-15-doc-doc-other-photos', 15, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-15-doc-doc-other-undertaking', 15, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-15-doc-doc-other-bank-passbook', 15, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-15-doc-doc-other-income', 15, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-15-doc-doc-other-ration-category', 15, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-15-doc-doc-other-caste', 15, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-16-doc-doc-identity-aadhaar', 16, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-16-doc-doc-identity-secondary', 16, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-16-doc-doc-age-lc-or-birth', 16, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-16-doc-doc-education-8th', 16, 'doc-education-8th', 'education', 'pending_confirmation', N'इयत्ता ८ वी उत्तीर्ण गुणपत्रिका किंवा प्रमाणपत्र', N'8th Standard Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार ८ वी उत्तीर्ण ''अपेक्षित'' आहे. विभागीय अंतिम मंजुरी मिळेपर्यंत हा दस्तऐवज बिनशर्त अनिवार्य मानला जात नाही.', N'Course Excel criteria list 8th pass as Expected (अपेक्षित). Not treated as unconditionally mandatory until confirmed by the department.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-16-doc-doc-residence-smkc', 16, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-16-doc-doc-other-photos', 16, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-16-doc-doc-other-undertaking', 16, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-16-doc-doc-other-bank-passbook', 16, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-16-doc-doc-other-income', 16, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-16-doc-doc-other-ration-category', 16, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-16-doc-doc-other-caste', 16, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-17-doc-doc-identity-aadhaar', 17, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-17-doc-doc-identity-secondary', 17, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-17-doc-doc-age-lc-or-birth', 17, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-17-doc-doc-education-8th', 17, 'doc-education-8th', 'education', 'pending_confirmation', N'इयत्ता ८ वी उत्तीर्ण गुणपत्रिका किंवा प्रमाणपत्र', N'8th Standard Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार ८ वी उत्तीर्ण ''अपेक्षित'' आहे. विभागीय अंतिम मंजुरी मिळेपर्यंत हा दस्तऐवज बिनशर्त अनिवार्य मानला जात नाही.', N'Course Excel criteria list 8th pass as Expected (अपेक्षित). Not treated as unconditionally mandatory until confirmed by the department.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-17-doc-doc-residence-smkc', 17, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-17-doc-doc-other-photos', 17, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-17-doc-doc-other-undertaking', 17, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-17-doc-doc-other-bank-passbook', 17, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-17-doc-doc-other-income', 17, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-17-doc-doc-other-ration-category', 17, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-17-doc-doc-other-caste', 17, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-18-doc-doc-identity-aadhaar', 18, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-18-doc-doc-identity-secondary', 18, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-18-doc-doc-age-lc-or-birth', 18, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-18-doc-doc-education-8th', 18, 'doc-education-8th', 'education', 'pending_confirmation', N'इयत्ता ८ वी उत्तीर्ण गुणपत्रिका किंवा प्रमाणपत्र', N'8th Standard Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार ८ वी उत्तीर्ण ''अपेक्षित'' आहे. विभागीय अंतिम मंजुरी मिळेपर्यंत हा दस्तऐवज बिनशर्त अनिवार्य मानला जात नाही.', N'Course Excel criteria list 8th pass as Expected (अपेक्षित). Not treated as unconditionally mandatory until confirmed by the department.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-18-doc-doc-residence-smkc', 18, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-18-doc-doc-other-photos', 18, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-18-doc-doc-other-undertaking', 18, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-18-doc-doc-other-bank-passbook', 18, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-18-doc-doc-other-income', 18, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-18-doc-doc-other-ration-category', 18, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-18-doc-doc-other-caste', 18, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-19-doc-doc-identity-aadhaar', 19, 'doc-identity-aadhaar', 'identity_age', 'proposed_mandatory', N'आधार कार्ड', N'Aadhaar Card', N'प्राथमिक विभागीय प्रस्तावानुसार ओळख पुरावा म्हणून प्रस्तावित अनिवार्य; कायदेशीर व प्रशासकीय अंतिम मंजुरी प्रलंबित आहे.', N'Proposed as mandatory identity proof in preliminary departmental requirements; legal and administrative approval remains pending.', 1);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-19-doc-doc-identity-secondary', 19, 'doc-identity-secondary', 'identity_age', 'optional', N'पॅन कार्ड किंवा मतदार ओळखपत्र', N'PAN Card or Voter ID', N'उपलब्ध असल्यास दुय्यम ओळख पुरावा म्हणून ऐच्छिक पर्याय.', N'Optional secondary identity proof, if available.', 2);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-19-doc-doc-age-lc-or-birth', 19, 'doc-age-lc-or-birth', 'identity_age', 'pending_confirmation', N'शाळा सोडल्याचा दाखला किंवा जन्म प्रमाणपत्र', N'School Leaving Certificate or Birth Certificate', N'वय पुराव्यासाठी प्रस्तावित दस्तऐवज; अभ्यासक्रमानुसार अचूक वयोमर्यादा व अंतिम पडताळणी नियम विभागीय मंजुरीच्या प्रतीक्षेत आहेत.', N'Proposed age proof document; exact course age limits and final verification rules remain pending departmental confirmation.', 3);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-19-doc-doc-education-7th', 19, 'doc-education-7th', 'education', 'pending_confirmation', N'इयत्ता ७ वी उत्तीर्ण गुणपत्रिका किंवा प्रमाणपत्र', N'7th Standard Marksheet or Passing Certificate', N'अभ्यासक्रमाच्या मूळ पात्रता निकषानुसार ७ वी उत्तीर्ण ''अपेक्षित'' आहे. विभागीय अंतिम मंजुरी मिळेपर्यंत हा दस्तऐवज बिनशर्त अनिवार्य मानला जात नाही.', N'Course Excel criteria list 7th pass as Expected (अपेक्षित). Not treated as unconditionally mandatory until confirmed by the department.', 4);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-19-doc-doc-residence-smkc', 19, 'doc-residence-smkc', 'residence', 'pending_confirmation', N'सांगली, मिरज किंवा कुपवाड मनपा कार्यक्षेत्रातील रहिवासी पुरावा', N'Local Residence Proof (SMKC Municipal Limits)', N'सांगली, मिरज व कुपवाड शहर महानगरपालिका कार्यक्षेत्रातील रहिवास सिद्ध करण्यासाठी खालीलपैकी प्रस्तावित पर्याय (अंतिम स्वीकृत पर्याय विभागीय मंजुरीच्या अधीन).', N'Proposed document alternatives to verify residence within Sangli, Miraj, or Kupwad municipal limits (final accepted list remains subject to departmental approval).', 5);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-19-doc-doc-other-photos', 19, 'doc-other-photos', 'other', 'pending_confirmation', N'अलीकडील पासपोर्ट आकाराची छायाचित्रे (2–3)', N'Recent Passport-Size Photographs (2–3)', N'प्राथमिक नियमांनुसार २ ते ३ छायाचित्रे प्रस्तावित आहेत; ऑनलाइन प्रणालीसाठी डिजिटल अपलोड संख्या अद्याप प्रलंबित आहे.', N'2 to 3 photographs stated in preliminary requirements; final digital upload quantity remains pending confirmation.', 6);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-19-doc-doc-other-undertaking', 19, 'doc-other-undertaking', 'other', 'proposed_mandatory', N'स्वाक्षरी केलेले हमीपत्र', N'Signed Undertaking', N'प्रशिक्षण कालावधीत नियमित उपस्थिती तसेच प्रशिक्षणानंतर रोजगार किंवा स्वयंरोजगार करण्याची तयारी दर्शविणारे हमीपत्र (अंतिम स्वरूप विभागीय पुष्टीच्या अधीन).', N'Undertaking regarding regular attendance during training and willingness to pursue employment or self-employment (exact format pending confirmation).', 7);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-19-doc-doc-other-bank-passbook', 19, 'doc-other-bank-passbook', 'other', 'conditional', N'बँक पासबुक प्रत', N'Bank Passbook Copy', N'अटीसापेक्ष — केवळ विद्यावेतन किंवा आर्थिक सहाय्य लागू असल्यासच आवश्यक ठरेल.', N'Conditional — required only if stipend or financial assistance applies under approved scheme terms.', 8);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-19-doc-doc-other-income', 19, 'doc-other-income', 'other', 'conditional', N'उत्पन्नाचा दाखला', N'Income Certificate', N'अटीसापेक्ष — विभागीय नियमांनुसार उत्पन्नाची अट लागू असल्यास.', N'Conditional — required where applicable under approved departmental rules.', 9);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-19-doc-doc-other-ration-category', 19, 'doc-other-ration-category', 'other', 'conditional', N'रेशन कार्ड प्रवर्ग तपशील', N'Ration Card Category Details', N'अटीसापेक्ष — लागू असल्यास प्रवर्ग पडताळणीसाठी.', N'Conditional — where ration card category verification applies.', 10);

INSERT INTO EP_DOCUMENT_REQUIREMENTS (DOC_REQUIREMENT_ID, COURSE_ID, DOCUMENT_CODE, CATEGORY, REQUIREMENT_STATUS, TITLE_MR, TITLE_EN, DESCRIPTION_MR, DESCRIPTION_EN, DISPLAY_ORDER)
VALUES ('SMKC-SKILL-19-doc-doc-other-caste', 19, 'doc-other-caste', 'other', 'conditional', N'जात प्रमाणपत्र', N'Caste Certificate', N'अटीसापेक्ष — मंजूर विभागीय नियमांनुसार जेथे लागू असेल तेथे.', N'Conditional — where applicable under approved departmental rules.', 11);

COMMIT;
