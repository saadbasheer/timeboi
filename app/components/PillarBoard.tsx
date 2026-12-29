"use client";

import { useState, useEffect, useRef, KeyboardEvent } from "react";
import { useDraggable } from "@dnd-kit/core";
import { useStore } from "@/lib/store";
import { calculatePillarMinutes, formatMinutes } from "@/lib/utils";
import {
  PILLAR_BG_COLORS,
  PILLAR_LABELS,
  type Pillar,
  type Task,
} from "@/lib/types";

interface PillarBoardProps {
  pillar: Pillar;
}

function TaskLine({ task }: { task: Task }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    data: task,
  });

  const deleteTask = useStore((state) => state.deleteTask);

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className="group relative items-center flex justify-between h-8 rounded-[3px] p-2.5 transition-all cursor-move hover:border border-black/5 bg-white/30"
      style={{
        opacity: isDragging ? 0.5 : 1,
      }}
    >
      <span className="flex-1 text-gray-900 text-[15px] leading-relaxed pr-2">
        {task.title}
      </span>
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-600 font-medium">
          {formatMinutes(task.defaultDuration)}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            deleteTask(task.id);
          }}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-600 hover:text-red-600"
        >
          ×
        </button>
      </div>
    </div>
  );
}

export function PillarBoard({ pillar }: PillarBoardProps) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const allTasks = useStore((state) => state.tasks);
  const clips = useStore((state) => state.clips);
  const addTask = useStore((state) => state.addTask);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const tasks = isHydrated
    ? allTasks.filter((t: Task) => t.pillar === pillar)
    : [];

  const scheduledMinutes = isHydrated
    ? calculatePillarMinutes(pillar, allTasks, clips)
    : 0;

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const text = inputValue.trim();

      if (text) {
        addTask({
          pillar,
          title: text,
          defaultDuration: 30, // Default duration
        });
        setInputValue("");
      }
    }
  };

  return (
    <div
      className="flex flex-col min-h-[200px] max-h-[280px] rounded-[4px] overflow-hidden border border-black/10"
      style={{ backgroundColor: PILLAR_BG_COLORS[pillar] }}
    >
      {/* Header */}
      <div className="p-3 pb-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-gray-900">
            {PILLAR_LABELS[pillar]}
          </h3>
          <span className="text-sm font-medium text-gray-600">
            {formatMinutes(scheduledMinutes)}
          </span>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 px-3 pb-3 overflow-y-auto space-y-2">
        {isHydrated && tasks.length === 0 && (
          <p className="text-sm text-gray-500 italic py-2">
            Add something you want to do for{" "}
            {PILLAR_LABELS[pillar].toLowerCase()}
          </p>
        )}

        {isHydrated &&
          tasks.map((task: Task) => <TaskLine key={task.id} task={task} />)}

        {/* Input Area */}
        <div className="bg-white/50 flex items-center h-9 rounded-[3px] px-3 border border-black/5 mt-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type and press Enter..."
            className="w-full bg-transparent border-none outline-none text-gray-900 placeholder-gray-500 text-[15px]"
          />
        </div>
      </div>
    </div>
  );
}
