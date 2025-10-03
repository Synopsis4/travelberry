"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

interface TripHeaderProps {
  trip: any;
  isOwner: boolean;
  onEdit: () => void;
  onUpdate: () => void;
}

export function TripHeader({
  trip,
  isOwner,
  onEdit,
  onUpdate,
}: TripHeaderProps) {
  const router = useRouter();
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`/api/trips/${trip.id}/avatar`, {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        onUpdate();
      } else {
        const data = await response.json();
        alert(data.error || "Failed to upload avatar");
      }
    } catch (error) {
      console.error("Avatar upload error:", error);
      alert("Failed to upload avatar");
    } finally {
      setIsUploading(false);
    }
  };

  const handleBack = () => {
    router.push(`/profile/${trip.user_id}`);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
      {/* Back Button */}
      <div className="px-6 pt-4">
        <button
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          Back to Profile
        </button>
      </div>

      <div className="relative h-48 bg-gradient-to-br from-primary-400 via-purple-500 to-pink-500">
        {trip.avatar_url && (
          <img
            src={trip.avatar_url}
            alt={trip.location}
            className="w-full h-full object-cover"
          />
        )}
        {isOwner && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="absolute bottom-4 right-4 px-4 py-2 bg-white/90 backdrop-blur-sm text-gray-900 font-semibold rounded-lg hover:bg-white transition-colors disabled:opacity-50 shadow-lg"
            >
              {isUploading ? "Uploading..." : "Change Cover"}
            </button>
          </>
        )}
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-gray-900">
                {trip.location}
              </h1>
              {!trip.is_public && (
                <span className="px-3 py-1 bg-gray-100 text-gray-600 text-sm font-medium rounded-full">
                  Private
                </span>
              )}
            </div>
            <div className="flex items-center gap-4 text-gray-600 mb-3">
              {trip.country && (
                <span className="flex items-center gap-1">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  {trip.country}
                </span>
              )}
              {trip.visit_date && (
                <span className="flex items-center gap-1">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  {new Date(trip.visit_date).toLocaleDateString()}
                </span>
              )}
            </div>
            {trip.description && (
              <p className="text-gray-700 leading-relaxed">
                {trip.description}
              </p>
            )}
          </div>

          {isOwner && (
            <button
              onClick={onEdit}
              className="ml-4 px-4 py-2 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors"
            >
              Edit Trip
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
