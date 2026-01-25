"use client";

import { useState, useRef, useEffect } from "react";
import RotateClockwiseIcon from "@/images/RotateClockwiseIcon";

interface DialInputProps {
  value: string; // numeric string (yen) — may be formatted (commas, currency symbol)
  onChange: (v: string) => void;
  min?: number;
  max?: number;
}

export default function DialInput({ value, onChange, min = 0, max = 9999999 }: DialInputProps) {
  const parseToNumber = (v: string) => {
    if (!v && v !== "0") return 0;
    // strip commas and non-numeric characters (like currency symbols)
    const cleaned = String(v).replace(/,/g, "").replace(/[^0-9.-]/g, "");
    if (cleaned === "") return 0;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : 0;
  };

  const parsed = Math.max(min, Math.min(max, Math.floor(parseToNumber(value || "0"))));
  const [amount, setAmount] = useState<number>(parsed);
  const [rotation, setRotation] = useState(0);
  const dragging = useRef(false);
  const startX = useRef(0);
  const startAmount = useRef(0);
  const lastCommittedValue = useRef<string>(value);

  useEffect(() => {
    // Only sync when value changes externally (not from our own commit)
    if (value !== lastCommittedValue.current) {
      const n = Math.max(min, Math.min(max, Math.floor(parseToNumber(value || "0"))));
      setAmount(n);
      lastCommittedValue.current = value;
    }
  }, [value, min, max]);

  const commit = (next: number) => {
    const clamped = Math.max(min, Math.min(max, Math.floor(next)));
    const newValue = String(clamped);
    setAmount(clamped);
    lastCommittedValue.current = newValue;
    onChange(newValue);
  };

  const handleRotate = (direction: number) => {
    commit(amount + direction * 1); // 1 yen step
    setRotation((r) => r + direction * 15);
  };

  const onMouseDown = (e: React.MouseEvent) => {
    dragging.current = true;
    startX.current = e.clientX;
    startAmount.current = amount;
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!dragging.current) return;
    const dx = e.clientX - startX.current;
    // 2px -> 1 yen
    const delta = Math.round(dx / 2);
    const next = startAmount.current + delta;
    setAmount(Math.max(min, Math.min(max, next)));
    setRotation(delta * 5);
  };

  const onMouseUp = () => {
    if (!dragging.current) return;
    dragging.current = false;
    commit(amount);
    setRotation(0);
    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", onMouseUp);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    dragging.current = true;
    startX.current = e.touches[0].clientX;
    startAmount.current = amount;
    window.addEventListener("touchmove", onTouchMove);
    window.addEventListener("touchend", onTouchEnd);
  };

  const onTouchMove = (e: TouchEvent) => {
    if (!dragging.current) return;
    const dx = e.touches[0].clientX - startX.current;
    const delta = Math.round(dx / 2);
    const next = startAmount.current + delta;
    setAmount(Math.max(min, Math.min(max, next)));
    setRotation(delta * 5);
  };

  const onTouchEnd = () => {
    if (!dragging.current) return;
    dragging.current = false;
    commit(amount);
    setRotation(0);
    window.removeEventListener("touchmove", onTouchMove);
    window.removeEventListener("touchend", onTouchEnd);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // allow empty or numeric
    const raw = e.target.value.replace(/,/g, "");
    if (raw === "") {
      lastCommittedValue.current = "";
      onChange("");
      setAmount(0);
      return;
    }
    const num = Number(raw);
    if (!Number.isFinite(num)) return;
    commit(Math.floor(num));
  };

  return (
    <div className="text-center">
      <div className="mb-4">
        <div className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          ¥{amount.toLocaleString()}
        </div>
      </div>

      <div className="flex justify-center items-center gap-4 mb-4">
        <button
          type="button"
          onClick={() => handleRotate(-1)}
          className="w-12 h-12 rounded-full bg-gradient-to-br from-red-400 to-pink-500 text-white shadow-md hover:scale-105 transition-transform flex items-center justify-center"
          aria-label="decrease"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M18 15l-6-6-6 6" />
          </svg>
        </button>

        <div
          role="slider"
          aria-valuenow={amount}
          aria-valuemin={min}
          aria-valuemax={max}
          tabIndex={0}
          onMouseDown={onMouseDown}
          onTouchStart={onTouchStart}
          className="relative w-48 h-48 rounded-full bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shadow-2xl flex items-center justify-center cursor-grab"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          <div className="w-40 h-40 rounded-full bg-white flex items-center justify-center select-none">
            <RotateClockwiseIcon size={40} className="text-purple-600" />
          </div>
          <div className="absolute top-2 left-1/2 w-2 h-6 bg-white rounded-full -translate-x-1/2" />
        </div>

        <button
          type="button"
          onClick={() => handleRotate(1)}
          className="w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 text-white shadow-md hover:scale-105 transition-transform flex items-center justify-center"
          aria-label="increase"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </div>

      <div className="mt-2">
        <input
          type="text"
          inputMode="numeric"
          value={value}
          onChange={handleInputChange}
          className="glass-input w-40 mx-auto text-center"
          placeholder="0"
        />
      </div>
    </div>
  );
}
