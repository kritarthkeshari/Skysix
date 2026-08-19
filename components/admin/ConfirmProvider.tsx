"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import Modal from "@/components/admin/Modal";

type ConfirmOptions = {
  title?: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
};

type ConfirmFn = (options: ConfirmOptions | string) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error("useConfirm must be used within ConfirmProvider");
  return ctx;
}

export default function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<(value: boolean) => void>(null);

  const confirm = useCallback<ConfirmFn>((options) => {
    const normalized = typeof options === "string" ? { message: options } : options;
    setState(normalized);
    return new Promise((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  function settle(result: boolean) {
    resolver.current?.(result);
    resolver.current = null;
    setState(null);
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {state && (
        <Modal title={state.title ?? "Confirm"} onClose={() => settle(false)} maxWidth="max-w-sm">
          <p className="text-sm text-gray-600 mb-6">{state.message}</p>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => settle(false)}
              className="px-4 py-2 rounded-full text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => settle(true)}
              className={`px-4 py-2 rounded-full text-sm font-medium text-white transition-colors ${
                state.danger ? "bg-red-500 hover:bg-red-600" : "bg-[#1b5cb8] hover:bg-[#3b82f6]"
              }`}
            >
              {state.confirmLabel ?? "OK"}
            </button>
          </div>
        </Modal>
      )}
    </ConfirmContext.Provider>
  );
}
