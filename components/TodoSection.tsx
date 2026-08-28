"use client";

import { useState } from "react";
import type { Todo, TodoType } from "@/lib/types";
import TodoItem from "./TodoItem";

interface TodoSectionProps {
  title: string;
  todos: Todo[];
  emptyMessage: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  clearAllLabel?: string;
  onClearAll?: () => void;
  showClearAll?: boolean;
  onComplete: (id: string) => void;
  onUncomplete: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, title: string, type: TodoType) => void;
}

export default function TodoSection({
  title,
  todos,
  emptyMessage,
  collapsible = false,
  defaultCollapsed = false,
  clearAllLabel,
  onClearAll,
  showClearAll,
  onComplete,
  onUncomplete,
  onDelete,
  onEdit,
}: TodoSectionProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  // showClearAllが未指定の場合は従来通りtodos件数で判定する(呼び出し側が
  // 一括削除の対象を絞り込みたい場合は明示的に渡す)。
  const shouldShowClearAll = showClearAll ?? todos.length > 0;

  return (
    <section className="mb-6">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-700">
          {title} ({todos.length})
        </h2>
        <div className="flex items-center gap-3">
          {onClearAll && shouldShowClearAll && (
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs text-red-500 hover:text-red-700"
            >
              {clearAllLabel ?? "すべて削除"}
            </button>
          )}
          {collapsible && (
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              className="text-xs text-gray-500 hover:text-gray-900"
            >
              {collapsed ? "展開" : "折りたたむ"}
            </button>
          )}
        </div>
      </div>
      {!collapsed &&
        (todos.length === 0 ? (
          <p className="text-sm text-gray-400">{emptyMessage}</p>
        ) : (
          <ul className="space-y-2">
            {todos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onComplete={onComplete}
                onUncomplete={onUncomplete}
                onDelete={onDelete}
                onEdit={onEdit}
              />
            ))}
          </ul>
        ))}
    </section>
  );
}
