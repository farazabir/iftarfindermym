"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "./Toast";

interface AddMosqueModalProps {
  isOpen: boolean;
  onClose: () => void;
  latitude: number;
  longitude: number;
}

export default function AddMosqueModal({
  isOpen,
  onClose,
  latitude,
  longitude,
}: AddMosqueModalProps) {
  const [mosqueName, setMosqueName] = useState("");
  const [area, setArea] = useState("");
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const addMosqueMutation = useMutation({
    mutationFn: async (data: {
      name: string;
      area: string;
      latitude: number;
      longitude: number;
    }) => {
      const response = await fetch("/api/add-mosque", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to add mosque");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mosques"] });
      setMosqueName("");
      setArea("");
      onClose();
      showToast("মসজিদ সফলভাবে যোগ করা হয়েছে!", "success");
    },
    onError: (error: Error) => {
      showToast(error.message, "error");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!mosqueName.trim()) {
      showToast("মসজিদের নাম লিখুন", "warning");
      return;
    }

    addMosqueMutation.mutate({
      name: mosqueName.trim(),
      area: area.trim() || "ময়মনসিংহ",
      latitude,
      longitude,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[10000] p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-scale-in">
        <div className="bg-gradient-to-br from-indigo-700 to-purple-700 text-white p-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">🕌</span>
            <h2 className="text-2xl font-bold">নতুন মসজিদ যোগ করুন</h2>
          </div>
          <p className="text-indigo-200 text-sm">মানচিত্রে নির্বাচিত স্থান</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
            <p className="text-xs text-indigo-500 mb-2 font-medium">
              নির্বাচিত অবস্থান:
            </p>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-lg">📍</span>
              <span className="text-indigo-700 font-mono">
                {latitude.toFixed(6)}, {longitude.toFixed(6)}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              মসজিদের নাম <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={mosqueName}
              onChange={(e) => setMosqueName(e.target.value)}
              placeholder="যেমন: কেন্দ্রীয় জামে মসজিদ"
              className="w-full px-4 py-3 border-2 border-indigo-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              এলাকার নাম
            </label>
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="যেমন: শহর, কাচারী, চরপাড়া"
              className="w-full px-4 py-3 border-2 border-indigo-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={addMosqueMutation.isPending}
              className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-3.5 px-4 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              {addMosqueMutation.isPending ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span>যোগ করা হচ্ছে...</span>
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <span>✅</span>
                  <span>মসজিদ যোগ করুন</span>
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={addMosqueMutation.isPending}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3.5 px-4 rounded-xl transition-all duration-200 disabled:opacity-50 shadow-md hover:shadow-lg"
            >
              বাতিল করুন
            </button>
          </div>

          <div className="pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center flex items-center justify-center gap-1.5">
              <span>💡</span>
              <span>মানচিত্রে ক্লিক করে সঠিক অবস্থান নির্বাচন করেছেন</span>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
