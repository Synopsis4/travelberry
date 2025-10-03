"use client";

import { useState, useRef } from "react";
import imageCompression from "browser-image-compression";
import { MapPin, Image as ImageIcon, X } from "lucide-react";

interface EditPostModalProps {
  post: {
    id: string;
    content: string;
    privacy: "public" | "friends" | "private";
    location_name?: string;
    latitude?: number;
    longitude?: number;
    image_urls?: string[];
  };
  onClose: () => void;
  onSuccess: () => void;
}

export function EditPostModal({
  post,
  onClose,
  onSuccess,
}: EditPostModalProps) {
  const [content, setContent] = useState(post.content);
  const [privacy, setPrivacy] = useState<"public" | "friends" | "private">(
    post.privacy
  );
  const [images, setImages] = useState<File[]>([]);
  const [existingImageUrls, setExistingImageUrls] = useState<string[]>(
    post.image_urls || []
  );
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [location, setLocation] = useState<{
    name: string;
    latitude: number | null;
    longitude: number | null;
  }>({
    name: post.location_name || "",
    latitude: post.latitude || null,
    longitude: post.longitude || null,
  });
  const [gettingLocation, setGettingLocation] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const totalImages = existingImageUrls.length + images.length + files.length;

    if (totalImages > 6) {
      alert("Maximum 6 images allowed");
      return;
    }

    const compressedFiles: File[] = [];
    const newPreviews: string[] = [];

    for (const file of files) {
      try {
        const options = {
          maxSizeMB: 3,
          maxWidthOrHeight: 1920,
          useWebWorker: true,
        };
        const compressedFile = await imageCompression(file, options);
        compressedFiles.push(compressedFile);

        const preview = URL.createObjectURL(compressedFile);
        newPreviews.push(preview);
      } catch (error) {
        console.error("Image compression error:", error);
        alert("Failed to compress image");
      }
    }

    setImages([...images, ...compressedFiles]);
    setImagePreviews([...imagePreviews, ...newPreviews]);
  };

  const removeNewImage = (index: number) => {
    URL.revokeObjectURL(imagePreviews[index]);
    setImages(images.filter((_, i) => i !== index));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
  };

  const removeExistingImage = (index: number) => {
    setExistingImageUrls(existingImageUrls.filter((_, i) => i !== index));
  };

  const getCurrentLocation = async () => {
    setGettingLocation(true);

    try {
      const { getLocationWithFallback } = await import("@/utils/geolocation");
      const { result, error } = await getLocationWithFallback();

      if (result) {
        setLocation({
          name: result.city || location.name,
          latitude: result.latitude,
          longitude: result.longitude,
        });

        // Show success message with method used
        const methodName = result.method === "gps" ? "GPS" : "IP address";
        const accuracy = result.accuracy
          ? ` (accuracy: ${Math.round(result.accuracy)}m)`
          : "";

        // If using IP, notify user it's approximate
        if (result.method === "ip") {
          alert(
            `📍 Location detected using ${methodName}!\n\n` +
              `${result.city || "Your location"}\n` +
              `${result.latitude.toFixed(6)}, ${result.longitude.toFixed(
                6
              )}\n\n` +
              `Note: IP-based location is approximate. You can adjust manually if needed.`
          );
        }
      } else if (error) {
        let errorMessage = "Unable to get your location.\n\n";

        switch (error.code) {
          case "PERMISSION_DENIED":
            errorMessage += "❌ Location permission denied.\n";
            errorMessage +=
              "Please allow location access in your browser settings.";
            break;
          case "POSITION_UNAVAILABLE":
            errorMessage += "❌ GPS location unavailable.\n";
            errorMessage += "Trying IP-based location...";
            break;
          case "ALL_METHODS_FAILED":
            errorMessage += "❌ All location methods failed.\n\n";
            errorMessage += "Please try:\n";
            errorMessage += "• Enable location services on your device\n";
            errorMessage += "• Check your internet connection\n";
            errorMessage += "• Enter location manually using the fields below";
            break;
          default:
            errorMessage += error.message || "An unknown error occurred.";
        }

        alert(errorMessage);
      }
    } catch (err) {
      console.error("Location error:", err);
      alert(
        "Failed to get location.\n\n" +
          "Please enter your location manually using the fields below."
      );
    } finally {
      setGettingLocation(false);
    }
  };

  const handleSubmit = async () => {
    if (!content.trim()) {
      alert("Please write something");
      return;
    }

    if (content.length > 500) {
      alert("Content must be 500 characters or less");
      return;
    }

    setIsSubmitting(true);

    try {
      // Upload new images if any
      let newImageUrls: string[] = [];
      if (images.length > 0) {
        const formData = new FormData();
        images.forEach((image) => {
          formData.append("files", image);
        });

        const uploadResponse = await fetch("/api/posts/upload", {
          method: "POST",
          body: formData,
        });

        if (!uploadResponse.ok) {
          throw new Error("Failed to upload images");
        }

        const uploadData = await uploadResponse.json();
        newImageUrls = uploadData.urls;
      }

      // Combine existing and new images
      const allImageUrls = [...existingImageUrls, ...newImageUrls];

      // Update post
      const response = await fetch(`/api/posts/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          privacy,
          location_name: location.name || null,
          latitude: location.latitude,
          longitude: location.longitude,
          image_urls: allImageUrls,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update post");
      }

      // Cleanup
      imagePreviews.forEach((url) => URL.revokeObjectURL(url));
      onSuccess();
    } catch (error) {
      console.error("Post update error:", error);
      alert("Failed to update post");
    } finally {
      setIsSubmitting(false);
    }
  };

  const characterCount = content.length;
  const characterLimit = 500;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-3xl">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Edit Post</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share something"
              className="w-full px-4 py-3 bg-gray-50 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
              rows={5}
              maxLength={500}
            />
            <div className="flex justify-end text-xs text-gray-500 mt-1">
              {characterCount}/{characterLimit}
            </div>
          </div>

          {/* Existing Images */}
          {existingImageUrls.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Images
              </label>
              <div className="grid grid-cols-3 gap-2">
                {existingImageUrls.map((url, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={url}
                      alt={`Existing ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => removeExistingImage(index)}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New Images */}
          {imagePreviews.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                New Images
              </label>
              <div className="grid grid-cols-3 gap-2">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={preview}
                      alt={`New ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => removeNewImage(index)}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Location Display */}
          {(location.name || location.latitude) && (
            <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-2 rounded-lg">
              <MapPin size={16} />
              <span>
                {location.name ||
                  `${location.latitude?.toFixed(
                    4
                  )}, ${location.longitude?.toFixed(4)}`}
              </span>
              <button
                onClick={() =>
                  setLocation({ name: "", latitude: null, longitude: null })
                }
                className="ml-auto text-gray-400 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageSelect}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={existingImageUrls.length + images.length >= 6}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors disabled:opacity-50"
              title="Add photos (max 6)"
            >
              <ImageIcon size={24} />
            </button>
            <button
              onClick={() => setShowLocationModal(true)}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
              title="Edit location"
            >
              <MapPin size={24} />
            </button>

            <select
              value={privacy}
              onChange={(e) => setPrivacy(e.target.value as any)}
              className="ml-auto px-4 py-2 bg-transparent border border-gray-300 rounded-lg text-gray-600 hover:text-gray-800 font-medium transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="public">Public</option>
              <option value="friends">Friends</option>
              <option value="private">Private</option>
            </select>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !content.trim()}
              className="flex-1 px-4 py-3 bg-black text-white font-semibold rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "Updating..." : "Update Post"}
            </button>
          </div>
        </div>
      </div>

      {/* Location Modal */}
      {showLocationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold mb-4">Edit Location</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location Name
                </label>
                <input
                  type="text"
                  value={location.name}
                  onChange={(e) =>
                    setLocation({ ...location, name: e.target.value })
                  }
                  placeholder="e.g., Paris, France"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    value={location.latitude || ""}
                    onChange={(e) =>
                      setLocation({
                        ...location,
                        latitude: parseFloat(e.target.value) || null,
                      })
                    }
                    placeholder="48.8566"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="0.000001"
                    value={location.longitude || ""}
                    onChange={(e) =>
                      setLocation({
                        ...location,
                        longitude: parseFloat(e.target.value) || null,
                      })
                    }
                    placeholder="2.3522"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
              <button
                onClick={getCurrentLocation}
                disabled={gettingLocation}
                className="w-full px-4 py-2 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
              >
                {gettingLocation
                  ? "Getting Location..."
                  : "📍 Use Current Location"}
              </button>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowLocationModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setShowLocationModal(false)}
                  className="flex-1 px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
