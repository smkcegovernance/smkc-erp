"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  computeCourseApplicationBreakdown,
  computeProgrammeDashboardMetrics,
  computeProgrammeMasterSummaries,
} from "@/lib/admin/admin-portal-analytics";
import {
  applyAcceptApplicationDecision,
  applyRejectApplicationDecision,
  applyStartScrutinyDecision,
  updateCriterionVerification,
  updateDocumentVerification,
} from "@/lib/admin/scrutiny-logic";
import type {
  AdminDashboardMetrics,
  CourseApplicationStatRow,
  ProgrammeMasterSummary,
} from "@/types/admin";
import type { ApplicationTrackingRecord } from "@/types/application-status";
import type { CourseDetailViewModel } from "@/types/course";
import type { ProgrammeDefinition } from "@/types/programme";
import type {
  AdminApplicationsSavedFilters,
  AdminScrutinyRecord,
  VerificationStatusCode,
} from "@/types/scrutiny";

export const DEFAULT_ADMIN_APPLICATION_FILTERS: AdminApplicationsSavedFilters = {
  query: "",
  programmeCode: "all",
  courseSlug: "all",
  status: "ALL",
  appliedDateIso: "all",
  sortBy: "date",
  sortDirection: "desc",
  pageSize: 10,
  requestedPage: 1,
  scrollY: 0,
};

interface AdminMockStateContextValue {
  programmes: readonly ProgrammeDefinition[];
  courses: readonly CourseDetailViewModel[];
  scrutinyRecords: readonly AdminScrutinyRecord[];
  trackingRecords: readonly ApplicationTrackingRecord[];
  selectedProgrammeCode: string;
  setSelectedProgrammeCode: (code: string) => void;
  getMetricsForProgramme: (programmeCode: string) => AdminDashboardMetrics;
  getCourseStatsForProgramme: (
    programmeCode: string
  ) => readonly CourseApplicationStatRow[];
  programmeSummaries: readonly ProgrammeMasterSummary[];
  getRecordByReference: (reference: string) => AdminScrutinyRecord | undefined;
  updateCriterion: (
    reference: string,
    criterionId: string,
    status: VerificationStatusCode,
    remarks: string
  ) => void;
  updateDocument: (
    reference: string,
    documentId: string,
    status: VerificationStatusCode,
    remarks: string
  ) => void;
  startScrutiny: (reference: string) => void;
  acceptApplication: (reference: string) => void;
  rejectApplication: (reference: string, reason: string) => void;
  resetDemonstration: () => void;
  hasSessionModifications: boolean;
  savedListFilters: AdminApplicationsSavedFilters;
  saveListFilters: (next: AdminApplicationsSavedFilters) => void;
  resetSavedListFilters: () => void;
}

const AdminMockStateContext = createContext<AdminMockStateContextValue | null>(
  null
);

interface AdminMockStateProviderProps {
  initialScrutinyRecords: readonly AdminScrutinyRecord[];
  programmes: readonly ProgrammeDefinition[];
  courses: readonly CourseDetailViewModel[];
  defaultProgrammeCode: string;
  children: ReactNode;
}

export function AdminMockStateProvider({
  initialScrutinyRecords,
  programmes,
  courses,
  defaultProgrammeCode,
  children,
}: AdminMockStateProviderProps) {
  const [scrutinyRecords, setScrutinyRecords] = useState<
    readonly AdminScrutinyRecord[]
  >(() => initialScrutinyRecords);
  const [selectedProgrammeCode, setSelectedProgrammeCode] =
    useState<string>(defaultProgrammeCode);
  const [savedListFilters, setSavedListFilters] =
    useState<AdminApplicationsSavedFilters>(DEFAULT_ADMIN_APPLICATION_FILTERS);

  const trackingRecords = useMemo(
    () => scrutinyRecords.map((record) => record.tracking),
    [scrutinyRecords]
  );

  const hasSessionModifications = useMemo(
    () => scrutinyRecords.some((record) => record.isModifiedInSession),
    [scrutinyRecords]
  );

  const programmeSummaries = useMemo(
    () =>
      computeProgrammeMasterSummaries(programmes, courses, trackingRecords),
    [programmes, courses, trackingRecords]
  );

  const getMetricsForProgramme = useCallback(
    (programmeCode: string) =>
      computeProgrammeDashboardMetrics(
        programmes,
        courses,
        trackingRecords,
        programmeCode
      ),
    [programmes, courses, trackingRecords]
  );

  const getCourseStatsForProgramme = useCallback(
    (programmeCode: string) =>
      computeCourseApplicationBreakdown(
        courses,
        trackingRecords,
        programmeCode
      ),
    [courses, trackingRecords]
  );

  const getRecordByReference = useCallback(
    (reference: string) => {
      const normalized = reference.trim().toUpperCase();
      return scrutinyRecords.find(
        (item) => item.tracking.applicationNumber === normalized
      );
    },
    [scrutinyRecords]
  );

  const updateCriterion = useCallback(
    (
      reference: string,
      criterionId: string,
      status: VerificationStatusCode,
      remarks: string
    ) => {
      const normalized = reference.trim().toUpperCase();
      setScrutinyRecords((prev) =>
        prev.map((item) =>
          item.tracking.applicationNumber === normalized
            ? updateCriterionVerification(item, criterionId, status, remarks)
            : item
        )
      );
    },
    []
  );

  const updateDocument = useCallback(
    (
      reference: string,
      documentId: string,
      status: VerificationStatusCode,
      remarks: string
    ) => {
      const normalized = reference.trim().toUpperCase();
      setScrutinyRecords((prev) =>
        prev.map((item) =>
          item.tracking.applicationNumber === normalized
            ? updateDocumentVerification(item, documentId, status, remarks)
            : item
        )
      );
    },
    []
  );

  const startScrutiny = useCallback((reference: string) => {
    const normalized = reference.trim().toUpperCase();
    setScrutinyRecords((prev) =>
      prev.map((item) =>
        item.tracking.applicationNumber === normalized
          ? applyStartScrutinyDecision(item)
          : item
      )
    );
  }, []);

  const acceptApplication = useCallback((reference: string) => {
    const normalized = reference.trim().toUpperCase();
    setScrutinyRecords((prev) =>
      prev.map((item) =>
        item.tracking.applicationNumber === normalized
          ? applyAcceptApplicationDecision(item)
          : item
      )
    );
  }, []);

  const rejectApplication = useCallback((reference: string, reason: string) => {
    const normalized = reference.trim().toUpperCase();
    setScrutinyRecords((prev) =>
      prev.map((item) =>
        item.tracking.applicationNumber === normalized
          ? applyRejectApplicationDecision(item, reason)
          : item
      )
    );
  }, []);

  const resetDemonstration = useCallback(() => {
    setScrutinyRecords(initialScrutinyRecords);
  }, [initialScrutinyRecords]);

  const saveListFilters = useCallback(
    (next: AdminApplicationsSavedFilters) => {
      setSavedListFilters(next);
    },
    []
  );

  const resetSavedListFilters = useCallback(() => {
    setSavedListFilters(DEFAULT_ADMIN_APPLICATION_FILTERS);
  }, []);

  const value = useMemo<AdminMockStateContextValue>(
    () => ({
      programmes,
      courses,
      scrutinyRecords,
      trackingRecords,
      selectedProgrammeCode,
      setSelectedProgrammeCode,
      getMetricsForProgramme,
      getCourseStatsForProgramme,
      programmeSummaries,
      getRecordByReference,
      updateCriterion,
      updateDocument,
      startScrutiny,
      acceptApplication,
      rejectApplication,
      resetDemonstration,
      hasSessionModifications,
      savedListFilters,
      saveListFilters,
      resetSavedListFilters,
    }),
    [
      programmes,
      courses,
      scrutinyRecords,
      trackingRecords,
      selectedProgrammeCode,
      getMetricsForProgramme,
      getCourseStatsForProgramme,
      programmeSummaries,
      getRecordByReference,
      updateCriterion,
      updateDocument,
      startScrutiny,
      acceptApplication,
      rejectApplication,
      resetDemonstration,
      hasSessionModifications,
      savedListFilters,
      saveListFilters,
      resetSavedListFilters,
    ]
  );

  return (
    <AdminMockStateContext.Provider value={value}>
      {children}
    </AdminMockStateContext.Provider>
  );
}

export function useOptionalAdminMockState(): AdminMockStateContextValue | null {
  return useContext(AdminMockStateContext);
}
