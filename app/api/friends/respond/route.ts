import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabase = await createClient();

  try {
    const { friendshipId, action } = await request.json();

    if (!friendshipId || !action) {
      return NextResponse.json(
        { error: "Friendship ID and action are required" },
        { status: 400 }
      );
    }

    if (!["accept", "decline"].includes(action)) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get the friendship request
    const { data: friendship, error: fetchError } = await supabase
      .from("friendships")
      .select("*")
      .eq("id", friendshipId)
      .single();

    if (fetchError || !friendship) {
      return NextResponse.json(
        { error: "Friendship request not found" },
        { status: 404 }
      );
    }

    // Verify user is the recipient
    if (friendship.friend_id !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Update friendship status
    const newStatus = action === "accept" ? "accepted" : "declined";
    const { data, error } = await supabase
      .from("friendships")
      .update({ status: newStatus })
      .eq("id", friendshipId)
      .select()
      .single();

    if (error) {
      console.error("Friendship response error:", error);
      return NextResponse.json(
        { error: "Failed to respond to friend request" },
        { status: 500 }
      );
    }

    return NextResponse.json({ friendship: data });
  } catch (error) {
    console.error("Friendship response error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}





