import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabase = await createClient();

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { location, country, visitDate, isFavorite, notes } = body;

    if (!location) {
      return NextResponse.json(
        { error: "Location is required" },
        { status: 400 }
      );
    }

    const { data: trip, error } = await supabase
      .from("user_trips")
      .insert({
        user_id: user.id,
        location,
        country: country || null,
        visit_date: visitDate || null,
        is_favorite: isFavorite || false,
        notes: notes || null,
      })
      .select()
      .single();

    if (error) {
      console.error("Trip create error:", error);
      return NextResponse.json(
        { error: "Failed to create trip" },
        { status: 500 }
      );
    }

    return NextResponse.json({ trip });
  } catch (error) {
    console.error("Trip create error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const supabase = await createClient();

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { tripId } = await request.json();

    if (!tripId) {
      return NextResponse.json({ error: "Trip ID required" }, { status: 400 });
    }

    const { error } = await supabase
      .from("user_trips")
      .delete()
      .eq("id", tripId)
      .eq("user_id", user.id);

    if (error) {
      console.error("Trip delete error:", error);
      return NextResponse.json(
        { error: "Failed to delete trip" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Trip delete error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}





