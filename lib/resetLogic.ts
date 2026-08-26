import type { Todo } from "./types";

/**
 * resetTime("HH:mm")を1日の境界として扱った場合の「論理日」を "yyyy-mm-dd" で返す。
 * 例: resetTime="04:00" のとき、8/26 03:59 は論理日 8/25、8/26 04:00 は論理日 8/26 になる。
 *
 * timestampからresetTime分だけ時刻を巻き戻してから日付を取り出すことで、
 * 「resetTimeを1日の始まりとする暦」に変換して比較できるようにしている。
 */
export function getLogicalDate(timestamp: Date, resetTime: string): string {
  const [resetHours, resetMinutes] = resetTime.split(":").map(Number);

  const shifted = new Date(timestamp.getTime());
  shifted.setHours(
    shifted.getHours() - resetHours,
    shifted.getMinutes() - resetMinutes,
    shifted.getSeconds(),
    shifted.getMilliseconds()
  );

  const year = shifted.getFullYear();
  const month = String(shifted.getMonth() + 1).padStart(2, "0");
  const day = String(shifted.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * 「最後に完了した論理日」と「現在の論理日」が異なるかどうかを判定する。
 * lastCompletedAtがnull(未完了)の場合はリセット不要のためfalseを返す。
 */
export function shouldReset(
  lastCompletedAt: Date | null,
  now: Date,
  resetTime: string
): boolean {
  if (lastCompletedAt === null) return false;
  return getLogicalDate(lastCompletedAt, resetTime) !== getLogicalDate(now, resetTime);
}

/**
 * 日替わりTODOのうち、リセット時刻を跨いだ完了済みのものを未完了に戻す。
 * 通常TODOには一切影響を与えない。
 */
export function applyDailyReset(todos: Todo[], now: Date, resetTime: string): Todo[] {
  return todos.map((todo) => {
    if (todo.type !== "daily" || !todo.completed) return todo;

    const lastCompletedAt = todo.lastCompletedAt ? new Date(todo.lastCompletedAt) : null;
    if (!shouldReset(lastCompletedAt, now, resetTime)) return todo;

    return {
      ...todo,
      completed: false,
      lastCompletedAt: null,
      updatedAt: now.toISOString(),
    };
  });
}
