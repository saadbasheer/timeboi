"use client";

import { useEffect, useState, useRef } from "react";
import { useDroppable, useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { useStore } from "@/lib/store";
import { findOverlap, formatMinutes } from "@/lib/utils";
import { PILLAR_BG_COLORS, type TimelineClip, type Task } from "@/lib/types";

const PIXELS_PER_MINUTE = 2;
const SNAP_MINUTES = 30;

function snapToGrid(minutes: number): number {
  return Math.round(minutes / SNAP_MINUTES) * SNAP_MINUTES;
}

function minutesToPixels(minutes: number): number {
  return minutes * PIXELS_PER_MINUTE;
}

function pixelsToMinutes(pixels: number): number {
  return Math.floor(pixels / PIXELS_PER_MINUTE);
}

function TimelineClipComponent({ clip }: { clip: TimelineClip }) {
  const tasks = useStore((state) => state.tasks);
  const clips = useStore((state) => state.clips);
  const updateClip = useStore((state) => state.updateClip);
  const deleteClip = useStore((state) => state.deleteClip);

  const task: Task | undefined = tasks.find((t: Task) => t.id === clip.taskId);
  const [isDraggingResize, setIsDraggingResize] = useState(false);
  const [resizeStart, setResizeStart] = useState(0);
  const [tempEnd, setTempEnd] = useState(clip.end);

  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: `clip-${clip.id}`,
      data: { type: "clip", clip },
    });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  };

  const handleResizeStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDraggingResize(true);
    setResizeStart(e.clientX);
    setTempEnd(clip.end);
  };

  useEffect(() => {
    if (!isDraggingResize) return;

    const handleMouseMove = (e: MouseEvent) => {
      const delta = e.clientX - resizeStart;
      const deltaMinutes = pixelsToMinutes(delta);
      const newEnd = snapToGrid(
        Math.max(clip.start + 30, Math.min(1440, clip.end + deltaMinutes))
      );
      setTempEnd(newEnd);
    };

    const handleMouseUp = () => {
      // Check for overlap before updating
      const overlap = findOverlap(clip.start, tempEnd, clips, clip.id);
      if (!overlap) {
        updateClip(clip.id, { end: tempEnd });
      } else {
        console.warn("Cannot resize: would overlap with another task");
      }
      setIsDraggingResize(false);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDraggingResize, resizeStart, clip, tempEnd, updateClip, clips]);

  if (!task) return null;

  const left = minutesToPixels(clip.start) + 16; // Account for padding
  const displayEnd = isDraggingResize ? tempEnd : clip.end;
  const displayWidth = minutesToPixels(displayEnd - clip.start);

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className="absolute top-2 bottom-2 rounded-md cursor-move group transition-all border-2 border-black/10 shadow-sm hover:shadow-md"
      style={{
        ...style,
        left: `${left}px`,
        width: `${displayWidth}px`,
        backgroundColor: PILLAR_BG_COLORS[task.pillar],
      }}
    >
      <div className="px-3 py-2 h-full flex flex-col justify-center overflow-hidden">
        <div className="text-sm font-semibold text-gray-900 truncate">
          {task.title}
        </div>
        <div className="text-xs text-gray-600 mt-0.5">
          {formatMinutes(clip.end - clip.start)}
        </div>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          deleteClip(clip.id);
        }}
        className="absolute top-1 right-1 w-5 h-5 bg-gray-800/60 hover:bg-red-500 rounded text-white text-xs opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center"
      >
        ×
      </button>

      <div
        onMouseDown={handleResizeStart}
        className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize bg-gray-800/20 hover:bg-gray-800/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-r"
      />
    </div>
  );
}

export function Timeline() {
  const [isHydrated, setIsHydrated] = useState(false);
  const clips = useStore((state) => state.clips);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const timelineRef = useRef<HTMLDivElement>(null);

  const { setNodeRef, isOver } = useDroppable({
    id: "timeline",
  });

  useEffect(() => {
    setIsHydrated(true);

    const updateCurrentTime = () => {
      const now = new Date();
      const minutes = now.getHours() * 60 + now.getMinutes();
      setCurrentTime(minutes);
    };

    updateCurrentTime();
    const interval = setInterval(updateCurrentTime, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col overflow-hidden border border-black/10 rounded-[4px] bg-white/50">
      {/* Scrollable container for both hour markers and timeline */}
      <div
        ref={(node) => {
          setNodeRef(node);
          if (node && timelineRef) {
            (
              timelineRef as React.MutableRefObject<HTMLDivElement | null>
            ).current = node;
          }
        }}
        className="relative overflow-x-auto overflow-y-hidden"
      >
        <div style={{ width: `${minutesToPixels(1440) + 32}px` }}>
          {/* Hour markers */}
          <div className="h-12 bg-white/80 flex items-center px-4 border-b border-black/5 sticky top-0 z-10">
            {Array.from({ length: 24 }, (_, i) => (
              <div
                key={i}
                className="flex-shrink-0 text-sm text-gray-700 font-medium"
                style={{ width: `${minutesToPixels(60)}px` }}
              >
                {i}:00
              </div>
            ))}
          </div>

          {/* Timeline track */}
          <div
            className="relative h-40 px-4 py-2 transition-colors"
            style={{
              backgroundColor: isOver ? "#f0f9ff" : "transparent",
            }}
          >
            {/* Grid lines */}
            {Array.from({ length: 24 }, (_, i) => (
              <div
                key={i}
                className="absolute top-0 bottom-0 border-l border-gray-300/50"
                style={{ left: `${minutesToPixels(i * 60) + 16}px` }}
              />
            ))}

            {/* 30-minute marks */}
            {Array.from({ length: 48 }, (_, i) => {
              if (i % 2 === 1) {
                return (
                  <div
                    key={`half-${i}`}
                    className="absolute top-0 bottom-0 border-l border-gray-200/50"
                    style={{ left: `${minutesToPixels(i * 30) + 16}px` }}
                  />
                );
              }
              return null;
            })}

            {/* Current time marker */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-20"
              style={{ left: `${minutesToPixels(currentTime) + 16}px` }}
            />

            {/* Clips */}
            {isHydrated &&
              clips.map((clip: TimelineClip) => (
                <TimelineClipComponent key={clip.id} clip={clip} />
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
