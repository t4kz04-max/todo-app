import { describe, expect, it } from "vitest";
import {
  completeTodo,
  createTodo,
  deleteCompletedTodos,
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

describe("deleteCompletedTodos", () => {
  it("完了済みの日替わり/通常TODOのみを削除し、未完了は両方残す", () => {
    const todos: Todo[] = [
      {
        id: "daily-incomplete",
        title: "未完了の日替わりTODO",
        type: "daily",
        completed: false,
        createdAt: NOW.toISOString(),
        updatedAt: NOW.toISOString(),
        lastCompletedAt: null,
      },
      {
        id: "once-incomplete",
        title: "未完了の通常TODO",
        type: "once",
        completed: false,
        createdAt: NOW.toISOString(),
        updatedAt: NOW.toISOString(),
        lastCompletedAt: null,
      },
      {
        id: "daily-completed",
        title: "完了済みの日替わりTODO",
        type: "daily",
        completed: true,
        createdAt: NOW.toISOString(),
        updatedAt: NOW.toISOString(),
        lastCompletedAt: NOW.toISOString(),
      },
      {
        id: "once-completed",
        title: "完了済みの通常TODO",
        type: "once",
        completed: true,
        createdAt: NOW.toISOString(),
        updatedAt: NOW.toISOString(),
        lastCompletedAt: null,
      },
    ];

    const result = deleteCompletedTodos(todos);

    expect(result.map((t) => t.id)).toEqual(["daily-incomplete", "once-incomplete"]);
    expect(result.some((t) => t.id === "daily-completed")).toBe(false);
    expect(result.some((t) => t.id === "once-completed")).toBe(false);
  });

  it("完了済みが1件もない場合は何も削除しない", () => {
    const todos = createTodo([], "未完了TODO", "once", NOW);
    expect(deleteCompletedTodos(todos)).toEqual(todos);
  });

  it("すべて完了済みの場合は空配列になる", () => {
    const todos = createTodo([], "TODO", "once", NOW);
    const completed = completeTodo(todos, todos[0].id, NOW);
    expect(deleteCompletedTodos(completed)).toEqual([]);
  });
});
