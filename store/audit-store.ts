"use client";

/**
 * Global state store for the SpendAudit platform.
 *
 * Form data is persisted to localStorage so users can close the tab
 * and return without losing their work. Audit results are kept in memory
 * only — they're re-fetched from the database when sharing links are opened.
 */

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  AuditRequest,
  AuditReport,
  SubscriptionEntry,
  WorkflowCategory,
} from "@/types/audit";

interface SpendAuditStore {
  // ── Form state ──────────────────────────────────────────────────────────────
  draftRequest: AuditRequest;
  wizardStep: number;
  submitting: boolean;

  // ── Results state ────────────────────────────────────────────────────────────
  latestReport: AuditReport | null;
  reportNarrative: string | null;
  narrativeLoading: boolean;
  narrativeIsAiGenerated: boolean;

  // ── Lead capture state ───────────────────────────────────────────────────────
  contactSubmitted: boolean;
  submittedEmail: string | null;

  // ── Form actions ─────────────────────────────────────────────────────────────
  addSubscription: (sub: SubscriptionEntry) => void;
  updateSubscription: (index: number, sub: SubscriptionEntry) => void;
  removeSubscription: (index: number) => void;
  setHeadcount: (count: number) => void;
  setPrimaryWorkflow: (workflow: WorkflowCategory) => void;
  setWizardStep: (step: number) => void;
  setSubmitting: (value: boolean) => void;

  // ── Results actions ──────────────────────────────────────────────────────────
  storeReport: (report: AuditReport) => void;
  storeNarrative: (text: string, isAi: boolean) => void;
  setNarrativeLoading: (value: boolean) => void;

  // ── Lead capture actions ─────────────────────────────────────────────────────
  markContactSubmitted: (email: string) => void;

  // ── Reset actions ────────────────────────────────────────────────────────────
  clearForm: () => void;
  clearAll: () => void;
}

const BLANK_REQUEST: AuditRequest = {
  subscriptions: [],
  headcount: 1,
  primaryWorkflow: "coding",
};

export const useSpendAuditStore = create<SpendAuditStore>()(
  persist(
    (set) => ({
      // Initial state
      draftRequest: BLANK_REQUEST,
      wizardStep: 0,
      submitting: false,
      latestReport: null,
      reportNarrative: null,
      narrativeLoading: false,
      narrativeIsAiGenerated: false,
      contactSubmitted: false,
      submittedEmail: null,

      // Form actions
      addSubscription: (sub) =>
        set((state) => ({
          draftRequest: {
            ...state.draftRequest,
            subscriptions: [...state.draftRequest.subscriptions, sub],
          },
        })),

      updateSubscription: (index, sub) =>
        set((state) => ({
          draftRequest: {
            ...state.draftRequest,
            subscriptions: state.draftRequest.subscriptions.map((s, i) =>
              i === index ? sub : s
            ),
          },
        })),

      removeSubscription: (index) =>
        set((state) => ({
          draftRequest: {
            ...state.draftRequest,
            subscriptions: state.draftRequest.subscriptions.filter(
              (_, i) => i !== index
            ),
          },
        })),

      setHeadcount: (count) =>
        set((state) => ({
          draftRequest: { ...state.draftRequest, headcount: count },
        })),

      setPrimaryWorkflow: (workflow) =>
        set((state) => ({
          draftRequest: { ...state.draftRequest, primaryWorkflow: workflow },
        })),

      setWizardStep: (step) => set({ wizardStep: step }),
      setSubmitting: (value) => set({ submitting: value }),

      // Results actions
      storeReport: (report) => set({ latestReport: report }),

      storeNarrative: (text, isAi) =>
        set({ reportNarrative: text, narrativeIsAiGenerated: isAi }),

      setNarrativeLoading: (value) => set({ narrativeLoading: value }),

      // Lead capture
      markContactSubmitted: (email) =>
        set({ contactSubmitted: true, submittedEmail: email }),

      // Reset
      clearForm: () =>
        set({ draftRequest: BLANK_REQUEST, wizardStep: 0, submitting: false }),

      clearAll: () =>
        set({
          draftRequest: BLANK_REQUEST,
          wizardStep: 0,
          submitting: false,
          latestReport: null,
          reportNarrative: null,
          narrativeLoading: false,
          narrativeIsAiGenerated: false,
          contactSubmitted: false,
          submittedEmail: null,
        }),
    }),
    {
      name: "credex-spendaudit-v1",
      storage: createJSONStorage(() => {
        if (typeof window !== "undefined") return localStorage;
        return {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {},
        };
      }),
      // Only persist the form draft and wizard position
      partialize: (state) => ({
        draftRequest: state.draftRequest,
        wizardStep: state.wizardStep,
      }),
    }
  )
);
