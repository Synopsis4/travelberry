"use client";

import { useState, useRef, useEffect } from "react";

interface Photo {
  id: string;
  storage_path: string;
  caption?: string;
}

interface PhotoGalleryProps {
  photos: Photo[];
  isOwner: boolean;
  userId: string;
  onUpdate: () => void;
}

export function PhotoGallery({
  photos,
  isOwner,
  userId,
  onUpdate,
}: PhotoGalleryProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(
    null
  );
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/profile/photos", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        onUpdate();
      } else {
        const data = await response.json();
        alert(data.error || "Failed to upload photo");
      }
    } catch (error) {
      console.error("Photo upload error:", error);
      alert("Failed to upload photo");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    if (!confirm("Delete this photo?")) return;

    try {
      const response = await fetch("/api/profile/photos", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoId }),
      });

      if (response.ok) {
        onUpdate();
        setSelectedPhotoIndex(null);
      }
    } catch (error) {
      console.error("Photo delete error:", error);
    }
  };

  const navigatePhoto = (direction: "prev" | "next") => {
    if (selectedPhotoIndex === null) return;

    const photosToShow = showAllPhotos ? photos : photos.slice(0, 4);

    if (direction === "prev") {
      setSelectedPhotoIndex(
        selectedPhotoIndex > 0
          ? selectedPhotoIndex - 1
          : photosToShow.length - 1
      );
    } else {
      setSelectedPhotoIndex(
        selectedPhotoIndex < photosToShow.length - 1
          ? selectedPhotoIndex + 1
          : 0
      );
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedPhotoIndex === null) return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        navigatePhoto("prev");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        navigatePhoto("next");
      } else if (e.key === "Escape") {
        e.preventDefault();
        setSelectedPhotoIndex(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPhotoIndex]);

  const displayPhotos = showAllPhotos ? photos : photos.slice(0, 4);
  const selectedPhoto =
    selectedPhotoIndex !== null
      ? (showAllPhotos ? photos : photos.slice(0, 4))[selectedPhotoIndex]
      : null;

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900">Photos</h2>
        {photos.length > 4 && !showAllPhotos && (
          <button
            onClick={() => setShowAllPhotos(true)}
            className="text-pink-500 font-semibold hover:text-pink-600 transition-colors"
          >
            Show all ({photos.length})
          </button>
        )}
        {showAllPhotos && (
          <button
            onClick={() => setShowAllPhotos(false)}
            className="text-gray-500 font-semibold hover:text-gray-700 transition-colors"
          >
            Show less
          </button>
        )}
      </div>

      <div
        className={`grid grid-cols-2 gap-3 mb-4 ${
          showAllPhotos ? "max-h-96 overflow-y-auto" : ""
        }`}
      >
        {displayPhotos.map((photo, index) => (
          <div
            key={photo.id}
            className="aspect-square rounded-xl overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => setSelectedPhotoIndex(index)}
          >
            <img
              src={photo.storage_path}
              alt={photo.caption || "Photo"}
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>

      {isOwner && (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="w-full bg-pink-50 text-pink-600 font-semibold py-3 rounded-xl hover:bg-pink-100 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            {isUploading ? "Uploading..." : "Add Photo"}
          </button>
        </>
      )}

      {/* Photo Modal with Navigation */}
      {selectedPhoto && selectedPhotoIndex !== null && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50"
          onClick={() => setSelectedPhotoIndex(null)}
        >
          {/* Close Button */}
          <button
            onClick={() => setSelectedPhotoIndex(null)}
            className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-10"
          >
            <svg
              className="w-8 h-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          {/* Photo Counter */}
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 text-white font-semibold">
            {selectedPhotoIndex + 1} / {displayPhotos.length}
          </div>

          {/* Previous Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigatePhoto("prev");
            }}
            className="absolute left-4 text-white hover:text-gray-300 transition-colors p-2 bg-black bg-opacity-50 rounded-full"
          >
            <svg
              className="w-8 h-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          {/* Photo Container */}
          <div
            className="max-w-5xl w-full max-h-[90vh] flex items-center justify-center px-16"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white rounded-2xl overflow-hidden max-h-[90vh] flex flex-col">
              <img
                src={selectedPhoto.storage_path}
                alt={selectedPhoto.caption || "Photo"}
                className="w-full h-auto max-h-[70vh] object-contain"
              />
              {selectedPhoto.caption && (
                <div className="p-4">
                  <p className="text-gray-700">{selectedPhoto.caption}</p>
                </div>
              )}
              {isOwner && (
                <div className="p-4 border-t border-gray-200 flex gap-3">
                  <button
                    onClick={() => handleDeletePhoto(selectedPhoto.id)}
                    className="flex-1 px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => setSelectedPhotoIndex(null)}
                    className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Next Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigatePhoto("next");
            }}
            className="absolute right-4 text-white hover:text-gray-300 transition-colors p-2 bg-black bg-opacity-50 rounded-full"
          >
            <svg
              className="w-8 h-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>

          {/* Keyboard Hint */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white text-sm opacity-75">
            Use ← → arrow keys to navigate • ESC to close
          </div>
        </div>
      )}
    </div>
  );
}
