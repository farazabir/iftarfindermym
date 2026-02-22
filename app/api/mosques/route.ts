import { NextRequest, NextResponse } from "next/server";
import { supabase, MosqueWithStatus } from "@/lib/supabase";
import { calculateMosqueStatus, getTodayDate } from "@/lib/utils";
import { STATIC_MOSQUES } from "@/lib/staticMosques";

// Always run on the server — never statically cached at build time
export const dynamic = "force-dynamic";

// Seed static mosques once per server process lifetime
let seeded = false;
async function ensureStaticMosquesSeeded() {
  if (seeded) return;
  seeded = true; // optimistic — prevents parallel seeding calls
  try {
    const rows = STATIC_MOSQUES.map((m) => ({
      id: m.id,
      name: m.name,
      latitude: m.latitude,
      longitude: m.longitude,
      area: m.area,
    }));
    const { error } = await supabase
      .from("mosques")
      .upsert(rows, { onConflict: "id", ignoreDuplicates: true });
    if (error) {
      console.error("Failed to seed static mosques:", error);
      seeded = false; // allow retry
    }
  } catch (e) {
    console.error("Unexpected error seeding mosques:", e);
    seeded = false;
  }
}

export async function GET(request: NextRequest) {
  try {
    // Ensure static mosque rows exist in DB so votes/reports FK works
    ensureStaticMosquesSeeded(); // fire-and-forget (non-blocking)

    const today = getTodayDate();

    // Fetch votes and iftar reports in parallel — no need to fetch mosques from DB
    const [votesResult, reportsResult] = await Promise.all([
      supabase
        .from("votes")
        .select("mosque_id, vote_type")
        .eq("vote_date", today),
      supabase
        .from("iftar_reports")
        .select("mosque_id, items")
        .eq("report_date", today),
    ]);

    // Build vote maps keyed by mosque_id
    const voteMap = new Map<string, { confirms: number; denies: number }>();
    for (const vote of votesResult.data ?? []) {
      const entry = voteMap.get(vote.mosque_id) ?? { confirms: 0, denies: 0 };
      if (vote.vote_type === "confirm") entry.confirms++;
      else entry.denies++;
      voteMap.set(vote.mosque_id, entry);
    }

    // Build items map keyed by mosque_id (latest report wins)
    const itemsMap = new Map<string, string[]>();
    for (const report of reportsResult.data ?? []) {
      itemsMap.set(report.mosque_id, report.items);
    }

    // Fetch user-added mosques from DB (not in static list)
    const staticIds = new Set(STATIC_MOSQUES.map((m) => m.id));
    const { data: dbMosques } = await supabase
      .from("mosques")
      .select("id, name, latitude, longitude, area, created_at")
      .limit(500);

    // Merge: static list first, then any DB mosques not in static list
    const allMosques = [
      ...STATIC_MOSQUES,
      ...(dbMosques ?? []).filter((m) => !staticIds.has(m.id)),
    ];

    // Build full MosqueWithStatus list
    const result: MosqueWithStatus[] = allMosques.map((mosque) => {
      const votes = voteMap.get(mosque.id) ?? { confirms: 0, denies: 0 };
      const items = itemsMap.get(mosque.id) ?? [];
      const status = calculateMosqueStatus(votes.confirms, votes.denies);
      return {
        ...mosque,
        created_at: "",
        confirms: votes.confirms,
        denies: votes.denies,
        items,
        status,
      };
    });

    // Sort: confirmed first, then by total votes desc
    result.sort((a, b) => {
      const statusOrder: Record<string, number> = {
        confirmed: 0,
        uncertain: 1,
        denied: 2,
        "no-data": 3,
      };
      const sDiff = (statusOrder[a.status] ?? 3) - (statusOrder[b.status] ?? 3);
      if (sDiff !== 0) return sDiff;
      return b.confirms + b.denies - (a.confirms + a.denies);
    });

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "public, s-maxage=10, stale-while-revalidate=30",
      },
    });
  } catch (error) {
    console.error("Error fetching mosques:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
