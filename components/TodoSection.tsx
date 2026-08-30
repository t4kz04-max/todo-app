"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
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
  /** trueの場合、ドラッグ&ドロップで表示順を変更できるようにする */
  reorderable?: boolean;
  /** ドラッグ操作完了時に、新しい順序のid配列を渡して呼び出される */
  onReorder?: (orderedIds: string[]) => void;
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
  reorderable = false,
  onReorder,
  onComplete,
  onUncomplete,
  onDelete,
  onEdit,
}: TodoSectionProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  // showClearAllが未指定の場合は従来通りtodos件数で判定する(呼び出し側が
  // 一括削除の対象を絞り込みたい場合は明示的に渡す)。
  const shouldShowClearAll = showClearAll ?? todos.length > 0;

  // ドラッグ中だけ、見た目上の並び順(id配列)をローカルに保持する。
  // ドラッグしていない間はnullにし、props(todos)の順序をそのまま表示する。
  const [dragOrderIds, setDragOrderIds] = useState<string[] | null>(null);
  const draggingIdRef = useRef<string | null>(null);
  // ポインターキャプチャは<ul>自身(並び替え中も位置が変わらない要素)で行う。
  // ドラッグ中のハンドル要素自体をキャプチャ対象にすると、ライブ入れ替えで
  // そのDOMノードが別の位置へ移動(reparent)した際にキャプチャが外れてしまい、
  // 以降のpointermove/pointerupを取りこぼしてドロップが確定しなくなるため。
  const listRef = useRef<HTMLUListElement>(null);

  const displayedTodos = dragOrderIds
    ? (dragOrderIds
        .map((id) => todos.find((todo) => todo.id === id))
        .filter(Boolean) as Todo[])
    : todos;

  function handleDragHandlePointerDown(id: string, event: ReactPointerEvent<HTMLElement>) {
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();
    draggingIdRef.current = id;
    setDragOrderIds(todos.map((todo) => todo.id));
    listRef.current?.setPointerCapture(event.pointerId);
  }

  function handleListPointerMove(event: ReactPointerEvent<HTMLUListElement>) {
    const draggingId = draggingIdRef.current;
    if (!draggingId) return;

    const target = document.elementFromPoint(event.clientX, event.clientY);
    const overEl = target?.closest<HTMLElement>("[data-todo-id]");
    const overId = overEl?.dataset.todoId;
    if (!overId || overId === draggingId) return;

    setDragOrderIds((prev) => {
      if (!prev) return prev;
      const from = prev.indexOf(draggingId);
      const to = prev.indexOf(overId);
      if (from === -1 || to === -1 || from === to) return prev;
      const next = [...prev];
      next.splice(from, 1);
      next.splice(to, 0, draggingId);
      return next;
    });
  }

  function finishDrag() {
    const draggingId = draggingIdRef.current;
    draggingIdRef.current = null;
    if (draggingId && dragOrderIds) {
      onReorder?.(dragOrderIds);
    }
    setDragOrderIds(null);
  }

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
          <ul
            ref={listRef}
            className="space-y-2"
            onPointerMove={handleListPointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
          >
            {displayedTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onComplete={onComplete}
                onUncomplete={onUncomplete}
                onDelete={onDelete}
                onEdit={onEdit}
                dragHandle={
                  reorderable ? (
                    <span
                      role="button"
                      aria-label="並び替え"
                      className="shrink-0 cursor-grab select-none px-1 text-gray-400 hover:text-gray-600 touch-none"
                      style={{ touchAction: "none" }}
                      onPointerDown={(event) => handleDragHandlePointerDown(todo.id, event)}
                    >
                      ⠿
                    </span>
                  ) : undefined
                }
              />
            ))}
          </ul>
        ))}
    </section>
  );
}
