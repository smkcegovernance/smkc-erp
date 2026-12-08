-- 10_master_seed.sql
-- Department, Initial Programme (Registration Closed), and Pending Policy Registry

INSERT INTO EP_DEPARTMENTS (DEPARTMENT_CODE, NAME_MR, NAME_EN, IS_ACTIVE)
VALUES ('WCD', N'महिला व बालविकास विभाग / समाजविकास विभाग', N'Women and Child Development Department / Social Development Department', 1);

INSERT INTO EP_PROGRAMMES (PROGRAMME_CODE, DEPARTMENT_CODE, SLUG, PROGRAMME_TYPE, NAME_MR, NAME_EN, REGISTRATION_OPEN, REGISTRATION_STATUS, IS_ACTIVE)
VALUES ('SMKC-WCD-SKILL-2026', 'WCD', 'womens-skill-training', 'skill_training', N'महिला कौशल्य प्रशिक्षण कार्यक्रम', N'Women''s Skill Training Programme', 0, 'NOT_YET_OPEN', 1);

INSERT INTO EP_SYSTEM_POLICIES (POLICY_KEY, PENDING_DECISION_ID, CLASSIFICATION, POLICY_VALUE, IS_ENFORCED, DESCRIPTION_EN)
VALUES ('coursesPerApplicant', 'PD-01', 'pending_departmental_decision', 'unconfigured', 0, N'Single vs multiple courses per applicant remains pending departmental decision.');

INSERT INTO EP_SYSTEM_POLICIES (POLICY_KEY, PENDING_DECISION_ID, CLASSIFICATION, POLICY_VALUE, IS_ENFORCED, DESCRIPTION_EN)
VALUES ('duplicateApplicationRule', 'PD-02', 'pending_departmental_decision', 'pending', 0, N'Duplicate applicant detection criteria remain pending departmental decision.');

INSERT INTO EP_SYSTEM_POLICIES (POLICY_KEY, PENDING_DECISION_ID, CLASSIFICATION, POLICY_VALUE, IS_ENFORCED, DESCRIPTION_EN)
VALUES ('ageLimits', 'PD-03', 'pending_departmental_decision', 'none_enforced', 0, N'Age is computed for display only; zero unapproved cutoffs are enforced.');

INSERT INTO EP_SYSTEM_POLICIES (POLICY_KEY, PENDING_DECISION_ID, CLASSIFICATION, POLICY_VALUE, IS_ENFORCED, DESCRIPTION_EN)
VALUES ('identityVerificationMethod', 'PD-06', 'pending_departmental_decision', 'otp_pending', 0, N'Citizen OTP or secondary tracking verification remains pending confirmation.');

INSERT INTO EP_SYSTEM_POLICIES (POLICY_KEY, PENDING_DECISION_ID, CLASSIFICATION, POLICY_VALUE, IS_ENFORCED, DESCRIPTION_EN)
VALUES ('aadhaarRequirement', 'PD-04', 'pending_departmental_decision', 'not_collected', 0, N'Aadhaar collection and alternatives remain pending legal/departmental sign-off.');

INSERT INTO EP_SYSTEM_POLICIES (POLICY_KEY, PENDING_DECISION_ID, CLASSIFICATION, POLICY_VALUE, IS_ENFORCED, DESCRIPTION_EN)
VALUES ('higherQualificationSubstitution', 'PD-11', 'pending_departmental_decision', 'pending_departmental_decision', 0, N'Relaxation of अपेक्षित vs आवश्यक and higher-qualification substitution are pending.');

INSERT INTO EP_SYSTEM_POLICIES (POLICY_KEY, PENDING_DECISION_ID, CLASSIFICATION, POLICY_VALUE, IS_ENFORCED, DESCRIPTION_EN)
VALUES ('requiredDocuments', 'PD-05', 'proposed_departmental_requirement', 'proposed_only', 0, N'Preliminary document checklist awaits departmental approval.');

INSERT INTO EP_SYSTEM_POLICIES (POLICY_KEY, PENDING_DECISION_ID, CLASSIFICATION, POLICY_VALUE, IS_ENFORCED, DESCRIPTION_EN)
VALUES ('conditionalDocuments', 'PD-05', 'conditional_requirement', 'optional_when_not_applicable', 0, N'Conditional documents remain optional unless applicable.');

INSERT INTO EP_SYSTEM_POLICIES (POLICY_KEY, PENDING_DECISION_ID, CLASSIFICATION, POLICY_VALUE, IS_ENFORCED, DESCRIPTION_EN)
VALUES ('registrationSchedule', 'PD-08', 'pending_departmental_decision', '{"isOpen":false,"opensAtIso":null,"closesAtIso":null}', 0, N'Official registration dates/times are not yet announced.');

INSERT INTO EP_SYSTEM_POLICIES (POLICY_KEY, PENDING_DECISION_ID, CLASSIFICATION, POLICY_VALUE, IS_ENFORCED, DESCRIPTION_EN)
VALUES ('approvalHierarchy', 'PD-09', 'pending_departmental_decision', 'pending', 0, N'Single-tier vs multi-tier administrative approval hierarchy is pending.');

INSERT INTO EP_SYSTEM_POLICIES (POLICY_KEY, PENDING_DECISION_ID, CLASSIFICATION, POLICY_VALUE, IS_ENFORCED, DESCRIPTION_EN)
VALUES ('verificationCompletenessRequirement', 'PD-09', 'pending_departmental_decision', '{"allowAcceptWithPendingItemsInTest":false}', 0, N'Incomplete verification override rules remain pending.');

INSERT INTO EP_SYSTEM_POLICIES (POLICY_KEY, PENDING_DECISION_ID, CLASSIFICATION, POLICY_VALUE, IS_ENFORCED, DESCRIPTION_EN)
VALUES ('notificationRequirements', 'PD-10', 'pending_departmental_decision', 'disabled', 0, N'SMS and email notifications remain disabled.');

INSERT INTO EP_SYSTEM_POLICIES (POLICY_KEY, PENDING_DECISION_ID, CLASSIFICATION, POLICY_VALUE, IS_ENFORCED, DESCRIPTION_EN)
VALUES ('correctionAndWithdrawal', 'PD-07', 'pending_departmental_decision', 'disabled', 0, N'Post-submission edit/withdrawal/correction workflow remains disabled.');

COMMIT;
