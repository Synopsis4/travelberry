import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

// PATCH /api/posts/[postId] - Update a post
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const { postId } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify ownership and check if within 1 hour
    const { data: post } = await supabase
      .from("posts")
      .select("user_id, created_at")
      .eq("id", postId)
      .single();

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (post.user_id !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Check if within 1 hour (3600000 milliseconds)
    const postAge = Date.now() - new Date(post.created_at).getTime();
    if (postAge > 3600000) {
      return NextResponse.json(
        { error: "Posts can only be edited within 1 hour of creation" },
        { status: 403 }
      );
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

    // Update the post
    const { error: updateError } = await supabase
      .from("posts")
      .update({
        content,
        privacy,
        location_name,
        latitude,
        longitude,
        updated_at: new Date().toISOString(),
      })
      .eq("id", postId);

    if (updateError) throw updateError;

    // Update images - delete old ones and insert new ones
    const { error: deleteImagesError } = await supabase
      .from("post_images")
      .delete()
      .eq("post_id", postId);

    if (deleteImagesError) throw deleteImagesError;

    if (image_urls && image_urls.length > 0) {
      const imageRecords = image_urls.map((url: string, index: number) => ({
        post_id: postId,
        image_url: url,
        display_order: index,
      }));

      const { error: insertImagesError } = await supabase
        .from("post_images")
        .insert(imageRecords);

      if (insertImagesError) throw insertImagesError;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Post update error:", error);
    return NextResponse.json(
      { error: "Failed to update post" },
      { status: 500 }
    );
  }
}

// DELETE /api/posts/[postId] - Delete a post
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const { postId } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify ownership
    const { data: post } = await supabase
      .from("posts")
      .select("user_id, post_images(image_url)")
      .eq("id", postId)
      .single();

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (post.user_id !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Delete images from storage
    if (post.post_images && post.post_images.length > 0) {
      const imagePaths = post.post_images.map((img) => {
        // Extract path from URL
        const url = new URL(img.image_url);
        const pathParts = url.pathname.split("/");
        // Get everything after /storage/v1/object/public/post-images/
        const path = pathParts
          .slice(pathParts.indexOf("post-images") + 1)
          .join("/");
        return path;
      });

      const { error: storageError } = await supabase.storage
        .from("post-images")
        .remove(imagePaths);

      if (storageError) {
        console.error("Storage deletion error:", storageError);
      }
    }

    // Delete the post (cascade will handle post_images table)
    const { error: deleteError } = await supabase
      .from("posts")
      .delete()
      .eq("id", postId);

    if (deleteError) throw deleteError;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Post deletion error:", error);
    return NextResponse.json(
      { error: "Failed to delete post" },
      { status: 500 }
    );
  }
}
