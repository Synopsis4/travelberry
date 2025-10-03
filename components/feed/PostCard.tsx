"use client";

import { useState } from "react";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { MapPin, Trash2, Edit2, Globe, Users, Lock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { createClient } from "@/utils/supabase/client";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { EditPostModal } from "./EditPostModal";

interface PostCardProps {
  id: string;
  user_id: string;
  content: string;
  privacy: "public" | "friends" | "private";
  location_name?: string;
  latitude?: number;
  longitude?: number;
  created_at: string;
  username: string;
  avatar_url?: string;
  image_urls?: string[];
  currentUserId?: string;
  onDelete?: () => void;
}

export function PostCard({
  id,
  user_id,
  content,
  privacy,
  location_name,
  latitude,
  longitude,
  created_at,
  username,
  avatar_url,
  image_urls = [],
  currentUserId,
  onDelete,
}: PostCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const isOwner = currentUserId === user_id;

  // Check if post is within 1 hour for editing
  const postAge = Date.now() - new Date(created_at).getTime();
  const canEdit = isOwner && postAge < 3600000; // 1 hour in milliseconds

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this post?")) return;

    setIsDeleting(true);
    setShowMenu(false);
    try {
      const response = await fetch(`/api/posts/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        onDelete?.();
      } else {
        alert("Failed to delete post");
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("Failed to delete post");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEdit = () => {
    setShowMenu(false);
    setShowEditModal(true);
  };

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const openGoogleMaps = () => {
    if (latitude && longitude) {
      const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
      window.open(url, "_blank");
    }
  };

  const timeAgo = formatDistanceToNow(new Date(created_at), {
    addSuffix: true,
  });

  const getPrivacyIcon = () => {
    switch (privacy) {
      case "public":
        return <Globe size={14} className="text-gray-500" />;
      case "friends":
        return <Users size={14} className="text-blue-500" />;
      case "private":
        return <Lock size={14} className="text-orange-500" />;
    }
  };

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm hover:shadow-md transition-shadow">
      {/* Author Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <UserAvatar
            userId={user_id}
            username={username}
            avatarUrl={avatar_url}
            size="md"
            showStatus={true}
          />
          <div>
            <h3 className="font-bold text-gray-900">{username}</h3>
            <div className="flex items-center gap-2">
              <p className="text-sm text-gray-500">{timeAgo}</p>
              {getPrivacyIcon()}
            </div>
          </div>
        </div>

        {/* Menu Button */}
        {isOwner && (
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="5" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="12" cy="19" r="2" />
              </svg>
            </button>

            {showMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg z-10 border border-gray-200">
                {canEdit && (
                  <button
                    onClick={handleEdit}
                    className="w-full flex items-center gap-2 px-4 py-2 text-left text-gray-700 hover:bg-gray-50 rounded-t-lg transition-colors"
                  >
                    <Edit2 size={16} />
                    <span>Edit Post</span>
                  </button>
                )}
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className={`w-full flex items-center gap-2 px-4 py-2 text-left text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 ${
                    canEdit ? "" : "rounded-lg"
                  } ${canEdit ? "rounded-b-lg" : ""}`}
                >
                  <Trash2 size={16} />
                  <span>{isDeleting ? "Deleting..." : "Delete Post"}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Post Content */}
      <p className="text-gray-800 mb-4 leading-relaxed whitespace-pre-wrap">
        {content}
      </p>

      {/* Location */}
      {(location_name || latitude) && (
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-4 bg-gray-50 p-2 rounded-lg">
          <MapPin size={16} />
          <div className="flex items-center gap-2 flex-wrap">
            {location_name && <span>{location_name}</span>}
            {latitude && longitude && (
              <button
                onClick={openGoogleMaps}
                className="text-xs text-gray-400 hover:text-primary-600 transition-colors"
              >
                ({latitude.toFixed(6)}, {longitude.toFixed(6)})
              </button>
            )}
          </div>
        </div>
      )}

      {/* Images Grid */}
      {image_urls && image_urls.length > 0 && (
        <div
          className={`grid ${
            image_urls.length === 1
              ? "grid-cols-1"
              : image_urls.length === 2
              ? "grid-cols-2"
              : "grid-cols-2 sm:grid-cols-3"
          } gap-2 mb-4 rounded-xl overflow-hidden`}
        >
          {image_urls.map((imageUrl, index) => (
            <button
              key={index}
              onClick={() => openLightbox(index)}
              className="aspect-square relative overflow-hidden bg-gray-100 cursor-pointer group"
            >
              <img
                src={imageUrl}
                alt={`Post image ${index + 1}`}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-300" />
            </button>
          ))}
        </div>
      )}

      {/* Post Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-4 border-t border-gray-100 gap-3">
        <div className="flex items-center space-x-1 text-gray-500 text-sm">
          <span className="font-medium">
            {likeCount > 0 ? `${likeCount} likes` : ""}
          </span>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-4 w-full sm:w-auto">
          <button
            onClick={handleLike}
            className={`flex items-center justify-center space-x-1 px-2 sm:px-4 py-2 rounded-lg transition-all ${
              isLiked
                ? "bg-pink-100 text-pink-600"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5"
              fill={isLiked ? "currentColor" : "none"}
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
            <span className="font-medium text-xs sm:text-base">Like</span>
          </button>

          <button className="flex items-center justify-center space-x-1 px-2 sm:px-4 py-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors">
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
            <span className="font-medium text-xs sm:text-base">Comment</span>
          </button>

          <button className="flex items-center justify-center px-2 sm:px-4 lg:px-6 py-2 rounded-full bg-gradient-to-r from-orange-400 to-pink-500 text-white font-bold hover:shadow-lg transition-all text-xs sm:text-sm lg:text-base">
            <span className="hidden xs:inline">🔥 </span>Woow!!!
          </button>
        </div>
      </div>

      {/* Image Lightbox */}
      {image_urls && image_urls.length > 0 && (
        <Lightbox
          open={lightboxOpen}
          close={() => setLightboxOpen(false)}
          index={lightboxIndex}
          slides={image_urls.map((url) => ({ src: url }))}
          styles={{
            container: { backgroundColor: "rgba(0, 0, 0, 0.95)" },
          }}
        />
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <EditPostModal
          post={{
            id,
            content,
            privacy,
            location_name,
            latitude,
            longitude,
            image_urls,
          }}
          onClose={() => setShowEditModal(false)}
          onSuccess={() => {
            setShowEditModal(false);
            onDelete?.(); // Refresh the feed
          }}
        />
      )}
    </div>
  );
}
