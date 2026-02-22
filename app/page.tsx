"use client";

import { useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { MosqueWithStatus } from "@/lib/supabase";
import { STATIC_MOSQUES } from "@/lib/staticMosques";
import MosqueCardList from "@/components/MosqueCardList";
import AddMosqueModal from "@/components/AddMosqueModal";
import Footer from "@/components/Footer";
import { useToast } from "@/components/Toast";

// Build instant placeholder list from static data (no votes yet)
const PLACEHOLDER_MOSQUES: MosqueWithStatus[] = STATIC_MOSQUES.map((m) => ({
  ...m,
  created_at: "",
  confirms: 0,
  denies: 0,
  items: [],
  status: "no-data" as const,
}));

// Dynamic import for Map to avoid SSR issues with Leaflet
const Map = dynamic(() => import("@/components/Map"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-teal-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto"></div>
        <p className="mt-4 text-teal-700 font-medium">মানচিত্র লোড হচ্ছে...</p>
      </div>
    </div>
  ),
});

export default function HomePage() {
  const { showToast } = useToast();
  const [addMosqueMode, setAddMosqueMode] = useState(false);
  const [showAddMosqueModal, setShowAddMosqueModal] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const {
    data: mosques = PLACEHOLDER_MOSQUES,
    isFetching,
    error,
  } = useQuery<MosqueWithStatus[]>({
    queryKey: ["mosques"],
    queryFn: async () => {
      const response = await fetch("/api/mosques");
      if (!response.ok) throw new Error("Failed to fetch mosques");
      return response.json();
    },
    refetchInterval: 30000,
    placeholderData: keepPreviousData,
    staleTime: 15000,
  });

  // Filter mosques based on search and status
  const filteredMosques = useMemo(
    () =>
      mosques.filter((mosque) => {
        const matchesSearch =
          searchQuery === "" ||
          mosque.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (mosque.area &&
            mosque.area.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesStatus =
          statusFilter === "all" || mosque.status === statusFilter;
        return matchesSearch && matchesStatus;
      }),
    [mosques, searchQuery, statusFilter]
  );

  const confirmedCount = useMemo(
    () => mosques.filter((m) => m.status === "confirmed").length,
    [mosques]
  );
  const totalCount = mosques.length;

  const handleAddMosqueClick = () => {
    setAddMosqueMode(!addMosqueMode);
    if (addMosqueMode) setSelectedLocation(null);
  };

  const handleMapClickForMosque = (lat: number, lng: number) => {
    setSelectedLocation({ lat, lng });
    setShowAddMosqueModal(true);
    setAddMosqueMode(false);
  };

  const handleCloseModal = () => {
    setShowAddMosqueModal(false);
    setSelectedLocation(null);
    setAddMosqueMode(false);
  };

  const handleLocateMe = useCallback(() => {
    if (!navigator.geolocation) {
      showToast("আপনার ব্রাউজার লোকেশন সাপোর্ট করে না", "error");
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        setIsLocating(false);
        showToast("আপনার অবস্থান পাওয়া গেছে!", "success");
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          showToast("লোকেশন অনুমতি দেওয়া হয়নি", "warning");
        } else {
          showToast("অবস্থান নির্ণয় করতে সমস্যা হয়েছে", "error");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, [showToast]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/40 to-slate-50 flex flex-col">
      {/* ═══════════════════════ HEADER ═══════════════════════ */}
      <header className="bg-gradient-to-r from-teal-800 via-emerald-800 to-teal-900 text-white shadow-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 md:py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/15 backdrop-blur-sm rounded-full p-2 border border-white/25">
                <span className="text-2xl md:text-3xl">🕌</span>
              </div>
              <div>
                <h1 className="text-lg md:text-2xl lg:text-3xl font-bold tracking-tight leading-tight">
                  ইফতার ফাইন্ডার ময়মনসিংহ
                </h1>
                <p className="text-teal-200 text-[11px] md:text-sm mt-0.5 flex items-center gap-1">
                  <span>🌙</span>
                  <span>আজ কোথায় ইফতার দেওয়া হচ্ছে দেখুন</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Locate Me */}
              <button
                onClick={handleLocateMe}
                disabled={isLocating}
                className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white px-3 py-2 rounded-lg transition-all duration-200 font-medium border border-white/20 disabled:opacity-50 text-sm"
                title="আমার অবস্থান খুঁজুন"
              >
                {isLocating ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                ) : (
                  <span>📍</span>
                )}
                <span className="hidden md:inline">
                  {isLocating ? "খুঁজছে..." : "আমার অবস্থান"}
                </span>
              </button>

              {/* Add Mosque */}
              <button
                onClick={handleAddMosqueClick}
                className={`flex items-center gap-2 backdrop-blur-sm text-white px-3 md:px-4 py-2 rounded-lg transition-all duration-200 font-medium border text-sm ${
                  addMosqueMode
                    ? "bg-red-500/90 hover:bg-red-600/90 border-red-300/50"
                    : "bg-amber-500/25 hover:bg-amber-500/40 border-amber-400/40"
                }`}
              >
                <span>{addMosqueMode ? "❌" : "➕"}</span>
                <span className="hidden sm:inline">
                  {addMosqueMode ? "বাতিল" : "মসজিদ যোগ"}
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ═══════════════════════ STATS BAR ═══════════════════════ */}
      <div className="bg-white/90 backdrop-blur-sm border-b border-teal-100 shadow-sm">
        <div className="container mx-auto px-4 py-2.5">
          <div className="flex flex-wrap justify-center items-center gap-3 md:gap-6">
            <div className="flex items-center gap-2.5 bg-teal-50 px-3 md:px-4 py-2 rounded-xl border border-teal-200">
              <div className="flex items-center justify-center w-8 h-8 md:w-9 md:h-9 bg-teal-100 rounded-lg">
                <span className="text-lg">🕌</span>
              </div>
              <div>
                <p className="text-[10px] md:text-xs text-teal-500 font-medium">মোট মসজিদ</p>
                <p className="text-lg md:text-xl font-bold text-teal-900">{totalCount}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 bg-emerald-50 px-3 md:px-4 py-2 rounded-xl border border-emerald-200">
              <div className="flex items-center justify-center w-8 h-8 md:w-9 md:h-9 bg-emerald-100 rounded-lg">
                <span className="text-lg">✅</span>
              </div>
              <div>
                <p className="text-[10px] md:text-xs text-emerald-600 font-medium">নিশ্চিত ইফতার</p>
                <p className="text-lg md:text-xl font-bold text-emerald-700">{confirmedCount}</p>
              </div>
            </div>
            {/* Live sync indicator inline */}
            {isFetching && (
              <div className="flex items-center gap-1.5 text-xs text-teal-600 font-medium animate-pulse">
                <div className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
                আপডেট হচ্ছে...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ═══════════════════════ MAP ═══════════════════════ */}
      <div className="relative">
        <div className="h-[40vh] md:h-[45vh] lg:h-[50vh] relative">
          <Map
            mosques={mosques}
            onBoundsChange={() => {}} // bounds no longer used for fetching
            userLocation={userLocation}
            addMosqueMode={addMosqueMode}
            onAddMosque={handleMapClickForMosque}
          />

          {/* Error Overlay */}
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-[1000]">
              <div className="text-center p-8 bg-white rounded-2xl shadow-2xl border border-red-200 max-w-md">
                <span className="text-5xl mb-4 block">❌</span>
                <p className="text-red-600 text-xl font-bold mb-2">তথ্য লোড হয়নি</p>
                <p className="text-gray-500 text-sm mb-6">
                  ইন্টারনেট সংযোগ পরীক্ষা করুন
                </p>
                <button
                  onClick={() => window.location.reload()}
                  className="bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white font-bold px-8 py-3 rounded-xl shadow-lg transition-all"
                >
                  🔄 পুনরায় চেষ্টা করুন
                </button>
              </div>
            </div>
          )}

          {/* Desktop Legend */}
          <div className="hidden md:block absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm rounded-xl shadow-xl p-3.5 z-[1000] border border-teal-100">
            <h3 className="font-bold text-gray-700 mb-2.5 flex items-center gap-2 text-xs uppercase tracking-wide">
              <span>📊</span> লেজেন্ড
            </h3>
            <div className="space-y-1.5">
              {[
                { color: "bg-emerald-500", label: "নিশ্চিত ✅" },
                { color: "bg-amber-500", label: "যাচাই হয়নি ⚠️" },
                { color: "bg-red-500", label: "পাওয়া যায়নি ❌" },
                { color: "bg-gray-400", label: "তথ্য নেই" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <div className={`w-3 h-3 ${item.color} rounded-full border border-white shadow-sm`} />
                  <span className="text-xs text-gray-600">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Legend */}
        <div className="md:hidden bg-white/90 backdrop-blur-sm border-b border-teal-100">
          <div className="px-4 py-2">
            <div className="flex justify-center gap-4">
              {[
                { color: "bg-emerald-500", label: "নিশ্চিত" },
                { color: "bg-amber-500", label: "অনিশ্চিত" },
                { color: "bg-red-500", label: "নেই" },
                { color: "bg-gray-400", label: "তথ্য নেই" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-1">
                  <div className={`w-2.5 h-2.5 ${item.color} rounded-full`} />
                  <span className="text-[10px] text-gray-600 font-medium">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════ SEARCH & FILTER ═══════════════════════ */}
      <div className="bg-white/90 backdrop-blur-sm border-b border-teal-100 shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="মসজিদ বা এলাকার নাম খুঁজুন..."
                className="w-full pl-10 pr-4 py-2.5 border-2 border-teal-200 rounded-xl focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition-all text-sm bg-white"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Status Filter */}
            <div className="flex gap-2 flex-wrap sm:flex-nowrap">
              {[
                { value: "all", label: "সব", icon: "📋" },
                { value: "confirmed", label: "নিশ্চিত", icon: "✅" },
                { value: "uncertain", label: "অনিশ্চিত", icon: "⚠️" },
                { value: "denied", label: "নেই", icon: "❌" },
                { value: "no-data", label: "তথ্য নেই", icon: "❓" },
              ].map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setStatusFilter(filter.value)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 border ${
                    statusFilter === filter.value
                      ? "bg-teal-100 text-teal-800 border-teal-300 shadow-sm"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-teal-50 hover:border-teal-200"
                  }`}
                >
                  <span>{filter.icon}</span>
                  <span>{filter.label}</span>
                </button>
              ))}
            </div>
          </div>

          {(searchQuery || statusFilter !== "all") && (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs text-gray-500">
                {filteredMosques.length} টি মসজিদ পাওয়া গেছে
              </span>
              <button
                onClick={() => { setSearchQuery(""); setStatusFilter("all"); }}
                className="text-xs text-teal-600 hover:text-teal-700 font-medium underline"
              >
                ফিল্টার মুছুন
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ═══════════════════════ CARD LIST ═══════════════════════ */}
      <div className="flex-1">
        <MosqueCardList mosques={filteredMosques} />
      </div>

      <Footer />

      {/* Add Mosque Modal */}
      {showAddMosqueModal && selectedLocation && (
        <AddMosqueModal
          isOpen={showAddMosqueModal}
          onClose={handleCloseModal}
          latitude={selectedLocation.lat}
          longitude={selectedLocation.lng}
        />
      )}

      {/* Add Mosque Mode Banner */}
      {addMosqueMode && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[9999] animate-bounce pointer-events-none">
          <div className="bg-gradient-to-r from-teal-600 to-emerald-600 text-white px-6 py-3 rounded-full shadow-2xl border-2 border-white">
            <p className="font-bold text-sm md:text-base flex items-center gap-2">
              <span className="text-xl">👆</span>
              <span>মানচিত্রে ক্লিক করে মসজিদের অবস্থান নির্বাচন করুন</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
