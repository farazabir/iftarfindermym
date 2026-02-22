"use client";

import { useState } from "react";
import { MosqueWithStatus } from "@/lib/supabase";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { getDeviceId } from "@/lib/utils";
import { useToast } from "./Toast";
import IftarItemsPanel from "./IftarItemsPanel";

interface MosqueCardListProps {
  mosques: MosqueWithStatus[];
}

const STATUS_CONFIG = {
  confirmed: {
    label: "ইফতার আছে ✓",
    cardBg: "bg-gradient-to-br from-emerald-50 to-white",
    topBar: "bg-emerald-500",
    badge: "bg-emerald-600 text-white",
    dot: "bg-emerald-400 animate-pulse",
    bar: "bg-emerald-500",
    barBg: "bg-emerald-100",
    border: "border-emerald-200",
    votesBg: "bg-emerald-50 border border-emerald-100",
  },
  uncertain: {
    label: "অনিশ্চিত ⚠",
    cardBg: "bg-gradient-to-br from-amber-50 to-white",
    topBar: "bg-amber-400",
    badge: "bg-amber-500 text-white",
    dot: "bg-amber-400 animate-pulse",
    bar: "bg-amber-400",
    barBg: "bg-amber-100",
    border: "border-amber-200",
    votesBg: "bg-amber-50 border border-amber-100",
  },
  denied: {
    label: "ইফতার নেই ✕",
    cardBg: "bg-gradient-to-br from-red-50 to-white",
    topBar: "bg-red-500",
    badge: "bg-red-600 text-white",
    dot: "bg-red-500",
    bar: "bg-red-500",
    barBg: "bg-red-100",
    border: "border-red-200",
    votesBg: "bg-red-50 border border-red-100",
  },
  "no-data": {
    label: "তথ্য নেই",
    cardBg: "bg-white",
    topBar: "bg-gray-300",
    badge: "bg-gray-500 text-white",
    dot: "bg-gray-400",
    bar: "bg-gray-300",
    barBg: "bg-gray-100",
    border: "border-gray-200",
    votesBg: "bg-gray-50 border border-gray-100",
  },
} as const;

export default function MosqueCardList({ mosques }: MosqueCardListProps) {
  const [selectedMosque, setSelectedMosque] = useState<MosqueWithStatus | null>(null);
  const [votedMosques, setVotedMosques] = useState<Record<string, "confirm" | "deny">>({});
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const voteMutation = useMutation({
    mutationFn: async ({
      mosqueId,
      voteType,
    }: {
      mosqueId: string;
      voteType: "confirm" | "deny";
    }) => {
      const deviceId = getDeviceId();
      const response = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mosqueId, voteType, deviceId }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "ভোট দিতে সমস্যা হয়েছে");
      }
      return response.json();
    },
    onMutate: async ({ mosqueId, voteType }) => {
      await queryClient.cancelQueries({ queryKey: ["mosques"] });
      const previous = queryClient.getQueryData<MosqueWithStatus[]>(["mosques"]);
      queryClient.setQueryData<MosqueWithStatus[]>(["mosques"], (old) => {
        if (!old) return old;
        return old.map((m) => {
          if (m.id !== mosqueId) return m;
          const prevVote = votedMosques[mosqueId];
          let confirms = m.confirms;
          let denies = m.denies;
          if (prevVote === "confirm") confirms = Math.max(0, confirms - 1);
          if (prevVote === "deny") denies = Math.max(0, denies - 1);
          if (voteType === "confirm") confirms += 1;
          else denies += 1;
          const total = confirms + denies;
          let status: MosqueWithStatus["status"] = "no-data";
          if (total > 0) {
            const ratio = confirms / total;
            if (confirms >= 3 && ratio >= 0.6) status = "confirmed";
            else if (denies >= 3 && ratio <= 0.4) status = "denied";
            else status = "uncertain";
          }
          return { ...m, confirms, denies, status };
        });
      });
      setVotedMosques((prev) => ({ ...prev, [mosqueId]: voteType }));
      return { previous };
    },
    onSuccess: (_, { voteType }) => {
      showToast(
        voteType === "confirm" ? "✅ ভোট দেওয়া হয়েছে — ইফতার আছে!" : "❌ ভোট দেওয়া হয়েছে — ইফতার নেই",
        "success"
      );
      queryClient.invalidateQueries({ queryKey: ["mosques"] });
    },
    onError: (error: Error, _, context) => {
      if (context?.previous) queryClient.setQueryData(["mosques"], context.previous);
      showToast(error.message, "error");
    },
  });

  const handleVote = (mosqueId: string, voteType: "confirm" | "deny") => {
    voteMutation.mutate({ mosqueId, voteType });
  };

  const sortedMosques = [...mosques].sort((a, b) => {
    const order: Record<string, number> = { confirmed: 0, uncertain: 1, denied: 2, "no-data": 3 };
    const diff = (order[a.status] ?? 3) - (order[b.status] ?? 3);
    if (diff !== 0) return diff;
    return b.confirms + b.denies - (a.confirms + a.denies);
  });

  const pendingId = voteMutation.isPending ? (voteMutation.variables as any)?.mosqueId : null;

  return (
    <>
      <section className="py-6 md:py-10">
        <div className="container mx-auto px-4 max-w-6xl">

          {/* Section Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1.5 h-10 rounded-full bg-gradient-to-b from-teal-500 to-emerald-600" />
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900 leading-tight">
                মসজিদের তালিকা
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {mosques.length} টি মসজিদ • ভোটের ভিত্তিতে সাজানো
              </p>
            </div>
          </div>

          {/* Cards Grid */}
          {sortedMosques.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {sortedMosques.map((mosque, index) => {
                const cfg = STATUS_CONFIG[mosque.status] ?? STATUS_CONFIG["no-data"];
                const totalVotes = mosque.confirms + mosque.denies;
                const confirmPct = totalVotes > 0 ? Math.round((mosque.confirms / totalVotes) * 100) : 0;
                const isVoting = pendingId === mosque.id;
                const myVote = votedMosques[mosque.id];
                const isTop3Confirmed = index < 3 && mosque.status === "confirmed";
                const ranks = ["🥇 শীর্ষ ১", "🥈 শীর্ষ ২", "🥉 শীর্ষ ৩"];

                return (
                  <div
                    key={mosque.id}
                    className={`${cfg.cardBg} rounded-2xl border ${cfg.border} shadow hover:shadow-lg hover:-translate-y-1 transition-all duration-200 flex flex-col overflow-hidden`}
                  >
                    {/* Coloured top bar */}
                    <div className={`h-1.5 w-full ${cfg.topBar}`} />

                    <div className="p-5 flex flex-col flex-1 gap-4">

                      {/* Name + Status Badge */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          {isTop3Confirmed && (
                            <span className="inline-block mb-1.5 text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full border border-emerald-300">
                              {ranks[index]}
                            </span>
                          )}
                          <h3 className="text-base font-extrabold text-gray-900 leading-snug">
                            {mosque.name}
                          </h3>
                          {mosque.area && (
                            <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                              <svg className="w-3.5 h-3.5 flex-shrink-0 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                              </svg>
                              <span className="truncate">{mosque.area}</span>
                            </p>
                          )}
                        </div>
                        <span className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-bold ${cfg.badge} shadow-sm whitespace-nowrap`}>
                          {cfg.label}
                        </span>
                      </div>

                      {/* Vote Stats */}
                      <div className={`rounded-xl p-3.5 ${cfg.votesBg}`}>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-bold text-emerald-700">
                            ✓ {mosque.confirms} জন আছে বলেছেন
                          </span>
                          <span className="text-sm font-bold text-red-600">
                            ✕ {mosque.denies} জন নেই
                          </span>
                        </div>
                        <div className={`h-2.5 ${cfg.barBg} rounded-full overflow-hidden`}>
                          {totalVotes > 0 ? (
                            <div
                              className={`h-full ${cfg.bar} rounded-full transition-all duration-500`}
                              style={{ width: `${confirmPct}%` }}
                            />
                          ) : (
                            <div className="h-full bg-gray-200 rounded-full" />
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-1.5 text-center font-medium">
                          {totalVotes > 0
                            ? `মোট ${totalVotes} ভোট — ${confirmPct}% ইফতার আছে`
                            : "এখনো কোনো ভোট নেই"}
                        </p>
                      </div>

                      {/* Iftar items chips */}
                      {mosque.items && mosque.items.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {mosque.items.map((item, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1 bg-amber-100 border border-amber-200 text-amber-900 rounded-full text-xs font-semibold"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Vote buttons */}
                      <div className="flex gap-2.5 mt-auto pt-1">
                        <button
                          onClick={() => handleVote(mosque.id, "confirm")}
                          disabled={isVoting}
                          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-base font-bold transition-all duration-150 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed
                            ${myVote === "confirm"
                              ? "bg-emerald-600 text-white shadow-lg shadow-emerald-200 ring-2 ring-emerald-400 ring-offset-1"
                              : "bg-white text-emerald-700 border-2 border-emerald-400 hover:bg-emerald-50"
                            }`}
                        >
                          {isVoting ? (
                            <span className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <>✓ আছে</>
                          )}
                        </button>

                        <button
                          onClick={() => handleVote(mosque.id, "deny")}
                          disabled={isVoting}
                          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-base font-bold transition-all duration-150 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed
                            ${myVote === "deny"
                              ? "bg-red-600 text-white shadow-lg shadow-red-200 ring-2 ring-red-400 ring-offset-1"
                              : "bg-white text-red-600 border-2 border-red-400 hover:bg-red-50"
                            }`}
                        >
                          {isVoting ? (
                            <span className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <>✕ নেই</>
                          )}
                        </button>

                        <button
                          onClick={() => setSelectedMosque(mosque)}
                          title="ইফতার মেনু যোগ করুন"
                          className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl font-bold bg-white text-teal-700 border-2 border-teal-400 hover:bg-teal-50 transition-all duration-150 active:scale-95"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                          </svg>
                        </button>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow p-16 text-center border border-gray-100">
              <span className="text-6xl mb-5 block">🕌</span>
              <h3 className="text-xl font-extrabold text-gray-700 mb-2">কোনো মসজিদ পাওয়া যায়নি</h3>
              <p className="text-base text-gray-400">ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।</p>
            </div>
          )}
        </div>
      </section>

      {/* Iftar Items Modal */}
      {selectedMosque && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <IftarItemsPanel
              mosque={selectedMosque}
              onClose={() => setSelectedMosque(null)}
              onSuccess={() => {
                setSelectedMosque(null);
                queryClient.invalidateQueries({ queryKey: ["mosques"] });
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
