"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const pathname = usePathname();
  const isSettings = pathname === "/settings";

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-gray-900">
          Todo
        </Link>
        <Link
          href={isSettings ? "/" : "/settings"}
          className="text-sm text-gray-600 hover:text-gray-900"
        >
          {isSettings ? "← 戻る" : "設定"}
        </Link>
      </div>
    </header>
  );
}
