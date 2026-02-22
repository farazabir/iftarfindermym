import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, area, latitude, longitude } = body;

    // Validation
    if (!name || !latitude || !longitude) {
      return NextResponse.json(
        { error: 'মসজিদের নাম এবং অবস্থান প্রয়োজন' },
        { status: 400 }
      );
    }

    // Validate coordinates are within reasonable bounds for Bangladesh
    if (latitude < 20 || latitude > 27 || longitude < 88 || longitude > 93) {
      return NextResponse.json(
        { error: 'অবস্থান বাংলাদেশের বাইরে' },
        { status: 400 }
      );
    }

    // Insert new mosque
    const { data, error } = await supabase
      .from('mosques')
      .insert({
        name: name.trim(),
        area: area?.trim() || 'ময়মনসিংহ',
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
      })
      .select()
      .single();

    if (error) {
      console.error('Error inserting mosque:', error);
      return NextResponse.json(
        { error: 'মসজিদ যোগ করতে সমস্যা হয়েছে। RLS policy ঠিক করুন।', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, mosque: data });
  } catch (error) {
    console.error('Unexpected error in /api/add-mosque:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
