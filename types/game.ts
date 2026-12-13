export type AuthSessionMode = "api" | "demo";

export type IslandSlug =
  | "sumatra"
  | "jawa"
  | "kalimantan"
  | "sulawesimlk"
  | "bali-nusa-tenggara"
  | "papua";

export interface UserProfile {
  id: string;
  nama: string;
  email: string;
  avatar: string;
  xp: number;
  level: number;
  xpMax: number;
  characterId?: "mas_jaka" | "lilis";
  mode: AuthSessionMode;
}

export interface PlayerStats {
  totalXP: number;
  pulauDijelajahi: number;
  questSelesai: number;
  menitBermain: number;
  questPerfect: number;
  pulauKomplit: number;
}

export interface QuizOption {
  id: string;
  optionText: string;
}

export interface DailyQuizResult {
  selectedOptionId: string;
  correctOptionId: string;
  isCorrect: boolean;
  xpGained: number;
  explanation?: string;
}

export interface DailyQuiz {
  id: string;
  pertanyaan: string;
  type: string;
  options: QuizOption[];
  xpReward: number;
  sudahDikerjakan: boolean;
  jawabanBenarOptionId: string | null;
  result: DailyQuizResult | null;
}

export type WeeklyTaskType =
  | "complete_levels"
  | "perfect_score"
  | "login_streak"
  | "collect_xp";

export interface WeeklyTask {
  id: string;
  type: WeeklyTaskType;
  judul: string;
  deskripsi: string;
  xpReward: number;
  progress: number;
  target: number;
  sudahClaim: boolean;
  isCompleted: boolean;
  progressPercent: number;
}

export interface BerandaData {
  user: UserProfile;
  quizHarian: DailyQuiz;
  tasks: WeeklyTask[];
}

export interface MapMarker {
  id: string;
  name: string;
  slug: string;
  islandSlug: IslandSlug;
  posTop: string;
  posLeft: string;
  xpReward: number;
  totalSoal: number;
  wilayah: string;
  xpRequired: number;
  thumbnail: string;
  deskripsi: string;
  era?: string;
  completed?: boolean;
  bestScore?: number;
}

export interface IslandConfig {
  slug: IslandSlug;
  name: string;
  regionLabel: string;
  image: string;
  top: string;
  left: string;
  widthPercent: string;
  minWidthPx: number;
  zIndex: number;
  focusX: number;
  focusY: number;
}

export interface QuestQuestion {
  id: string;
  question: string;
  options: QuizOption[];
  correctOptionId?: string;
  explanation?: string;
}

export interface QuestSession {
  sessionId: string;
  markerId: string;
  markerName: string;
  wilayah: string;
  xpReward: number;
  questions: QuestQuestion[];
}

export interface QuestAnswerInput {
  quiz_id: string;
  selected_option_id: string;
}

export interface QuestSubmissionResult {
  score: number;
  correctCount: number;
  totalCount: number;
  xpGained: number;
  isPerfect: boolean;
  timeSpentSec: number;
  newTotalXp?: number;
  newLevel?: number;
  leveledUp?: boolean;
}

export interface LeaderboardPlayer {
  id: string;
  name: string;
  avatar: string | null;
  xp: number;
  score?: number;
  level: number;
  rank: number;
  isCurrentUser: boolean;
}

export interface QuestAttemptSummary {
  id: string;
  questTitle: string;
  questSlug: string;
  wilayah: string;
  score: number;
  xpEarned: number;
  correctAnswers: number;
  totalQuestions: number;
  completedAt: string | null;
}

export interface BadgeTier {
  nama: string;
  syarat: string;
  threshold: number;
  image: string;
}

export interface BadgeCategory {
  id: "xp" | "penjelajah" | "cendekiawan" | "veteran" | "problem_solver";
  nama: string;
  deskripsi: string;
  statKey: keyof PlayerStats;
  unit: string;
  tiers: [BadgeTier, BadgeTier, BadgeTier];
}

export interface CharacterOption {
  id: "mas_jaka" | "lilis";
  label: string;
  title: string;
  origin: string;
  description: string;
  avatar: string;
}
