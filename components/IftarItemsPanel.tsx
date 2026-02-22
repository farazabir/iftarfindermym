"use client";

import { useState } from "react";
import { MosqueWithStatus } from "@/lib/supabase";
import { IFTAR_ITEMS, getDeviceId } from "@/lib/utils";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "./Toast";

interface IftarItemsPanelProps {
  mosque: MosqueWithStatus;
  onClose: () => void;
  onSuccess: () => void;
}

export default function IftarItemsPanel({
  mosque,
  onClose,
  onSuccess,
}: IftarItemsPanelProps) {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const { showToast } = useToast();

  const reportMutation = useMutation({
    mutationFn: async (items: string[]) => {
      const deviceId = getDeviceId();
      const response = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mosqueId: mosque.id, items, deviceId }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to submit report");
      }
      return response.json();
    },
    onSuccess: () => {
      showToast("ইফতার আইটেম সফলভাবে যোগ করা হয়েছে!", "success");
      onSuccess();
    },
    onError: (error: Error) => {
      showToast(error.message, "error");
    },
  });

  const toggleItem = (item: string) => {
    setSelectedItems((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSubmit = () => {
    if (selectedItems.length === 0) {
      showToast("অন্তত একটি আইটেম নির্বাচন করুন", "warning");
      return;
    }
    reportMutation.mutate(selectedItems);
  };

  return (
    <div className="min-w-[300px] max-w-[420px] bg-white rounded-2xl overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="bg-emerald-600 px-5 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-white tracking-tight">
              ইফতার আইটেম যোগ করুন
            </h3>
            <p className="text-emerald-100 text-sm mt-0.5 font-medium truncate max-w-[240px]">
              {mosque.name}
            </p>
          </div>
          <div className="bg-white/20 rounded-xl p-2">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </div>
        </div>
      </div>

      <div className="p-5">
        {/* Instruction */}
        <p className="text-sm font-semibold text-gray-500 mb-4 uppercase tracking-wide">
          আজকের ইফতার আইটেম নির্বাচন করুন
        </p>

        {/* Items grid */}
        <div className="grid grid-cols-2 gap-2 mb-5 max-h-72 overflow-y-auto pr-1">
          {IFTAR_ITEMS.map((item) => {
            const selected = selectedItems.includes(item);
            return (
              <button
                key={item}
                onClick={() => toggleItem(item)}
                className={`flex items-center gap-2.5 px-3 py-3 rounded-xl border-2 text-left transition-all duration-150 active:scale-95 ${
                  selected
                    ? "border-emerald-500 bg-emerald-50 shadow-sm"
                    : "border-gray-200 bg-gray-50 hover:border-emerald-300 hover:bg-emerald-50/40"
                }`}
              >
                {/* Checkbox visual */}
                <span
                  className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                    selected
                      ? "bg-emerald-500 border-emerald-500"
                      : "bg-white border-gray-300"
                  }`}
                >
                  {selected && (
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </span>
                <span className={`text-sm font-bold leading-tight ${selected ? "text-emerald-800" : "text-gray-700"}`}>
                  {item}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected count chip */}
        {selectedItems.length > 0 && (
          <div className="flex items-center gap-2 mb-4 px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-xl">
            <span className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </span>
            <span className="text-sm font-bold text-emerald-800">
              {selectedItems.length} টি আইটেম নির্বাচিত
            </span>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={reportMutation.isPending}
            className="flex-1 py-3 px-4 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-bold text-sm hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            বাতিল
          </button>
          <button
            onClick={handleSubmit}
            disabled={reportMutation.isPending || selectedItems.length === 0}
            className="flex-2 flex-grow py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-md flex items-center justify-center gap-2"
          >
            {reportMutation.isPending ? (
              <>
                <svg className="animate-spin w-4 h-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                জমা হচ্ছে...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
                জমা দিন
              </>
            )}
          </button>
        </div>

        {/* Note */}
        <p className="mt-4 text-xs text-gray-400 text-center font-medium">
          আপনি প্রতিদিন একবার রিপোর্ট করতে পারবেন
        </p>
      </div>
    </div>
  );
}
