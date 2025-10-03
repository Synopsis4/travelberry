"use client";

import { useState } from "react";
import Link from "next/link";

interface Trip {
  id: string;
  location: string;
  country?: string;
  visit_date?: string;
  is_favorite: boolean;
  notes?: string;
  avatar_url?: string;
}

interface TripsSectionProps {
  trips: Trip[];
  isOwner: boolean;
  onUpdate: () => void;
}

export function TripsSection({ trips, isOwner, onUpdate }: TripsSectionProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTrip, setNewTrip] = useState({
    location: "",
    country: "",
  });

  const handleAddTrip = async () => {
    if (!newTrip.location.trim()) return;

    try {
      const response = await fetch("/api/profile/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location: newTrip.location,
          country: newTrip.country,
        }),
      });

      if (response.ok) {
        onUpdate();
        setShowAddModal(false);
        setNewTrip({ location: "", country: "" });
      }
    } catch (error) {
      console.error("Add trip error:", error);
    }
  };

  const handleDeleteTrip = async (tripId: string) => {
    if (!confirm("Delete this trip?")) return;

    try {
      const response = await fetch("/api/profile/trips", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId }),
      });

      if (response.ok) {
        onUpdate();
      }
    } catch (error) {
      console.error("Delete trip error:", error);
    }
  };

  const getCityInitials = (location: string) => {
    const words = location.split(" ");
    if (words.length >= 2) {
      return words[0][0] + words[1][0];
    }
    return location.substring(0, 2);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">My trips</h2>
        {isOwner && (
          <button
            onClick={() => setShowAddModal(true)}
            className="text-pink-500 font-semibold hover:text-pink-600 flex items-center gap-1"
          >
            Add new trip
            <span className="text-2xl">+</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {trips.map((trip) => (
          <div
            key={trip.id}
            className="flex flex-col items-center text-center group relative"
          >
            <Link
              href={`/trips/${trip.id}`}
              className="flex flex-col items-center hover:opacity-80 transition-opacity"
            >
              {trip.avatar_url ? (
                <div className="w-20 h-20 rounded-full mb-2 overflow-hidden ring-2 ring-transparent group-hover:ring-primary-400 transition-all">
                  <img
                    src={trip.avatar_url}
                    alt={trip.location}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center text-white font-bold text-xl mb-2 ring-2 ring-transparent group-hover:ring-primary-400 transition-all ${
                    trip.is_favorite
                      ? "bg-gradient-to-br from-green-400 to-green-600"
                      : "bg-gradient-to-br from-gray-400 to-gray-600"
                  }`}
                >
                  {getCityInitials(trip.location).toUpperCase()}
                </div>
              )}
              <p className="font-semibold text-gray-900 text-sm group-hover:text-primary-600 transition-colors">
                {trip.location}
              </p>
            </Link>
            {isOwner && (
              <button
                onClick={() => handleDeleteTrip(trip.id)}
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10"
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Add Trip Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              Add New Trip
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  City/Location *
                </label>
                <input
                  type="text"
                  value={newTrip.location}
                  onChange={(e) =>
                    setNewTrip({ ...newTrip, location: e.target.value })
                  }
                  placeholder="e.g., Berlin"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Country
                </label>
                <input
                  type="text"
                  value={newTrip.country}
                  onChange={(e) =>
                    setNewTrip({ ...newTrip, country: e.target.value })
                  }
                  placeholder="e.g., Germany"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleAddTrip}
                  disabled={!newTrip.location.trim()}
                  className="flex-1 px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add Trip
                </button>
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setNewTrip({ location: "", country: "" });
                  }}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
