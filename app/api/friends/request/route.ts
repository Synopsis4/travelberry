import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabase = await createClient();

  try {
    const { friendId } = await request.json();

    if (!friendId) {
      return NextResponse.json(
        { error: "Friend ID is required" },
        { status: 400 }
      );
    }

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if friendship already exists
    const { data: existing } = await supabase
      .from("friendships")
      .select("*")
      .or(
        `and(user_id.eq.${user.id},friend_id.eq.${friendId}),and(user_id.eq.${friendId},friend_id.eq.${user.id})`
      )
      .single();

    if (existing) {
      return NextResponse.json(
        { error: "Friendship request already exists" },
        { status: 400 }
      );
    }

    // Create friendship request
    const { data, error } = await supabase
      .from("friendships")
      .insert({
        user_id: user.id,
        friend_id: friendId,
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      console.error("Friendship request error:", error);
      return NextResponse.json(
        { error: "Failed to send friend request" },
        { status: 500 }
      );
    }

    return NextResponse.json({ friendship: data });
  } catch (error) {
    console.error("Friendship request error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}





