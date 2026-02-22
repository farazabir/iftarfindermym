import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { getClientIP, hashIP, getTodayDate } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { mosqueId, voteType, deviceId } = body;

    // Validation
    if (!mosqueId || !voteType || !deviceId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    if (voteType !== "confirm" && voteType !== "deny") {
      return NextResponse.json({ error: "Invalid vote type" }, { status: 400 });
    }

    // Get and hash IP
    const clientIP = getClientIP(request);
    const ipHash = hashIP(clientIP);
    const today = getTodayDate();

    // Check if user already voted today for this mosque (by IP)
    const { data: existingVoteByIP } = await supabase
      .from("votes")
      .select("id, vote_type")
      .eq("mosque_id", mosqueId)
      .eq("ip_hash", ipHash)
      .eq("vote_date", today)
      .single();

    // Check if user already voted today for this mosque (by device)
    const { data: existingVoteByDevice } = await supabase
      .from("votes")
      .select("id, vote_type")
      .eq("mosque_id", mosqueId)
      .eq("device_id", deviceId)
      .eq("vote_date", today)
      .single();

    if (existingVoteByIP || existingVoteByDevice) {
      // User already voted, update the vote if different
      const existingVote = existingVoteByIP || existingVoteByDevice;

      if (existingVote!.vote_type === voteType) {
        return NextResponse.json(
          { error: "আপনি ইতিমধ্যে ভোট দিয়েছেন" },
          { status: 400 },
        );
      }

      // Update the vote
      const { error: updateError } = await supabase
        .from("votes")
        .update({ vote_type: voteType })
        .eq("id", existingVote!.id);

      if (updateError) {
        console.error("Error updating vote:", updateError);
        return NextResponse.json(
          { error: "Failed to update vote" },
          { status: 500 },
        );
      }

      return NextResponse.json({ success: true, updated: true });
    }

    // Insert new vote
    const { error: insertError } = await supabase.from("votes").insert({
      mosque_id: mosqueId,
      vote_type: voteType,
      ip_hash: ipHash,
      device_id: deviceId,
      vote_date: today,
    });

    if (insertError) {
      console.error("Error inserting vote:", insertError);
      return NextResponse.json(
        { error: "Failed to submit vote" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Unexpected error in /api/vote:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
