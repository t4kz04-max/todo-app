"use client";

import { useState, type FormEvent } from "react";
import type { TodoType } from "@/lib/types";

interface TodoInputProps {
  onAdd: (title: string, type: TodoType) => void;
}

export default function TodoInput({ onAdd }: TodoInputProps) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<TodoType>("daily");

  const canSubmit = title.trim() !== "";

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;
    onAdd(title, type);
    setTitle("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 space-y-3 rounded-lg border border-gray-200 bg-white p-3"
    >
      <input
        type="text"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="やることを入力"
        className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
      />
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-4 text-sm text-gray-700">
          <label className="flex items-center gap-1">
            <input
              type="radio"
              name="todo-type"
              checked={type === "daily"}
              onChange={() => setType("daily")}
            />
            日替わり
          </label>
          <label className="flex items-center gap-1">
            <input
              type="radio"
              name="todo-type"
              checked={type === "once"}
              onChange={() => setType("once")}
            />
            通常
          </label>
        </div>
        <button
          type="submit"
          disabled={!canSubmit}
          className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
        >
          追加
        </button>
      </div>
    </form>
  );
}
