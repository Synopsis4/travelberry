import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function POST(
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
      .select("user_id, avatar_url")
      .eq("id", tripId)
      .single();

    if (!trip || trip.user_id !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Delete old avatar if exists
    if (trip.avatar_url) {
      const oldPath = trip.avatar_url.split("/").pop();
      if (oldPath) {
        await supabase.storage
          .from("trip-avatars")
          .remove([`${tripId}/${oldPath}`]);
      }
    }

    // Upload new avatar
    const fileExt = file.name.split(".").pop();
    const fileName = `avatar-${Date.now()}.${fileExt}`;
    const filePath = `${tripId}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("trip-avatars")
      .upload(filePath, file, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 400 });
    }

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from("trip-avatars").getPublicUrl(filePath);

    // Update trip with new avatar URL
    const { error: updateError } = await supabase
      .from("user_trips")
      .update({ avatar_url: publicUrl })
      .eq("id", tripId);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 400 });
    }

    return NextResponse.json({ avatar_url: publicUrl });
  } catch (error) {
    console.error("Trip avatar upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload avatar" },
      { status: 500 }
    );
  }
}



