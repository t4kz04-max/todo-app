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
  /**
   * 同じtype内での表示順(小さいほど上)。日替わり/通常は別々の順序空間として扱い、
   * 互いに影響しない。完了状態やリセットでは変更されない。
   */
  order: number;
}

export interface Settings {
  /** "HH:mm" 形式 */
  resetTime: string;
}
