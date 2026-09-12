"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { apiFetch } from "@/lib/api/client";

interface NotificationItem {
  id: string;
  message: string;
  href: string;
}

const POLL_MS = 60_000;

export default function NotificationsBell() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    function load() {
      apiFetch<{ items: NotificationItem[] }>("/api/admin/notifications").then((data) => {
        if (!cancelled) setItems(data.items);
      });
    }
    load();
    const interval = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications${items.length > 0 ? ` (${items.length})` : ""}`}
        className="relative p-2 rounded-full text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors"
      >
        <Bell size={20} strokeWidth={1.75} />
        {items.length > 0 && (
          <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-medium flex items-center justify-center">
            {items.length > 9 ? "9+" : items.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-lg border border-gray-100 py-2 z-50">
          <div className="px-4 py-2 text-xs font-medium text-gray-400">Notifications</div>
          {items.length === 0 ? (
            <p className="px-4 py-4 text-sm text-gray-400">You&apos;re all caught up.</p>
          ) : (
            <div className="flex flex-col">
              {items.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  {item.message}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
