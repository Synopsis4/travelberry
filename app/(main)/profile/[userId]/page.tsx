"use client";

import { use, useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { PhotoGallery } from "@/components/profile/PhotoGallery";
import { AboutSection } from "@/components/profile/AboutSection";
import { TripsSection } from "@/components/profile/TripsSection";
import { PostsSection } from "@/components/profile/PostsSection";
import { EditProfileModal } from "@/components/profile/EditProfileModal";

interface ProfileData {
  profile: any;
  interests: string[];
  photos: any[];
  trips: any[];
}

export default function ProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = use(params);
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    loadProfile();
    checkOwnership();
  }, [userId]);

  const checkOwnership = async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setIsOwner(user?.id === userId);
  };

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/profile/${userId}`);
      const data = await response.json();

      if (response.ok) {
        setProfileData(data);
      } else {
        console.error("Profile load error:", data.error);
      }
    } catch (error) {
      console.error("Profile load error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Loading profile...</p>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Profile not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - 2/3 width */}
        <div className="lg:col-span-2 space-y-6">
          <ProfileHeader
            profile={profileData.profile}
            interests={profileData.interests}
            isOwner={isOwner}
            onEdit={() => setShowEditModal(true)}
            onAvatarUpdate={loadProfile}
          />

          <PhotoGallery
            photos={profileData.photos}
            isOwner={isOwner}
            userId={userId}
            onUpdate={loadProfile}
          />

          <AboutSection
            profile={profileData.profile}
            isOwner={isOwner}
            onEdit={() => setShowEditModal(true)}
          />

          {/* Posts Section */}
          <PostsSection
            userId={userId}
            currentUserId={profileData.profile?.id}
            isOwner={isOwner}
          />
        </div>

        {/* Right Column - 1/3 width */}
        <div className="lg:col-span-1 space-y-6">
          <TripsSection
            trips={profileData.trips}
            isOwner={isOwner}
            onUpdate={loadProfile}
          />
        </div>
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <EditProfileModal
          profile={profileData.profile}
          interests={profileData.interests}
          onClose={() => setShowEditModal(false)}
          onUpdate={() => {
            loadProfile();
            setShowEditModal(false);
          }}
        />
      )}
    </div>
  );
}
