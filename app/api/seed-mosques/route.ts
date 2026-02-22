import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { STATIC_MOSQUES } from "@/lib/staticMosques";

export const dynamic = "force-dynamic";

/**
 * GET /api/seed-mosques
 * Upserts all static mosques into the DB so that votes/reports
 * can reference them via the mosque_id foreign key.
 * Safe to call multiple times — uses upsert with onConflict: 'id'.
 */
export async function GET() {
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
      console.error("Seed error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      seeded: rows.length,
      message: `${rows.length} mosques upserted successfully`,
    });
  } catch (err) {
    console.error("Unexpected seed error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
