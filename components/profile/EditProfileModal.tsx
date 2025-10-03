"use client";

import { useState } from "react";

interface EditProfileModalProps {
  profile: any;
  interests: string[];
  onClose: () => void;
  onUpdate: () => void;
}

export function EditProfileModal({
  profile,
  interests,
  onClose,
  onUpdate,
}: EditProfileModalProps) {
  const [formData, setFormData] = useState({
    bio: profile.bio || "",
    hometown: profile.hometown || "",
    work_as: profile.work_as || "",
    education: profile.education || "",
    languages: profile.languages || "",
    relationship_status: profile.relationship_status || "",
    family_plans: profile.family_plans || "",
    smoke: profile.smoke || "",
    drink: profile.drink || "",
  });

  const [interestsList, setInterestsList] = useState<string[]>(interests || []);
  const [newInterest, setNewInterest] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const handleAddInterest = () => {
    if (newInterest.trim() && !interestsList.includes(newInterest.trim())) {
      setInterestsList([...interestsList, newInterest.trim()]);
      setNewInterest("");
    }
  };

  const handleRemoveInterest = (interest: string) => {
    setInterestsList(interestsList.filter((i) => i !== interest));
  };

  const handleSave = async () => {
    setIsSaving(true);

    try {
      const response = await fetch(`/api/profile/${profile.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          interests: interestsList,
        }),
      });

      if (response.ok) {
        onUpdate();
      } else {
        const data = await response.json();
        alert(data.error || "Failed to update profile");
      }
    } catch (error) {
      console.error("Profile update error:", error);
      alert("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-auto">
      <div className="bg-white rounded-3xl p-6 max-w-2xl w-full my-8 shadow-2xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Profile</h2>

        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
          {/* Bio */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bio
            </label>
            <textarea
              value={formData.bio}
              onChange={(e) =>
                setFormData({ ...formData, bio: e.target.value })
              }
              rows={3}
              placeholder="Tell us about yourself..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Interests */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Interests
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddInterest()}
                placeholder="Add interest..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button
                onClick={handleAddInterest}
                className="px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {interestsList.map((interest, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-pink-50 text-pink-600 rounded-full text-sm font-medium flex items-center gap-2"
                >
                  {interest}
                  <button
                    onClick={() => handleRemoveInterest(interest)}
                    className="text-pink-700 hover:text-pink-900"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Hometown */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Hometown
              </label>
              <input
                type="text"
                value={formData.hometown}
                onChange={(e) =>
                  setFormData({ ...formData, hometown: e.target.value })
                }
                placeholder="e.g., Saint Petersburg, Russia"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            {/* Work */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Work as
              </label>
              <input
                type="text"
                value={formData.work_as}
                onChange={(e) =>
                  setFormData({ ...formData, work_as: e.target.value })
                }
                placeholder="e.g., Businesswoman"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            {/* Education */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Education
              </label>
              <input
                type="text"
                value={formData.education}
                onChange={(e) =>
                  setFormData({ ...formData, education: e.target.value })
                }
                placeholder="e.g., Bachelor of Software Engineering"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            {/* Languages */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Languages
              </label>
              <input
                type="text"
                value={formData.languages}
                onChange={(e) =>
                  setFormData({ ...formData, languages: e.target.value })
                }
                placeholder="e.g., English, Russian"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            {/* Relationship */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Relationship
              </label>
              <select
                value={formData.relationship_status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    relationship_status: e.target.value,
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select...</option>
                <option value="Single">Single</option>
                <option value="In a relationship">In a relationship</option>
                <option value="Married">Married</option>
                <option value="It's complicated">It's complicated</option>
              </select>
            </div>

            {/* Family Plans */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Family plans
              </label>
              <select
                value={formData.family_plans}
                onChange={(e) =>
                  setFormData({ ...formData, family_plans: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select...</option>
                <option value="No kids">No kids</option>
                <option value="Want kids">Want kids</option>
                <option value="Have kids">Have kids</option>
                <option value="Don't want kids">Don't want kids</option>
              </select>
            </div>

            {/* Smoke */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Smoke
              </label>
              <select
                value={formData.smoke}
                onChange={(e) =>
                  setFormData({ ...formData, smoke: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select...</option>
                <option value="Never">Never</option>
                <option value="Sometimes">Sometimes</option>
                <option value="Regularly">Regularly</option>
              </select>
            </div>

            {/* Drink */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Drink
              </label>
              <select
                value={formData.drink}
                onChange={(e) =>
                  setFormData({ ...formData, drink: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select...</option>
                <option value="Never">Never</option>
                <option value="Sometimes">Sometimes</option>
                <option value="Regularly">Regularly</option>
              </select>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
          <button
            onClick={onClose}
            disabled={isSaving}
            className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
