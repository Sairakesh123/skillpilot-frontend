import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AssessmentReport,
  CodeExecutionResult,
  CodingChallenge,
  CodingDifficulty,
  CodingEvaluation,
  CodingLanguage,
  InterviewEvaluation,
  InterviewProgress,
  InterviewTurn,
  ResumeAnalysis,
  SessionRecord,
} from "@/types/api";

interface SessionState {
  activeSessionId: string;
  sessions: Record<string, SessionRecord>;
  lastResumeAnalysis: ResumeAnalysis | null;
  lastResumeFileName: string;
  answerDrafts: Record<string, string>;
  codeDrafts: Record<string, string>;
  selectedDifficulty: CodingDifficulty;
  selectedLanguage: CodingLanguage;

  setLastResume: (fileName: string, analysis: ResumeAnalysis) => void;
  startNewSession: (payload: {
    sessionId: string;
    firstQuestion: string;
    topic?: string;
    fileName?: string;
    analysis?: ResumeAnalysis | null;
  }) => void;
  setActiveSession: (sessionId: string) => void;
  recordTurn: (
    sessionId: string,
    question: string,
    answer: string,
    evaluation: InterviewEvaluation,
  ) => void;
  updateProgress: (sessionId: string, progress: InterviewProgress) => void;
  setChallenge: (sessionId: string, challenge: CodingChallenge) => void;
  setExecution: (sessionId: string, execution: CodeExecutionResult) => void;
  setCodingReview: (sessionId: string, review: CodingEvaluation) => void;
  setReport: (sessionId: string, report: AssessmentReport) => void;
  setAnswerDraft: (sessionId: string, draft: string) => void;
  setCodeDraft: (key: string, code: string) => void;
  setDifficulty: (difficulty: CodingDifficulty) => void;
  setLanguage: (language: CodingLanguage) => void;
  deleteSession: (sessionId: string) => void;
  resetAll: () => void;
}

const initialState = {
  activeSessionId: "",
  sessions: {} as Record<string, SessionRecord>,
  lastResumeAnalysis: null as ResumeAnalysis | null,
  lastResumeFileName: "",
  answerDrafts: {} as Record<string, string>,
  codeDrafts: {} as Record<string, string>,
  selectedDifficulty: "Easy" as CodingDifficulty,
  selectedLanguage: "Java" as CodingLanguage,
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setLastResume: (fileName, analysis) =>
        set({ lastResumeFileName: fileName, lastResumeAnalysis: analysis }),

      startNewSession: ({
        sessionId,
        firstQuestion,
        topic,
        fileName,
        analysis,
      }) => {
        const now = new Date().toISOString();
        const newRecord: SessionRecord = {
          sessionId,
          fileName: fileName || get().lastResumeFileName || "Resume.pdf",
          createdAt: now,
          updatedAt: now,
          status: "active",
          analysis: analysis ?? get().lastResumeAnalysis,
          currentQuestion: firstQuestion,
          currentTopic: topic,
          turns: [],
          progress: null,
          challenge: null,
          execution: null,
          codingReview: null,
          report: null,
        };
        localStorage.setItem("skillpilot_session", sessionId);
        set((s) => ({
          activeSessionId: sessionId,
          sessions: { ...s.sessions, [sessionId]: newRecord },
        }));
      },

      setActiveSession: (sessionId) => {
        if (sessionId) {
          localStorage.setItem("skillpilot_session", sessionId);
        } else {
          localStorage.removeItem("skillpilot_session");
        }
        set({ activeSessionId: sessionId });
      },

      recordTurn: (sessionId, question, answer, evaluation) => {
        const now = new Date().toISOString();
        set((s) => {
          const existing = s.sessions[sessionId];
          const turn: InterviewTurn = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            question,
            topic: evaluation.topic || existing?.currentTopic,
            answer,
            evaluation,
            createdAt: now,
          };
          const nextQ = evaluation.nextQuestion || "";
          const updated: SessionRecord = {
            ...(existing || {
              sessionId,
              createdAt: now,
              turns: [],
            }),
            updatedAt: now,
            status: nextQ ? "active" : "completed",
            currentQuestion: nextQ,
            currentTopic: evaluation.nextTopic || existing?.currentTopic,
            turns: [...(existing?.turns || []), turn],
          };
          const nextDrafts = { ...s.answerDrafts };
          delete nextDrafts[sessionId];
          return {
            sessions: { ...s.sessions, [sessionId]: updated },
            answerDrafts: nextDrafts,
          };
        });
      },

      updateProgress: (sessionId, progress) =>
        set((s) => {
          const existing = s.sessions[sessionId];
          if (!existing) {
            const now = new Date().toISOString();
            return {
              sessions: {
                ...s.sessions,
                [sessionId]: {
                  sessionId,
                  createdAt: now,
                  updatedAt: now,
                  status: "active",
                  currentQuestion: "",
                  turns: [],
                  progress,
                },
              },
            };
          }
          return {
            sessions: {
              ...s.sessions,
              [sessionId]: {
                ...existing,
                progress,
                currentTopic: progress.currentTopic || existing.currentTopic,
                updatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      setChallenge: (sessionId, challenge) =>
        set((s) => {
          const existing = s.sessions[sessionId];
          if (!existing) return s;
          return {
            sessions: {
              ...s.sessions,
              [sessionId]: {
                ...existing,
                challenge,
                execution: null,
                codingReview: null,
                updatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      setExecution: (sessionId, execution) =>
        set((s) => {
          const existing = s.sessions[sessionId];
          if (!existing) return s;
          return {
            sessions: {
              ...s.sessions,
              [sessionId]: {
                ...existing,
                execution,
                updatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      setCodingReview: (sessionId, codingReview) =>
        set((s) => {
          const existing = s.sessions[sessionId];
          if (!existing) return s;
          return {
            sessions: {
              ...s.sessions,
              [sessionId]: {
                ...existing,
                codingReview,
                updatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      setReport: (sessionId, report) =>
        set((s) => {
          const existing = s.sessions[sessionId];
          if (!existing) return s;
          return {
            sessions: {
              ...s.sessions,
              [sessionId]: {
                ...existing,
                report,
                updatedAt: new Date().toISOString(),
              },
            },
          };
        }),

      setAnswerDraft: (sessionId, draft) =>
        set((s) => ({
          answerDrafts: { ...s.answerDrafts, [sessionId]: draft },
        })),

      setCodeDraft: (key, code) =>
        set((s) => ({
          codeDrafts: { ...s.codeDrafts, [key]: code },
        })),

      setDifficulty: (selectedDifficulty) => set({ selectedDifficulty }),
      setLanguage: (selectedLanguage) => set({ selectedLanguage }),

      deleteSession: (sessionId) =>
        set((s) => {
          const next = { ...s.sessions };
          delete next[sessionId];
          const nextActive =
            s.activeSessionId === sessionId
              ? Object.keys(next)[0] || ""
              : s.activeSessionId;
          if (!nextActive) localStorage.removeItem("skillpilot_session");
          else localStorage.setItem("skillpilot_session", nextActive);
          return { sessions: next, activeSessionId: nextActive };
        }),

      resetAll: () => {
        localStorage.removeItem("skillpilot_session");
        set(initialState);
      },
    }),
    {
      name: "skillpilot-sessions-v1",
    },
  ),
);

