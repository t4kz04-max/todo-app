import { describe, expect, it } from "vitest";
import { applyDailyReset, getLogicalDate, shouldReset } from "./resetLogic";
import type { Todo } from "./types";

describe("getLogicalDate", () => {
  it("resetTime直前(03:59)は前日の論理日になる", () => {
    const date = new Date(2026, 7, 26, 3, 59);
    expect(getLogicalDate(date, "04:00")).toBe("2026-08-25");
  });

  it("resetTimeちょうど(04:00)は当日の論理日になる", () => {
    const date = new Date(2026, 7, 26, 4, 0);
    expect(getLogicalDate(date, "04:00")).toBe("2026-08-26");
  });

  it("resetTime直後(04:01)も当日の論理日になる", () => {
    const date = new Date(2026, 7, 26, 4, 1);
    expect(getLogicalDate(date, "04:00")).toBe("2026-08-26");
  });

  it("分単位のresetTime(04:30)にも対応する", () => {
    expect(getLogicalDate(new Date(2026, 7, 26, 4, 29), "04:30")).toBe("2026-08-25");
    expect(getLogicalDate(new Date(2026, 7, 26, 4, 30), "04:30")).toBe("2026-08-26");
  });
});

describe("shouldReset", () => {
  it("lastCompletedAtがnullの場合はリセット不要", () => {
    expect(shouldReset(null, new Date(2026, 7, 26, 10, 0), "04:00")).toBe(false);
  });

  it("暦日の日付が変わってもresetTimeを跨いでいなければリセットしない(23:00完了→翌01:00)", () => {
    const last = new Date(2026, 7, 26, 23, 0);
    const now = new Date(2026, 7, 27, 1, 0);
    expect(shouldReset(last, now, "04:00")).toBe(false);
  });

  it("resetTime直前(03:59)はまだリセットしない", () => {
    const last = new Date(2026, 7, 26, 10, 0);
    const now = new Date(2026, 7, 27, 3, 59);
    expect(shouldReset(last, now, "04:00")).toBe(false);
  });

  it("resetTimeちょうど(04:00)でリセットする", () => {
    const last = new Date(2026, 7, 26, 10, 0);
    const now = new Date(2026, 7, 27, 4, 0);
    expect(shouldReset(last, now, "04:00")).toBe(true);
  });

  it("resetTime直後(04:01)もリセットする", () => {
    const last = new Date(2026, 7, 26, 10, 0);
    const now = new Date(2026, 7, 27, 4, 1);
    expect(shouldReset(last, now, "04:00")).toBe(true);
  });

  it("数日間アプリを開かなかった場合でも正しくリセット判定する", () => {
    const last = new Date(2026, 7, 20, 10, 0);
    const now = new Date(2026, 7, 26, 10, 0);
    expect(shouldReset(last, now, "04:00")).toBe(true);
  });

  it("リセット時刻を変更した場合は新しい時刻を基準に判定する", () => {
    const last = new Date(2026, 7, 26, 5, 0);
    // 06:00へ変更した直後(まだ新しい境界を跨いでいない)
    expect(shouldReset(last, new Date(2026, 7, 26, 5, 30), "06:00")).toBe(false);
    // 新しい基準(06:00)を跨いだ後
    expect(shouldReset(last, new Date(2026, 7, 26, 6, 0), "06:00")).toBe(true);
  });
});

describe("applyDailyReset", () => {
  const dailyCompleted: Todo = {
    id: "1",
    title: "歯磨き",
    type: "daily",
    completed: true,
    createdAt: "2026-08-01T00:00:00.000Z",
    updatedAt: "2026-08-26T10:00:00.000Z",
    lastCompletedAt: new Date(2026, 7, 26, 10, 0).toISOString(),
    order: 0,
  };

  it("リセット時刻を跨いでいなければ完了状態を維持する", () => {
    const result = applyDailyReset([dailyCompleted], new Date(2026, 7, 27, 3, 59), "04:00");
    expect(result[0].completed).toBe(true);
    expect(result[0].lastCompletedAt).not.toBeNull();
  });

  it("リセット時刻を跨いだら未完了に戻し、lastCompletedAtをクリアする", () => {
    const result = applyDailyReset([dailyCompleted], new Date(2026, 7, 27, 4, 0), "04:00");
    expect(result[0].completed).toBe(false);
    expect(result[0].lastCompletedAt).toBeNull();
  });

  it("通常TODOはリセットしない", () => {
    const onceCompleted: Todo = { ...dailyCompleted, type: "once" };
    const result = applyDailyReset([onceCompleted], new Date(2026, 7, 27, 4, 0), "04:00");
    expect(result[0].completed).toBe(true);
  });

  it("未完了の日替わりTODOには影響しない", () => {
    const incomplete: Todo = { ...dailyCompleted, completed: false, lastCompletedAt: null };
    const result = applyDailyReset([incomplete], new Date(2026, 7, 27, 4, 0), "04:00");
    expect(result[0]).toEqual(incomplete);
  });

  it("8/29 23:00に完了 → 8/30 03:00確認では未完了に戻さない(resetTime=04:00)", () => {
    const todo: Todo = {
      ...dailyCompleted,
      lastCompletedAt: new Date(2026, 7, 29, 23, 0).toISOString(),
    };
    const result = applyDailyReset([todo], new Date(2026, 7, 30, 3, 0), "04:00");
    expect(result[0].completed).toBe(true);
  });

  it("8/29 23:00に完了 → 8/30 05:00確認では未完了に戻す(resetTime=04:00)", () => {
    const todo: Todo = {
      ...dailyCompleted,
      lastCompletedAt: new Date(2026, 7, 29, 23, 0).toISOString(),
    };
    const result = applyDailyReset([todo], new Date(2026, 7, 30, 5, 0), "04:00");
    expect(result[0].completed).toBe(false);
    expect(result[0].lastCompletedAt).toBeNull();
  });
});
