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
  onComplete,
  onUncomplete,
  onDelete,
  onEdit,
}: TodoSectionProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);

  return (
    <section className="mb-6">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-700">
          {title} ({todos.length})
        </h2>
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
