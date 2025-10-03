import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const supabase = await createClient();
  const { userId } = await params;

  try {
    // Get profile data
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (profileError || !profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Get interests
    const { data: interests } = await supabase
      .from("user_interests")
      .select("interest")
      .eq("user_id", userId);

    // Get photos
    const { data: photos } = await supabase
      .from("user_photos")
      .select("*")
      .eq("user_id", userId)
      .order("display_order", { ascending: true });

    // Get trips
    const { data: trips } = await supabase
      .from("user_trips")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    return NextResponse.json({
      profile,
      interests: interests?.map((i) => i.interest) || [],
      photos: photos || [],
      trips: trips || [],
    });
  } catch (error) {
    console.error("Profile fetch error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const supabase = await createClient();
  const { userId } = await params;

  try {
    // Verify user is editing their own profile
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || user.id !== userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const { interests, ...profileData } = body;

    // Update profile
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .update(profileData)
      .eq("id", userId)
      .select()
      .single();

    if (profileError) {
      console.error("Profile update error:", profileError);
      return NextResponse.json(
        { error: "Failed to update profile" },
        { status: 500 }
      );
    }

    // Update interests if provided
    if (interests && Array.isArray(interests)) {
      // Delete existing interests
      await supabase.from("user_interests").delete().eq("user_id", userId);

      // Insert new interests
      if (interests.length > 0) {
        const interestRecords = interests.map((interest: string) => ({
          user_id: userId,
          interest,
        }));

        await supabase.from("user_interests").insert(interestRecords);
      }
    }

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
