export interface UserProfile {
  name?: string;
  email?: string;
  picture?: string | null;
  role?: string;
}

export interface ResumeProject {
  name?: string;
  title?: string;
  description?: string;
  summary?: string;
  technologies?: string[];
  techStack?: string[];
}

export interface ResumeAnalysis {
  experienceLevel?: string;
  projects?: ResumeProject[] | string[];
  technicalSkills?: string[];
  skills?: string[];
  summary?: string;
  candidateName?: string;
  primaryRole?: string;
  strengths?: string[];
  recommendedTopics?: string[];
  [key: string]: unknown;
}

export interface InterviewStartResponse {
  sessionId?: string;
  session_id?: string;
  question?: string;
  firstQuestion?: string;
  topic?: string;
  category?: string;
  difficulty?: string;
  [key: string]: unknown;
}

export interface InterviewEvaluation {
  score: number;
  correctness?: string;
  strengths?: string[];
  improvements?: string[];
  idealAnswer?: string;
  nextQuestion?: string;
  nextTopic?: string;
  topic?: string;
  feedback?: string;
  [key: string]: unknown;
}

export interface InterviewProgress {
  completedTopics?: number;
  completedCount?: number;
  totalTopics?: number;
  coveragePercentage?: number;
  currentTopic?: string;
  category?: string;
  difficulty?: string;
  topics?: Array<{
    name?: string;
    topic?: string;
    completed?: boolean;
    score?: number;
    status?: string;
  }>;
  [key: string]: unknown;
}

export type CodingDifficulty = "Easy" | "Medium" | "Hard";
export type CodingLanguage = "Java" | "Python";

export interface SampleTestCase {
  input?: unknown;
  inputs?: unknown;
  expectedOutput?: unknown;
  output?: unknown;
  expected?: unknown;
  explanation?: string;
}

export interface CodingChallenge {
  challengeId?: string;
  id?: string;
  title?: string;
  name?: string;
  problemStatement?: string;
  description?: string;
  problemDescription?: string;
  statement?: string;
  difficulty?: string;
  topic?: string;
  constraints?: string[];
  sampleTestCases?: SampleTestCase[];
  examples?: SampleTestCase[];
  sampleCases?: SampleTestCase[];
  starterCode?: string;
  templateCode?: string;
  codeTemplate?: string;
  methodName?: string;
  returnType?: string;
  parameterTypes?: string[];
  [key: string]: unknown;
}

export interface CodeTestResult {
  testCaseNumber?: number;
  testType?: string;
  status?: string;
  passed?: boolean;
  input?: unknown;
  expectedOutput?: unknown;
  actualOutput?: unknown;
  errorMessage?: string;
  executionTimeMs?: number;
}

export interface CodeExecutionResult {
  executionStatus?: string;
  passedTestCases?: number;
  failedTestCases?: number;
  totalTestCases?: number;
  testResults?: CodeTestResult[];
  errorMessage?: string;
  stdout?: string;
  runtimeMs?: number;
}

export interface CodingEvaluation {
  score?: number;
  overallFeedback?: string;
  feedback?: string;
  strengths?: string[];
  improvements?: string[];
  timeComplexity?: string;
  spaceComplexity?: string;
}

export interface AssessmentReport {
  overallScore?: number;
  executionVerification?: string;
  totalInterviewQuestions?: number;
  interviewAverageScore?: number;
  totalCodingSubmissions?: number;
  codingAverageScore?: number;
  strengths?: string[];
  areasToImprove?: string[];
  codingFeedback?: string[];
  topicScores?: Array<{ topic: string; score: number }>;
  [key: string]: unknown;
}

export interface InterviewTurn {
  id: string;
  question: string;
  topic?: string;
  answer: string;
  evaluation?: InterviewEvaluation;
  createdAt: string;
}

export interface SessionRecord {
  sessionId: string;
  fileName?: string;
  createdAt: string;
  updatedAt: string;
  status: "active" | "completed";
  analysis?: ResumeAnalysis | null;
  currentQuestion: string;
  currentTopic?: string;
  turns: InterviewTurn[];
  progress?: InterviewProgress | null;
  challenge?: CodingChallenge | null;
  execution?: CodeExecutionResult | null;
  codingReview?: CodingEvaluation | null;
  report?: AssessmentReport | null;
}


export interface SessionHistoryItem {
  sessionId: string;
  createdAt: string;
  updatedAt: string;
  totalInterviewQuestions: number;
  interviewAverageScore: number;
  currentTopic: string;
  completed: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  description?: string;
  type: "info" | "success" | "warning" | "error";
  createdAt: string;
  read: boolean;
  href?: string;
}

