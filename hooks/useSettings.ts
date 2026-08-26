"use client";

import { useEffect, useState } from "react";
import { readFromStorage, writeToStorage } from "@/lib/storage";
import { DEFAULT_SETTINGS, SETTINGS_STORAGE_KEY } from "@/lib/constants";
import type { Settings } from "@/lib/types";

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // SSR時のデフォルト値とlocalStorageの実データを同期させるための、
    // マウント時1回限りの意図的な読み込み(ハイドレーション不整合を避けるため)。
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSettings(readFromStorage(SETTINGS_STORAGE_KEY, DEFAULT_SETTINGS));
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    writeToStorage(SETTINGS_STORAGE_KEY, settings);
  }, [settings, isLoaded]);

  function updateResetTime(resetTime: string) {
    setSettings((prev) => ({ ...prev, resetTime }));
  }

  return { settings, isLoaded, updateResetTime };
}
