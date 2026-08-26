import type { Settings } from "./types";

export const TODOS_STORAGE_KEY = "todo-app:todos";
export const SETTINGS_STORAGE_KEY = "todo-app:settings";

export const DEFAULT_RESET_TIME = "04:00";

export const DEFAULT_SETTINGS: Settings = {
  resetTime: DEFAULT_RESET_TIME,
};
