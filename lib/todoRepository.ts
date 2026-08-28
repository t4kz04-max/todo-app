import type { Todo, TodoType } from "./types";

function isoNow(now: Date): string {
  return now.toISOString();
}

export function createTodo(todos: Todo[], title: string, type: TodoType, now: Date): Todo[] {
  const trimmed = title.trim();
  if (trimmed === "") return todos;

  const timestamp = isoNow(now);
  const newTodo: Todo = {
    id: crypto.randomUUID(),
    title: trimmed,
    type,
    completed: false,
    createdAt: timestamp,
    updatedAt: timestamp,
    lastCompletedAt: null,
  };

  return [...todos, newTodo];
}

export function updateTodo(
  todos: Todo[],
  id: string,
  title: string,
  type: TodoType,
  now: Date
): Todo[] {
  const trimmed = title.trim();
  if (trimmed === "") return todos;

  return todos.map((todo) => {
    if (todo.id !== id) return todo;

    // typeがdailyでなくなる場合、lastCompletedAtは意味を持たなくなるためクリアする。
    // typeがdailyになる場合、完了中なら「今完了した」とみなしlastCompletedAtを設定しないと
    // リセット判定が働かず未完了に戻らなくなってしまう。
    let lastCompletedAt = todo.lastCompletedAt;
    if (todo.type !== type) {
      lastCompletedAt = type === "daily" && todo.completed ? isoNow(now) : null;
    }

    return { ...todo, title: trimmed, type, lastCompletedAt, updatedAt: isoNow(now) };
  });
}

export function deleteTodo(todos: Todo[], id: string): Todo[] {
  return todos.filter((todo) => todo.id !== id);
}

// 日替わりTODOは「毎日使うテンプレート」のようなデータのため、完了済みでも
// 一括削除の対象にはしない。削除してよいのは完了済みの通常TODOのみ。
export function deleteCompletedOnceTodos(todos: Todo[]): Todo[] {
  return todos.filter((todo) => !(todo.type === "once" && todo.completed));
}

export function completeTodo(todos: Todo[], id: string, now: Date): Todo[] {
  return todos.map((todo) =>
    todo.id === id
      ? {
          ...todo,
          completed: true,
          updatedAt: isoNow(now),
          lastCompletedAt: todo.type === "daily" ? isoNow(now) : todo.lastCompletedAt,
        }
      : todo
  );
}

export function uncompleteTodo(todos: Todo[], id: string, now: Date): Todo[] {
  return todos.map((todo) =>
    todo.id === id
      ? {
          ...todo,
          completed: false,
          updatedAt: isoNow(now),
          lastCompletedAt: todo.type === "daily" ? null : todo.lastCompletedAt,
        }
      : todo
  );
}
