import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");

  if (!query || query.trim().length < 2) {
    return NextResponse.json(
      { error: "Search query must be at least 2 characters" },
      { status: 400 }
    );
  }

  try {
    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Search users using the database function
    const { data: users, error } = await supabase.rpc("search_users", {
      search_term: query.trim(),
      limit_count: 20,
    });

    if (error) {
      console.error("Search error:", error);
      return NextResponse.json(
        { error: "Failed to search users" },
        { status: 500 }
      );
    }

    // Filter out current user and get friendship status for each user
    const filteredUsers = users.filter((u: any) => u.id !== user.id);

    // Get friendship statuses
    const usersWithStatus = await Promise.all(
      filteredUsers.map(async (searchUser: any) => {
        const { data: friendshipStatus } = await supabase.rpc(
          "get_friendship_status",
          {
            user1_id: user.id,
            user2_id: searchUser.id,
          }
        );

        return {
          ...searchUser,
          friendshipStatus: friendshipStatus || "none",
        };
      })
    );

    return NextResponse.json({ users: usersWithStatus });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}





