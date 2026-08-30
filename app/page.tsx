"use client";

import { useSettings } from "@/hooks/useSettings";
import { useTodos } from "@/hooks/useTodos";
import TodoInput from "@/components/TodoInput";
import TodoSection from "@/components/TodoSection";

export default function HomePage() {
  const { settings, isLoaded: settingsLoaded } = useSettings();
  const {
    todos,
    isLoaded: todosLoaded,
    addTodo,
    editTodo,
    removeTodo,
    completeTodo,
    uncompleteTodo,
    clearCompleted,
    reorderTodos,
  } = useTodos(settings.resetTime, settingsLoaded);

  if (!settingsLoaded || !todosLoaded) {
    return <p className="text-sm text-gray-400">読み込み中...</p>;
  }

  const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;
  const dailyTodos = todos
    .filter((todo) => todo.type === "daily" && !todo.completed)
    .sort(byOrder);
  const onceTodos = todos
    .filter((todo) => todo.type === "once" && !todo.completed)
    .sort(byOrder);
  const completedTodos = todos.filter((todo) => todo.completed);
  const hasCompletedOnceTodos = completedTodos.some((todo) => todo.type === "once");

  return (
    <div>
      <TodoInput onAdd={addTodo} />
      <TodoSection
        title="日替わりTODO"
        todos={dailyTodos}
        emptyMessage="日替わりTODOはまだありません"
        reorderable
        onReorder={reorderTodos}
        onComplete={completeTodo}
        onUncomplete={uncompleteTodo}
        onDelete={removeTodo}
        onEdit={editTodo}
      />
      <TodoSection
        title="通常TODO"
        todos={onceTodos}
        emptyMessage="通常TODOはまだありません"
        reorderable
        onReorder={reorderTodos}
        onComplete={completeTodo}
        onUncomplete={uncompleteTodo}
        onDelete={removeTodo}
        onEdit={editTodo}
      />
      <TodoSection
        title="完了済み"
        todos={completedTodos}
        emptyMessage="完了済みのTODOはありません"
        collapsible
        defaultCollapsed
        clearAllLabel="完了済みをすべて削除"
        onClearAll={clearCompleted}
        showClearAll={hasCompletedOnceTodos}
        onComplete={completeTodo}
        onUncomplete={uncompleteTodo}
        onDelete={removeTodo}
        onEdit={editTodo}
      />
    </div>
  );
}
