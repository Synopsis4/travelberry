import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

// GET /api/posts - Get feed posts or user posts
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const filter = searchParams.get("filter") || "friends"; // recents, friends, popular, user
    const targetUserId = searchParams.get("userId"); // For user-specific posts
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = parseInt(searchParams.get("offset") || "0");

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Handle user-specific posts
    if (filter === "user" && targetUserId) {
      const { data: posts, error } = await supabase.rpc("get_user_posts", {
        target_user_id: targetUserId,
        requesting_user_id: user?.id || null,
        post_limit: limit,
      });

      if (error) throw error;
      return NextResponse.json({ posts: posts || [] });
    }

    if (!user) {
      // Return public posts only for non-authenticated users
      const { data: posts, error } = await supabase
        .from("posts")
        .select(
          `
          *,
          profiles:user_id (username, avatar_url),
          post_images (image_url, display_order)
        `
        )
        .eq("privacy", "public")
        .order("created_at", { ascending: false })
        .limit(limit)
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return NextResponse.json({
        posts: posts?.map((post) => ({
          ...post,
          image_urls:
            post.post_images
              ?.sort((a: any, b: any) => a.display_order - b.display_order)
              .map((img: any) => img.image_url) || [],
        })),
      });
    }

    // Use the stored function for authenticated users
    const { data: posts, error } = await supabase.rpc("get_feed_posts", {
      requesting_user_id: user.id,
      post_limit: limit,
      post_offset: offset,
    });

    if (error) throw error;

    return NextResponse.json({ posts: posts || [] });
  } catch (error) {
    console.error("Posts fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch posts" },
      { status: 500 }
    );
  }
}

// POST /api/posts - Create a new post
export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { content, privacy, location_name, latitude, longitude, image_urls } =
      body;

    // Validate content
    if (!content || content.length > 500) {
      return NextResponse.json(
        { error: "Content must be between 1 and 500 characters" },
        { status: 400 }
      );
    }

    // Validate privacy
    if (!["public", "friends", "private"].includes(privacy)) {
      return NextResponse.json(
        { error: "Invalid privacy setting" },
        { status: 400 }
      );
    }

    // Validate image count
    if (image_urls && image_urls.length > 6) {
      return NextResponse.json(
        { error: "Maximum 6 images allowed" },
        { status: 400 }
      );
    }

    // Create the post
    const { data: post, error: postError } = await supabase
      .from("posts")
      .insert({
        user_id: user.id,
        content,
        privacy,
        location_name,
        latitude,
        longitude,
      })
      .select()
      .single();

    if (postError) throw postError;

    // Add images if provided
    if (image_urls && image_urls.length > 0) {
      const imageRecords = image_urls.map((url: string, index: number) => ({
        post_id: post.id,
        image_url: url,
        display_order: index,
      }));

      const { error: imagesError } = await supabase
        .from("post_images")
        .insert(imageRecords);

      if (imagesError) throw imagesError;
    }

    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    console.error("Post creation error:", error);
    return NextResponse.json(
      { error: "Failed to create post" },
      { status: 500 }
    );
  }
}
