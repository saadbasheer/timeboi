import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Task, TimelineClip, Pillar } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Calculate total scheduled minutes for a given pillar
 */
export function calculatePillarMinutes(
  pillar: Pillar,
  tasks: Task[],
  clips: TimelineClip[]
): number {
  const pillarTaskIds = new Set(
    tasks.filter((t) => t.pillar === pillar).map((t) => t.id)
  );

  return clips
    .filter((clip) => pillarTaskIds.has(clip.taskId))
    .reduce((total, clip) => total + (clip.end - clip.start), 0);
}

/**
 * Format minutes to hours and minutes display (e.g., "2h 30m" or "45m")
 */
export function formatMinutes(minutes: number): string {
  if (minutes === 0) return "0m";
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

/**
 * Check if a new clip overlaps with existing clips
 * Returns the first overlapping clip, or null if no overlap
 */
export function findOverlap(
  start: number,
  end: number,
  existingClips: TimelineClip[],
  excludeClipId?: string
): TimelineClip | null {
  return (
    existingClips.find((clip) => {
      if (excludeClipId && clip.id === excludeClipId) return false;
      // Check if ranges overlap: (start1 < end2) AND (start2 < end1)
      return start < clip.end && end > clip.start;
    }) || null
  );
}

/**
 * Calculate total scheduled minutes for all clips
 */
export function calculateTotalScheduledMinutes(clips: TimelineClip[]): number {
  return clips.reduce((total, clip) => total + (clip.end - clip.start), 0);
}

/**
 * Get formatted current date (e.g., "Saturday, October 11")
 */
export function getFormattedDate(): string {
  const now = new Date();
  return now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}
