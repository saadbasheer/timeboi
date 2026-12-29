"use client";

import {
  DndContext,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
} from "@dnd-kit/core";
import { PillarBoard } from "./components/PillarBoard";
import { Timeline } from "./components/Timeline";
import { Hail } from "./components/Hail";
import { useStore } from "@/lib/store";
import {
  findOverlap,
  getFormattedDate,
  calculateTotalScheduledMinutes,
  formatMinutes,
} from "@/lib/utils";
import { PILLAR_BG_COLORS, type Task } from "@/lib/types";
import { useState } from "react";

function DayHeader() {
  const clips = useStore((state) => state.clips);
  const totalMinutes = calculateTotalScheduledMinutes(clips);
  const totalHours = (totalMinutes / 60).toFixed(1);

  return (
    <div className="px-8 py-4 border-b border-black/5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">
          {getFormattedDate()}
        </h2>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-600">
            Scheduled:{" "}
            <span className="font-semibold text-gray-900">
              {formatMinutes(totalMinutes)}
            </span>
          </span>
          <span className="text-gray-600">({totalHours}h / 24h)</span>
        </div>
      </div>
    </div>
  );
}

function DndWrapper({ children }: { children: React.ReactNode }) {
  const addClip = useStore((state) => state.addClip);
  const updateClip = useStore((state) => state.updateClip);
  const clips = useStore((state) => state.clips);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const data = active.data.current as Task | undefined;
    if (data?.pillar) {
      setActiveTask(data);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    if (over.id === "timeline" && active.data.current?.pillar) {
      const task = active.data.current as Task;
      const rect = document
        .getElementById("timeline-container")
        ?.getBoundingClientRect();
      if (!rect) return;

      const offsetX = event.activatorEvent
        ? (event.activatorEvent as PointerEvent).clientX - rect.left
        : 0;
      const minutes = Math.floor(offsetX / 2);
      const snappedStart = Math.round(minutes / 30) * 30;
      const start = Math.max(
        0,
        Math.min(1440 - task.defaultDuration, snappedStart)
      );
      const end = Math.min(1440, start + task.defaultDuration);

      // Check for overlap
      const overlap = findOverlap(start, end, clips);
      if (overlap) {
        // Prevent drop - could add visual feedback here in the future
        console.warn("Cannot place task: time slot is occupied");
        return;
      }

      addClip({
        taskId: task.id,
        start,
        end,
      });
    }

    if (active.data.current?.type === "clip" && over.id === "timeline") {
      const clip = active.data.current.clip;
      const rect = document
        .getElementById("timeline-container")
        ?.getBoundingClientRect();
      if (!rect) return;

      const offsetX = event.activatorEvent
        ? (event.activatorEvent as PointerEvent).clientX - rect.left
        : 0;
      const minutes = Math.floor(offsetX / 2);
      const duration = clip.end - clip.start;
      const snappedStart = Math.round(minutes / 30) * 30;
      const start = Math.max(0, Math.min(1440 - duration, snappedStart));
      const end = start + duration;

      // Check for overlap (excluding the clip being moved)
      const overlap = findOverlap(start, end, clips, clip.id);
      if (overlap) {
        console.warn("Cannot move task: time slot is occupied");
        return;
      }

      updateClip(clip.id, {
        start,
        end,
      });
    }
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      {children}

      <DragOverlay>
        {activeTask ? (
          <div
            className="p-3 rounded-xl cursor-move border border-black/10"
            style={{
              backgroundColor: PILLAR_BG_COLORS[activeTask.pillar],
            }}
          >
            <div className="font-medium text-sm text-gray-900">
              {activeTask.title}
            </div>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

export default function Home() {
  const [view, setView] = useState<"dash" | "hail">("dash");

  return (
    <div className="min-h-screen bg-background flex justify-center">
      <div className="w-full  max-w-[900px]">
        <div className="w-full h-screen flex flex-col">
          {/* Header with dot-separated view switcher; fixed height to 88px */}
          <div
            className="flex justify-center items-center"
            style={{ height: "88px" }}
          >
            <div className="flex items-center gap-1 px-2 py-1.5">
              <button
                type="button"
                onClick={() => setView("dash")}
                className={
                  (view === "dash"
                    ? "text-sm font-semibold text-gray-900"
                    : "text-sm font-medium text-gray-400") +
                  " hover:underline cursor-pointer transition"
                }
                aria-pressed={view === "dash"}
              >
                dash
              </button>
              <span className="text-muted-foreground">·</span>
              <button
                type="button"
                onClick={() => setView("hail")}
                className={
                  (view === "hail"
                    ? "text-sm font-semibold text-gray-900"
                    : "text-sm font-medium text-gray-400") +
                  " hover:underline cursor-pointer transition"
                }
                aria-pressed={view === "hail"}
              >
                hail
              </button>
            </div>
          </div>

          {view === "dash" ? (
            <div className="flex-1 m-0 overflow-hidden flex flex-col">
              <DayHeader />
              <div className="flex-1 overflow-hidden">
                <DndWrapper>
                  <div className="flex gap-6 h-full px-8 pb-8 pt-6">
                    {/* Left: Vertical pillar stack */}
                    <div className="flex flex-col gap-4 w-80 flex-shrink-0 overflow-y-auto">
                      <PillarBoard pillar="mind" />
                      <PillarBoard pillar="body" />
                      <PillarBoard pillar="spirit" />
                      <PillarBoard pillar="business" />
                    </div>

                    {/* Right: Timeline */}
                    <div
                      className="flex-1 overflow-hidden"
                      id="timeline-container"
                    >
                      <Timeline />
                    </div>
                  </div>
                </DndWrapper>
              </div>
            </div>
          ) : (
            <div className="flex-1 m-0 p-0">
              <Hail />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
