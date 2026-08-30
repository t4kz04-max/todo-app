"use client";

import { useState, type ReactNode } from "react";
import type { Todo, TodoType } from "@/lib/types";

interface TodoItemProps {
  todo: Todo;
  onComplete: (id: string) => void;
  onUncomplete: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, title: string, type: TodoType) => void;
  /** 並び替え可能なセクションでのみ渡される、ドラッグ用のつまみ */
  dragHandle?: ReactNode;
}

export default function TodoItem({
  todo,
  onComplete,
  onUncomplete,
  onDelete,
  onEdit,
  dragHandle,
}: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(todo.title);
  const [draftType, setDraftType] = useState<TodoType>(todo.type);

  function startEdit() {
    setDraftTitle(todo.title);
    setDraftType(todo.type);
    setIsEditing(true);
  }

  function saveEdit() {
    if (draftTitle.trim() === "") return;
    onEdit(todo.id, draftTitle, draftType);
    setIsEditing(false);
  }

  if (isEditing) {
    return (
      <li
        data-todo-id={todo.id}
        className="flex flex-col gap-2 rounded border border-gray-300 bg-white p-2"
      >
        <input
          type="text"
          value={draftTitle}
          onChange={(event) => setDraftTitle(event.target.value)}
          className="w-full rounded border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none"
          autoFocus
        />
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-4 text-sm text-gray-700">
            <label className="flex items-center gap-1">
              <input
                type="radio"
                checked={draftType === "daily"}
                onChange={() => setDraftType("daily")}
              />
              日替わり
            </label>
            <label className="flex items-center gap-1">
              <input
                type="radio"
                checked={draftType === "once"}
                onChange={() => setDraftType("once")}
              />
              通常
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={saveEdit}
              className="rounded bg-blue-600 px-3 py-1 text-xs font-medium text-white"
            >
              保存
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="rounded border border-gray-300 px-3 py-1 text-xs text-gray-700"
            >
              キャンセル
            </button>
          </div>
        </div>
      </li>
    );
  }

  return (
    <li
      data-todo-id={todo.id}
      className="flex items-center gap-2 rounded border border-gray-200 bg-white p-2"
    >
      {dragHandle}
      <label className="flex min-w-0 flex-1 items-center gap-2">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => (todo.completed ? onUncomplete(todo.id) : onComplete(todo.id))}
        />
        <span
          className={`truncate text-sm ${
            todo.completed ? "text-gray-400 line-through" : "text-gray-900"
          }`}
        >
          {todo.title}
        </span>
        <span className="shrink-0 rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-500">
          {todo.type === "daily" ? "日替わり" : "通常"}
        </span>
      </label>
      <div className="flex shrink-0 gap-3 text-xs">
        <button type="button" onClick={startEdit} className="text-gray-500 hover:text-gray-900">
          編集
        </button>
        <button
          type="button"
          onClick={() => onDelete(todo.id)}
          className="text-red-500 hover:text-red-700"
        >
          削除
        </button>
      </div>
    </li>
  );
}
