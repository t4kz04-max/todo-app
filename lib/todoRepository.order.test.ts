import { describe, expect, it } from "vitest";
import {
  completeTodo,
  createTodo,
  deleteCompletedOnceTodos,
  ensureOrder,
  reorderTodos,
  uncompleteTodo,
} from "./todoRepository";
import { applyDailyReset } from "./resetLogic";
import type { Todo } from "./types";

const NOW = new Date(2026, 7, 31, 10, 0);

function titlesInOrder(todos: Todo[], type: Todo["type"]): string[] {
  return todos
    .filter((todo) => todo.type === type)
    .sort((a, b) => a.order - b.order)
    .map((todo) => todo.title);
}

describe("新規TODOは対象typeの最後尾に追加される", () => {
  it("同じtypeで追加するたびにorderが増えていく", () => {
    let todos = createTodo([], "A", "daily", NOW);
    todos = createTodo(todos, "B", "daily", NOW);
    todos = createTodo(todos, "C", "daily", NOW);
    expect(titlesInOrder(todos, "daily")).toEqual(["A", "B", "C"]);
  });

  it("日替わりと通常は別々の順序空間を持つ(互いに影響しない)", () => {
    let todos = createTodo([], "日替わりA", "daily", NOW);
    todos = createTodo(todos, "通常X", "once", NOW);
    todos = createTodo(todos, "日替わりB", "daily", NOW);
    todos = createTodo(todos, "通常Y", "once", NOW);

    expect(titlesInOrder(todos, "daily")).toEqual(["日替わりA", "日替わりB"]);
    expect(titlesInOrder(todos, "once")).toEqual(["通常X", "通常Y"]);
  });
});

describe("reorderTodos", () => {
  it("日替わりTODOの並び替えができる", () => {
    let todos = createTodo([], "A", "daily", NOW);
    todos = createTodo(todos, "B", "daily", NOW);
    todos = createTodo(todos, "C", "daily", NOW);

    const [a, b, c] = todos;
    const reordered = reorderTodos(todos, [c.id, a.id, b.id]);

    expect(titlesInOrder(reordered, "daily")).toEqual(["C", "A", "B"]);
  });

  it("通常TODOの並び替えができる", () => {
    let todos = createTodo([], "X", "once", NOW);
    todos = createTodo(todos, "Y", "once", NOW);
    todos = createTodo(todos, "Z", "once", NOW);

    const [x, y, z] = todos;
    const reordered = reorderTodos(todos, [z.id, y.id, x.id]);

    expect(titlesInOrder(reordered, "once")).toEqual(["Z", "Y", "X"]);
  });

  it("日替わりの並び替えは通常TODOのorderに影響しない", () => {
    let todos = createTodo([], "日替わりA", "daily", NOW);
    todos = createTodo(todos, "日替わりB", "daily", NOW);
    todos = createTodo(todos, "通常X", "once", NOW);
    todos = createTodo(todos, "通常Y", "once", NOW);

    const dailyIds = todos.filter((t) => t.type === "daily").map((t) => t.id);
    const onceBefore = todos.filter((t) => t.type === "once");

    const reordered = reorderTodos(todos, [dailyIds[1], dailyIds[0]]);
    const onceAfter = reordered.filter((t) => t.type === "once");

    expect(titlesInOrder(reordered, "daily")).toEqual(["日替わりB", "日替わりA"]);
    expect(onceAfter).toEqual(onceBefore);
  });

  it("渡されたidのorderだけが0始まりで振り直される(保存もこの戻り値がそのまま使われる)", () => {
    let todos = createTodo([], "A", "daily", NOW);
    todos = createTodo(todos, "B", "daily", NOW);
    const [a, b] = todos;

    const reordered = reorderTodos(todos, [b.id, a.id]);
    expect(reordered.find((t) => t.id === b.id)?.order).toBe(0);
    expect(reordered.find((t) => t.id === a.id)?.order).toBe(1);
  });
});

describe("完了・未完了操作は並び順を変えない", () => {
  it("完了しても残りのTODOの順番が変わらない", () => {
    let todos = createTodo([], "A", "daily", NOW);
    todos = createTodo(todos, "B", "daily", NOW);
    todos = createTodo(todos, "C", "daily", NOW);

    const bId = todos[1].id;
    const completed = completeTodo(todos, bId, NOW);

    // Bを除いた未完了一覧の順番はA, Cのまま
    const incompleteTitles = completed
      .filter((t) => !t.completed)
      .sort((x, y) => x.order - y.order)
      .map((t) => t.title);
    expect(incompleteTitles).toEqual(["A", "C"]);

    // completeTodoはBのorder自体は変更しない
    expect(completed.find((t) => t.id === bId)?.order).toBe(todos[1].order);
  });

  it("未完了に戻しても元の順番の位置に戻る(A, B, Cの順を維持)", () => {
    let todos = createTodo([], "A", "daily", NOW);
    todos = createTodo(todos, "B", "daily", NOW);
    todos = createTodo(todos, "C", "daily", NOW);
    const bId = todos[1].id;

    const completed = completeTodo(todos, bId, NOW);
    const uncompleted = uncompleteTodo(completed, bId, NOW);

    expect(titlesInOrder(uncompleted, "daily")).toEqual(["A", "B", "C"]);
  });
});

describe("日替わりTODOのリセット後も並び順が維持される", () => {
  it("A, B, Cのうち完了したBが翌日リセットされても、A, B, Cの順で復活する", () => {
    let todos = createTodo([], "A", "daily", new Date(2026, 7, 29, 9, 0));
    todos = createTodo(todos, "B", "daily", new Date(2026, 7, 29, 9, 0));
    todos = createTodo(todos, "C", "daily", new Date(2026, 7, 29, 9, 0));
    const bId = todos[1].id;

    const completed = completeTodo(todos, bId, new Date(2026, 7, 29, 10, 0));
    // リセット時刻(04:00)を跨ぐ前は完了状態を維持
    const beforeReset = applyDailyReset(completed, new Date(2026, 7, 30, 3, 0), "04:00");
    expect(beforeReset.find((t) => t.id === bId)?.completed).toBe(true);

    // 翌日04:00を跨いで未完了に戻る
    const afterReset = applyDailyReset(completed, new Date(2026, 7, 30, 4, 0), "04:00");
    expect(afterReset.find((t) => t.id === bId)?.completed).toBe(false);

    expect(titlesInOrder(afterReset, "daily")).toEqual(["A", "B", "C"]);
  });
});

describe("一括削除は並び替え機能の追加後も通常TODOだけを削除する", () => {
  it("完了済み日替わりTODOのorderは一括削除後も保持される", () => {
    let todos = createTodo([], "A", "daily", NOW);
    todos = createTodo(todos, "B", "daily", NOW);
    todos = createTodo(todos, "X", "once", NOW);
    const aId = todos[0].id;
    const xId = todos[2].id;

    const completed = completeTodo(completeTodo(todos, aId, NOW), xId, NOW);
    const cleared = deleteCompletedOnceTodos(completed);

    expect(cleared.some((t) => t.id === xId)).toBe(false);
    const dailyA = cleared.find((t) => t.id === aId);
    expect(dailyA?.completed).toBe(true);
    expect(dailyA?.order).toBe(todos[0].order);
  });
});

describe("ensureOrder", () => {
  it("orderを持たない旧形式のデータでもクラッシュせず、配列内の出現順でorderを補完する", () => {
    const legacyTodos = [
      {
        id: "legacy-daily-1",
        title: "旧データ日替わり1",
        type: "daily",
        completed: false,
        createdAt: NOW.toISOString(),
        updatedAt: NOW.toISOString(),
        lastCompletedAt: null,
      },
      {
        id: "legacy-daily-2",
        title: "旧データ日替わり2",
        type: "daily",
        completed: false,
        createdAt: NOW.toISOString(),
        updatedAt: NOW.toISOString(),
        lastCompletedAt: null,
      },
      {
        id: "legacy-once-1",
        title: "旧データ通常1",
        type: "once",
        completed: false,
        createdAt: NOW.toISOString(),
        updatedAt: NOW.toISOString(),
        lastCompletedAt: null,
      },
    ] as unknown as Todo[];

    const result = ensureOrder(legacyTodos);

    expect(result).toHaveLength(3);
    expect(titlesInOrder(result, "daily")).toEqual(["旧データ日替わり1", "旧データ日替わり2"]);
    expect(titlesInOrder(result, "once")).toEqual(["旧データ通常1"]);
    result.forEach((todo) => expect(typeof todo.order).toBe("number"));
  });

  it("すでにorderを持つTODOはそのまま尊重し、以降の採番と衝突しない", () => {
    const mixed = [
      { ...createTodo([], "既存order=5", "daily", NOW)[0], order: 5 },
      ...([
        {
          id: "legacy",
          title: "orderなし",
          type: "daily",
          completed: false,
          createdAt: NOW.toISOString(),
          updatedAt: NOW.toISOString(),
          lastCompletedAt: null,
        },
      ] as unknown as Todo[]),
    ];

    const result = ensureOrder(mixed);
    const existing = result.find((t) => t.title === "既存order=5");
    const legacy = result.find((t) => t.title === "orderなし");

    expect(existing?.order).toBe(5);
    expect(legacy?.order).toBeGreaterThan(5);
  });

  it("orderを補完した後にaddTodoしても最後尾に正しく追加される", () => {
    const legacyTodos = [
      {
        id: "legacy-1",
        title: "旧データ",
        type: "daily",
        completed: false,
        createdAt: NOW.toISOString(),
        updatedAt: NOW.toISOString(),
        lastCompletedAt: null,
      },
    ] as unknown as Todo[];

    const withOrder = ensureOrder(legacyTodos);
    const withNew = createTodo(withOrder, "新規", "daily", NOW);

    expect(titlesInOrder(withNew, "daily")).toEqual(["旧データ", "新規"]);
  });
});
