"use client";

import type { ChangeEvent } from "react";

interface ResetTimeFormProps {
  resetTime: string;
  onChange: (resetTime: string) => void;
}

export default function ResetTimeForm({ resetTime, onChange }: ResetTimeFormProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.value) {
      onChange(event.target.value);
    }
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <label htmlFor="reset-time" className="mb-2 block text-sm font-medium text-gray-700">
        日替わりTODOのリセット時刻
      </label>
      <input
        id="reset-time"
        type="time"
        value={resetTime}
        onChange={handleChange}
        className="rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
      />
      <p className="mt-2 text-xs text-gray-500">
        この時刻を過ぎると、完了済みの日替わりTODOが自動的に未完了へ戻ります。
      </p>
    </div>
  );
}
