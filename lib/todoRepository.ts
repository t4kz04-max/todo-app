import type { Todo, TodoType } from "./types";

function isoNow(now: Date): string {
  return now.toISOString();
}

// 同じtype内で最後尾に置くための順序値(そのtypeの最大order+1)。
// 新規追加時、および編集でtypeが変わった移動先での位置決めに使う。
function nextOrderForType(todos: Todo[], type: TodoType): number {
  const orders = todos.filter((todo) => todo.type === type).map((todo) => todo.order);
  return orders.length > 0 ? Math.max(...orders) + 1 : 0;
}

/**
 * localStorageの旧データ(orderフィールドを持たない)を読み込んだ際に、
 * 配列内の並び(type内での出現順)からorderを補完する。既にorderを持つ
 * TODOはそのまま尊重し、以降の採番と衝突しないようカウンタを進める。
 */
export function ensureOrder(todos: Todo[]): Todo[] {
  const nextByType: Record<TodoType, number> = { daily: 0, once: 0 };

  return todos.map((todo) => {
    if (typeof todo.order === "number" && Number.isFinite(todo.order)) {
      nextByType[todo.type] = Math.max(nextByType[todo.type], todo.order + 1);
      return todo;
    }
    const order = nextByType[todo.type];
    nextByType[todo.type] += 1;
    return { ...todo, order };
  });
}

/**
 * ドラッグ&ドロップ後の新しい並び順を反映する。orderedIdsは同じtype内の
 * TODOのidを新しい順序で並べたものを想定し、渡されたid以外(別typeや
 * 完了済みで非表示中のTODOなど)のorderには一切触れない。
 */
export function reorderTodos(todos: Todo[], orderedIds: string[]): Todo[] {
  const orderById = new Map(orderedIds.map((id, index) => [id, index]));
  return todos.map((todo) =>
    orderById.has(todo.id) ? { ...todo, order: orderById.get(todo.id)! } : todo
  );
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
    order: nextOrderForType(todos, type),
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
    let order = todo.order;
    if (todo.type !== type) {
      lastCompletedAt = type === "daily" && todo.completed ? isoNow(now) : null;
      // 別のtypeへ移動する場合は、移動先の順序空間の最後尾に置く
      // (新規追加時と同じ扱い。元のtypeの並び順には影響しない)。
      order = nextOrderForType(todos, type);
    }

    return { ...todo, title: trimmed, type, lastCompletedAt, order, updatedAt: isoNow(now) };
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
