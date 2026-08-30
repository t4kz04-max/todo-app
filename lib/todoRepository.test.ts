import { describe, expect, it } from "vitest";
import {
  completeTodo,
  createTodo,
  deleteCompletedOnceTodos,
  uncompleteTodo,
} from "./todoRepository";
import { applyDailyReset } from "./resetLogic";
import type { Todo } from "./types";

const NOW = new Date(2026, 7, 28, 10, 0);

describe("completeTodo", () => {
  it("日替わりTODOをcompleteするとcompleted=trueになり、lastCompletedAtが設定される", () => {
    const todos = createTodo([], "歯磨き", "daily", NOW);
    const result = completeTodo(todos, todos[0].id, NOW);
    expect(result[0].completed).toBe(true);
    expect(result[0].lastCompletedAt).toBe(NOW.toISOString());
  });

  it("通常TODOをcompleteするとcompleted=trueになるが、lastCompletedAtはnullのまま", () => {
    const todos = createTodo([], "牛乳を買う", "once", NOW);
    const result = completeTodo(todos, todos[0].id, NOW);
    expect(result[0].completed).toBe(true);
    expect(result[0].lastCompletedAt).toBeNull();
  });
});

describe("completeTodo → applyDailyReset の統合フロー", () => {
  it("完了直後はリセット時刻前なら完了状態を維持する", () => {
    const todos = createTodo([], "歯磨き", "daily", new Date(2026, 7, 26, 10, 0));
    const completed = completeTodo(todos, todos[0].id, new Date(2026, 7, 26, 10, 0));
    const afterCheck = applyDailyReset(completed, new Date(2026, 7, 27, 3, 59), "04:00");
    expect(afterCheck[0].completed).toBe(true);
  });

  it("リセット時刻を跨ぐと完了状態が未完了に戻る", () => {
    const todos = createTodo([], "歯磨き", "daily", new Date(2026, 7, 26, 10, 0));
    const completed = completeTodo(todos, todos[0].id, new Date(2026, 7, 26, 10, 0));
    const afterCheck = applyDailyReset(completed, new Date(2026, 7, 27, 4, 0), "04:00");
    expect(afterCheck[0].completed).toBe(false);
    expect(afterCheck[0].lastCompletedAt).toBeNull();
  });
});

describe("uncompleteTodo", () => {
  it("日替わりTODOを未完了に戻すとlastCompletedAtがクリアされる", () => {
    const todos = createTodo([], "歯磨き", "daily", NOW);
    const completed = completeTodo(todos, todos[0].id, NOW);
    const result = uncompleteTodo(completed, todos[0].id, NOW);
    expect(result[0].completed).toBe(false);
    expect(result[0].lastCompletedAt).toBeNull();
  });
});

describe("deleteCompletedOnceTodos", () => {
  function buildMatrix(): Todo[] {
    return [
      {
        id: "daily-incomplete",
        title: "未完了の日替わりTODO",
        type: "daily",
        completed: false,
        createdAt: NOW.toISOString(),
        updatedAt: NOW.toISOString(),
        lastCompletedAt: null,
        order: 0,
      },
      {
        id: "once-incomplete",
        title: "未完了の通常TODO",
        type: "once",
        completed: false,
        createdAt: NOW.toISOString(),
        updatedAt: NOW.toISOString(),
        lastCompletedAt: null,
        order: 0,
      },
      {
        id: "daily-completed",
        title: "完了済みの日替わりTODO",
        type: "daily",
        completed: true,
        createdAt: NOW.toISOString(),
        updatedAt: NOW.toISOString(),
        lastCompletedAt: NOW.toISOString(),
        order: 1,
      },
      {
        id: "once-completed",
        title: "完了済みの通常TODO",
        type: "once",
        completed: true,
        createdAt: NOW.toISOString(),
        updatedAt: NOW.toISOString(),
        lastCompletedAt: null,
        order: 1,
      },
    ];
  }

  it("完了済みの通常TODOのみを削除し、完了済みの日替わりTODOと未完了はすべて残す", () => {
    const result = deleteCompletedOnceTodos(buildMatrix());

    expect(result.map((t) => t.id)).toEqual([
      "daily-incomplete",
      "once-incomplete",
      "daily-completed",
    ]);
    expect(result.some((t) => t.id === "once-completed")).toBe(false);
  });

  it("完了済みの日替わりTODOはデータごと保持される(値も変化しない)", () => {
    const matrix = buildMatrix();
    const result = deleteCompletedOnceTodos(matrix);
    const dailyCompleted = result.find((t) => t.id === "daily-completed");
    expect(dailyCompleted).toEqual(matrix.find((t) => t.id === "daily-completed"));
  });

  it("削除対象の通常TODOが1件もない場合は何も削除しない", () => {
    const todos = createTodo([], "未完了TODO", "once", NOW);
    expect(deleteCompletedOnceTodos(todos)).toEqual(todos);
  });

  it("完了済みの日替わりTODOしかない場合は何も削除しない", () => {
    const todos = createTodo([], "日替わりTODO", "daily", NOW);
    const completed = completeTodo(todos, todos[0].id, NOW);
    expect(deleteCompletedOnceTodos(completed)).toEqual(completed);
  });

  it("すべて完了済みの通常TODOの場合は空配列になる", () => {
    const todos = createTodo([], "TODO", "once", NOW);
    const completed = completeTodo(todos, todos[0].id, NOW);
    expect(deleteCompletedOnceTodos(completed)).toEqual([]);
  });
});

describe("一括削除後の日替わりTODO再利用フロー", () => {
  it("完了済み日替わりTODOは一括削除で消えず、翌日リセット時刻を跨ぐと再び未完了になる", () => {
    const created = createTodo([], "筋トレ", "daily", new Date(2026, 7, 29, 10, 0));
    const completed = completeTodo(created, created[0].id, new Date(2026, 7, 29, 10, 0));

    // 「完了済みをすべて削除」を実行しても、完了済み日替わりTODOは残る。
    const afterClear = deleteCompletedOnceTodos(completed);
    expect(afterClear).toHaveLength(1);
    expect(afterClear[0].completed).toBe(true);
    expect(afterClear[0].title).toBe("筋トレ");

    // 翌日のリセット時刻(04:00)を跨ぐと、削除されずに残っていたTODOが未完了に戻る。
    const afterReset = applyDailyReset(afterClear, new Date(2026, 7, 30, 4, 0), "04:00");
    expect(afterReset[0].completed).toBe(false);
    expect(afterReset[0].lastCompletedAt).toBeNull();
    expect(afterReset[0].id).toBe(created[0].id);
  });
});
