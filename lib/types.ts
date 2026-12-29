// Pillar types
export type Pillar = "mind" | "body" | "spirit" | "business";

// Task interface
export interface Task {
  id: string;
  pillar: Pillar;
  title: string;
  defaultDuration: number; // in minutes
}

// Timeline clip interface
export interface TimelineClip {
  id: string;
  taskId: string;
  start: number; // minutes from midnight
  end: number; // minutes from midnight
}

// Pillar color constants (dark colors - currently not used)
export const PILLAR_COLORS: Record<Pillar, string> = {
  mind: "#7C3F58", // Burgundy
  body: "#2D7C5F", // Green
  spirit: "#5B5F9E", // Purple
  business: "#2C7C78", // Teal
};

// Pillar background colors (pastel colors used for cards and timeline items)
export const PILLAR_BG_COLORS: Record<Pillar, string> = {
  mind: "#D5C6E0", // Light purple/lavender
  body: "#F0B8A0", // Coral/peach
  spirit: "#B8D8C8", // Mint green
  business: "#F8D89F", // Soft yellow
};

// Pillar label constants
export const PILLAR_LABELS: Record<Pillar, string> = {
  mind: "Mind",
  body: "Body",
  spirit: "Spirit",
  business: "Business",
};

// Store state interface
export interface AppState {
  tasks: Task[];
  clips: TimelineClip[];
  addTask: (task: Omit<Task, "id">) => void;
  updateTask: (id: string, updates: Partial<Omit<Task, "id">>) => void;
  deleteTask: (id: string) => void;
  addClip: (clip: Omit<TimelineClip, "id">) => void;
  updateClip: (id: string, updates: Partial<Omit<TimelineClip, "id">>) => void;
  deleteClip: (id: string) => void;
}
