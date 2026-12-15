import axios, { AxiosError, AxiosProgressEvent } from "axios";
import type {
  AssessmentReport,
  CodeExecutionResult,
  CodingChallenge,
  CodingDifficulty,
  CodingEvaluation,
  InterviewEvaluation,
  InterviewProgress,
  InterviewStartResponse,
  ResumeAnalysis,
  SessionHistoryItem,
  UserProfile,
} from "@/types/api";

export const API_ORIGIN =
  import.meta.env.VITE_API_ORIGIN || "http://localhost:8080";

let cachedCsrf: { token: string; headerName: string } | null = null;

const attachCsrfInterceptor = (instance: ReturnType<typeof axios.create>) => {
  instance.interceptors.request.use((config) => {
    const method = (config.method || "get").toUpperCase();
    if (
      cachedCsrf &&
      ["POST", "PUT", "PATCH", "DELETE"].includes(method) &&
      !config.headers?.[cachedCsrf.headerName]
    ) {
      config.headers.set(cachedCsrf.headerName, cachedCsrf.token);
    }
    return config;
  });
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || `${API_ORIGIN}/api/resume`,
  timeout: 300000,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
});

const rootApi = axios.create({
  baseURL: `${API_ORIGIN}/api`,
  timeout: 120000,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
});

const authApi = axios.create({
  baseURL: `${API_ORIGIN}/api/auth`,
  timeout: 15000,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
});

attachCsrfInterceptor(api);
attachCsrfInterceptor(rootApi);
attachCsrfInterceptor(authApi);

export type ApiContext =
  | "analyze"
  | "start"
  | "answer"
  | "progress"
  | "challenge"
  | "execute"
  | "review"
  | "report"
  | "chat"
  | "auth"
  | "general";

const SERVER_ERROR_FALLBACKS: Record<ApiContext, string> = {
  analyze:
    "We couldn't analyze your resume right now. Please verify the file and try again.",
  start:
    "Unable to initialize the interview session. Please try again in a moment.",
  answer:
    "SkillPilot couldn't evaluate your answer. Your draft is safely preserved — please retry.",
  progress: "Could not refresh interview progress.",
  challenge: "Could not generate a coding challenge right now. Please try again.",
  execute:
    "Code execution service encountered an error. Your code is still saved.",
  review: "AI code review could not complete right now. Please retry.",
  report: "Could not generate the assessment report yet. Please try again.",
  chat: "AI Interview Coach could not respond right now. Please retry.",
  auth: "Authentication service is unreachable.",
  general: "Server encountered an unexpected error. Please try again.",
};

export function apiError(err: unknown, context: ApiContext = "general"): string {
  const axiosErr = err as AxiosError<{ message?: string } | string>;
  const status = axiosErr?.response?.status;

  if (status === 401) {
    return "Your session has expired. Please sign in with Google to continue.";
  }

  const data = axiosErr?.response?.data;
  if (typeof data === "object" && data?.message) return data.message;
  if (typeof data === "string" && data.trim() && status && status < 500) {
    return data;
  }

  if (status && status >= 500) {
    return SERVER_ERROR_FALLBACKS[context];
  }

  if (typeof data === "string" && data.trim()) return data;
  if (axiosErr?.message) return axiosErr.message;
  return "Something went wrong. Please try again.";
}

const multipart = (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  return formData;
};

export const uploadResumeText = (file: File) =>
  api.post<string>("/upload", multipart(file));

export const analyzeResume = (
  file: File,
  onUploadProgress?: (event: AxiosProgressEvent) => void,
) =>
  api.post<ResumeAnalysis>("/analyze", multipart(file), {
    onUploadProgress,
  });

export const startInterview = (
  file: File,
  onUploadProgress?: (event: AxiosProgressEvent) => void,
) =>
  api.post<InterviewStartResponse>("/interview/start", multipart(file), {
    onUploadProgress,
  });

export const submitInterviewAnswer = (sessionId: string, answer: string) =>
  api.post<InterviewEvaluation>("/interview/answer", { sessionId, answer });

export const fetchInterviewProgress = (sessionId: string) =>
  api.get<InterviewProgress>(
    `/interview/progress/${encodeURIComponent(sessionId)}`,
  );

export const fetchInterviewReport = (sessionId: string) =>
  api.get<AssessmentReport>(
    `/interview/report/${encodeURIComponent(sessionId)}`,
  );

export const generateCodingChallenge = (
  sessionId: string,
  difficulty: CodingDifficulty,
) =>
  api.post<CodingChallenge>("/coding/challenge", null, {
    params: { sessionId, difficulty },
  });

export interface CodingPayload {
  sessionId: string;
  challengeId: string;
  code: string;
  language: string;
}

export const executeCode = (body: CodingPayload) =>
  api.post<CodeExecutionResult>("/coding/execute", body);

export const submitCodeReview = (body: CodingPayload) =>
  api.post<CodingEvaluation>("/coding/submit", body);

export const fetchAssessmentReport = (sessionId: string) =>
  api.get<AssessmentReport>(
    `/assessment/report/${encodeURIComponent(sessionId)}`,
  );

export const sendCoachChat = (message: string, conversationId: string) =>
  rootApi.get<string>("/chat", {
    params: { message, conversationId },
  });

export const getCurrentUser = () => authApi.get<UserProfile>("/me");

export const getCsrfToken = async () => {
  const res = await authApi.get<{ token?: string; headerName?: string }>(
    "/csrf",
  );
  if (res.data?.token && res.data?.headerName) {
    cachedCsrf = {
      token: res.data.token,
      headerName: res.data.headerName,
    };
  }
  return res;
};

export const logoutUser = () => authApi.post("/logout");

export const googleLogin = () => {
  window.location.href = `${API_ORIGIN}/oauth2/authorization/google`;
};

export const fetchSessionHistory = () =>
  api.get<SessionHistoryItem[]>("/history");
