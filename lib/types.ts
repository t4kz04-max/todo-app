export type TodoType = "daily" | "once";

export interface Todo {
  id: string;
  title: string;
  type: TodoType;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  /** 日替わりTODOのリセット判定に使用する、最後に完了した日時(ISO文字列) */
  lastCompletedAt: string | null;
}

export interface Settings {
  /** "HH:mm" 形式 */
  resetTime: string;
}
