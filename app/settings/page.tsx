"use client";

import { useSettings } from "@/hooks/useSettings";
import ResetTimeForm from "@/components/ResetTimeForm";

export default function SettingsPage() {
  const { settings, isLoaded, updateResetTime } = useSettings();

  if (!isLoaded) {
    return <p className="text-sm text-gray-400">読み込み中...</p>;
  }

  return (
    <div>
      <h1 className="mb-4 text-lg font-bold text-gray-900">設定</h1>
      <ResetTimeForm resetTime={settings.resetTime} onChange={updateResetTime} />
    </div>
  );
}
