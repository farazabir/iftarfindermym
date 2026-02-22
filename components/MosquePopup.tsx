"use client";

import { useState } from "react";
import { MosqueWithStatus } from "@/lib/supabase";
import { getDeviceId } from "@/lib/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "./Toast";
import IftarItemsPanel from "./IftarItemsPanel";

interface MosquePopupProps {
  mosque: MosqueWithStatus;
}

export default function MosquePopup({ mosque }: MosquePopupProps) {
  const [showItemsPanel, setShowItemsPanel] = useState(false);
  const [voteSuccess, setVoteSuccess] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const voteMutation = useMutation({
    mutationFn: async (voteType: "confirm" | "deny") => {
      const deviceId = getDeviceId();
      const response = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mosqueId: mosque.id,
          voteType,
          deviceId,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to vote");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mosques"] });
      setVoteSuccess("ভোট সফল হয়েছে! ধন্যবাদ।");
      showToast("ভোট সফল হয়েছে! ধন্যবাদ।", "success");
      setTimeout(() => setVoteSuccess(null), 3000);
    },
    onError: (error: Error) => {
      showToast(error.message, "error");
    },
  });

  const handleVote = (voteType: "confirm" | "deny") => {
    voteMutation.mutate(voteType);
  };

  const getStatusBadge = () => {
    const badges = {
      confirmed: {
        text: "নিশ্চিত ইফতার ✅",
        color: "bg-emerald-100 text-emerald-800 border-emerald-300",
      },
      uncertain: {
        text: "যাচাই হয়নি ⚠️",
        color: "bg-amber-100 text-amber-800 border-amber-300",
      },
      denied: {
        text: "পাওয়া যায়নি ❌",
        color: "bg-red-100 text-red-800 border-red-300",
      },
      "no-data": {
        text: "তথ্য নেই",
        color: "bg-gray-100 text-gray-800 border-gray-300",
      },
    };

    const badge = badges[mosque.status];
    return (
      <span
        className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-bold border-2 shadow-sm ${badge.color}`}
      >
        {badge.text}
      </span>
    );
  };

  if (showItemsPanel) {
    return (
      <IftarItemsPanel
        mosque={mosque}
        onClose={() => setShowItemsPanel(false)}
        onSuccess={() => {
          setShowItemsPanel(false);
          queryClient.invalidateQueries({ queryKey: ["mosques"] });
        }}
      />
    );
  }

  return (
    <div className="p-0 min-w-[300px]">
      <div className="bg-gradient-to-br from-indigo-800 to-purple-800 text-white p-4 rounded-t-lg">
        <h3 className="text-xl font-bold mb-1">{mosque.name}</h3>
        {mosque.area && (
          <div className="flex items-center gap-1.5 text-indigo-200">
            <span className="text-sm">📍</span>
            <p className="text-sm">{mosque.area}</p>
          </div>
        )}
      </div>

      <div className="p-4">
        <div className="mb-4 flex justify-center">{getStatusBadge()}</div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-emerald-600">
              {mosque.confirms}
            </div>
            <div className="text-xs text-emerald-700 font-medium mt-1">
              ✅ নিশ্চিত
            </div>
          </div>
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
            <div className="text-2xl font-bold text-red-600">
              {mosque.denies}
            </div>
            <div className="text-xs text-red-700 font-medium mt-1">
              ❌ অস্বীকার
            </div>
          </div>
        </div>

        {mosque.items && mosque.items.length > 0 && (
          <div className="mb-4 p-4 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border border-amber-200 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg">🍽️</span>
              <p className="text-sm font-bold text-amber-900">
                আজকের ইফতার আইটেম
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {mosque.items.map((item, index) => (
                <span
                  key={index}
                  className="px-3 py-1.5 bg-white text-amber-800 rounded-lg text-sm font-medium border border-amber-300 shadow-sm"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}

        {voteSuccess && (
          <div className="mb-4 p-3 bg-emerald-100 border border-emerald-400 rounded-lg text-sm text-emerald-800 font-medium flex items-center gap-2">
            <span className="text-lg">✅</span>
            <span>{voteSuccess}</span>
          </div>
        )}

        <div className="space-y-2.5 mb-3">
          <button
            onClick={() => handleVote("confirm")}
            disabled={voteMutation.isPending}
            className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-bold py-3 px-4 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
          >
            <span className="flex items-center justify-center gap-2">
              <span className="text-lg">✅</span>
              <span>আজ ইফতার দেওয়া হচ্ছে</span>
            </span>
          </button>
          <button
            onClick={() => handleVote("deny")}
            disabled={voteMutation.isPending}
            className="w-full bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-bold py-3 px-4 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
          >
            <span className="flex items-center justify-center gap-2">
              <span className="text-lg">❌</span>
              <span>আজ দেওয়া হচ্ছে না</span>
            </span>
          </button>
        </div>

        <button
          onClick={() => setShowItemsPanel(true)}
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-3 px-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
        >
          <span className="flex items-center justify-center gap-2">
            <span className="text-lg">➕</span>
            <span>ইফতারের আইটেম যোগ করুন</span>
          </span>
        </button>

        <div className="mt-4 pt-3 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-500 flex items-center justify-center gap-1.5">
            <span>🕐</span>
            <span>আজকের তথ্য • {new Date().toLocaleDateString("bn-BD")}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
