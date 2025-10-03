import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ tripId: string }> }
) {
  try {
    const { tripId } = await params;
    const supabase = await createClient();

    // Get trip details with profile info
    const { data: trip, error: tripError } = await supabase
      .from("user_trips")
      .select("*")
      .eq("id", tripId)
      .single();

    if (tripError || !trip) {
      console.error("Trip fetch error:", tripError);
      console.error("Trip ID:", tripId);
      console.error("Trip data:", trip);
      return NextResponse.json(
        {
          error: "Trip not found",
          details: tripError?.message || "No trip with this ID exists",
          tripId,
        },
        { status: 404 }
      );
    }

    // Separately fetch profile info
    const { data: profile } = await supabase
      .from("profiles")
      .select("username, avatar_url")
      .eq("id", trip.user_id)
      .single();

    // Merge profile data into trip object for compatibility
    if (profile) {
      trip.profiles = profile;
    }

    // Check if trip is public or user is owner
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const isOwner = user && trip.user_id === user.id;

    if (!trip.is_public && !isOwner) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Get categories
    const { data: categories } = await supabase
      .from("expense_categories")
      .select("*")
      .eq("trip_id", tripId)
      .order("display_order");

    // Get expenses
    const { data: expenses } = await supabase
      .from("expenses")
      .select("*")
      .eq("trip_id", tripId)
      .order("expense_date", { ascending: false });

    // Get summary
    const { data: summary } = await supabase.rpc("get_trip_expenses_summary", {
      trip_uuid: tripId,
    });

    return NextResponse.json({
      trip,
      categories: categories || [],
      expenses: expenses || [],
      summary: summary || [],
    });
  } catch (error) {
    console.error("Trip fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch trip" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ tripId: string }> }
) {
  try {
    const { tripId } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify ownership
    const { data: trip } = await supabase
      .from("user_trips")
      .select("user_id")
      .eq("id", tripId)
      .single();

    if (!trip || trip.user_id !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const { location, country, visit_date, description, is_public } = body;

    const { data, error } = await supabase
      .from("user_trips")
      .update({
        location,
        country,
        visit_date,
        description,
        is_public,
        updated_at: new Date().toISOString(),
      })
      .eq("id", tripId)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Trip update error:", error);
    return NextResponse.json(
      { error: "Failed to update trip" },
      { status: 500 }
    );
  }
}
