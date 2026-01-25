"use client";

import { useEffect } from "react";

interface SuccessSnackbarProps {
  open: boolean;
  title?: string;
  message?: string | null;
  duration?: number; // ms
  onClose: () => void;
}

export default function SuccessSnackbar({ open, title = "Success", message = "", duration = 4000, onClose }: SuccessSnackbarProps) {
  useEffect(() => {
    if (!open) return;
    const id = setTimeout(() => onClose(), duration);
    return () => clearTimeout(id);
  }, [open, duration, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 flex items-start justify-end p-4">
      <div className="pointer-events-auto w-full max-w-sm">
        <div className="rounded-lg shadow-lg bg-green-600 text-white p-4 flex items-start gap-3">
          <svg className="w-6 h-6 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
          </svg>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-4">
              <div className="font-semibold">{title}</div>
              <button onClick={onClose} aria-label="Close" className="text-white/90 hover:text-white p-1 rounded">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="text-sm mt-1 break-words">{message}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
