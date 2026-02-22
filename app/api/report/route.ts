import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getClientIP, hashIP, getTodayDate, validateIftarItems } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { mosqueId, items, deviceId } = body;

    // Validation
    if (!mosqueId || !items || !deviceId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (!validateIftarItems(items)) {
      return NextResponse.json(
        { error: 'Invalid iftar items' },
        { status: 400 }
      );
    }

    // Get and hash IP
    const clientIP = getClientIP(request);
    const ipHash = hashIP(clientIP);
    const today = getTodayDate();

    // Check if user already reported today for this mosque (by IP)
    const { data: existingReportByIP } = await supabase
      .from('iftar_reports')
      .select('id')
      .eq('mosque_id', mosqueId)
      .eq('ip_hash', ipHash)
      .eq('report_date', today)
      .single();

    // Check if user already reported today for this mosque (by device)
    const { data: existingReportByDevice } = await supabase
      .from('iftar_reports')
      .select('id')
      .eq('mosque_id', mosqueId)
      .eq('device_id', deviceId)
      .eq('report_date', today)
      .single();

    if (existingReportByIP || existingReportByDevice) {
      return NextResponse.json(
        { error: 'আপনি আজকে ইতিমধ্যে এই মসজিদের জন্য রিপোর্ট করেছেন' },
        { status: 400 }
      );
    }

    // Insert new report
    const { error: insertError } = await supabase
      .from('iftar_reports')
      .insert({
        mosque_id: mosqueId,
        items: items,
        ip_hash: ipHash,
        device_id: deviceId,
        report_date: today,
      });

    if (insertError) {
      console.error('Error inserting report:', insertError);
      return NextResponse.json(
        { error: 'Failed to submit report' },
        { status: 500 }
      );
    }

    // Automatically add a confirm vote when reporting items
    const { error: voteError } = await supabase
      .from('votes')
      .insert({
        mosque_id: mosqueId,
        vote_type: 'confirm',
        ip_hash: ipHash,
        device_id: deviceId,
        vote_date: today,
      });

    // Ignore vote error if user already voted
    if (voteError && !voteError.message.includes('duplicate')) {
      console.error('Error auto-voting:', voteError);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Unexpected error in /api/report:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
