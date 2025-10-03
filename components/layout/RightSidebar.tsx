"use client";

import { useState } from "react";

const stories = [
  {
    id: 1,
    name: "Anatoly Pr...",
    image: "/stories/anatoly.jpg",
    gradient: "from-yellow-400 to-orange-500",
  },
  {
    id: 2,
    name: "Lolita Earns",
    image: "/stories/lolita.jpg",
    gradient: "from-pink-400 to-purple-500",
  },
];

const suggestions = [
  { id: 1, name: "Nick Shelburne", username: "nick_shelburne" },
  { id: 2, name: "Brittni Lando", username: "brittni_lando" },
  { id: 3, name: "Ivan Shevchenko", username: "ivan_shev" },
];

const recommendations = [
  { id: 1, name: "UI/UX", color: "bg-blue-100 text-blue-700" },
  { id: 2, name: "Music", color: "bg-pink-100 text-pink-700", icon: "🎵" },
  { id: 3, name: "Cooking", color: "bg-orange-100 text-orange-700" },
  { id: 4, name: "Hiking", color: "bg-purple-100 text-purple-700", icon: "⛰️" },
];

export function RightSidebar() {
  return (
    <aside className="hidden xl:block w-80 bg-white border-l border-gray-200 fixed right-0 top-16 bottom-0 overflow-y-auto z-30">
      <div className="p-6 space-y-8">
        {/* Stories Section */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Stories</h2>
          <div className="flex gap-4">
            {stories.map((story) => (
              <div key={story.id} className="relative cursor-pointer group">
                <div
                  className={`w-28 h-36 rounded-2xl bg-gradient-to-br ${story.gradient} p-1`}
                >
                  <div className="w-full h-full rounded-xl bg-gray-200 overflow-hidden">
                    {/* Placeholder for story image */}
                    <div className="w-full h-full bg-gradient-to-br from-gray-300 to-gray-400"></div>
                  </div>
                </div>
                <div className="absolute bottom-2 left-2 right-2">
                  <div className="w-8 h-8 rounded-full bg-white border-2 border-primary-500 mb-1 mx-auto"></div>
                  <p className="text-xs font-semibold text-white text-center truncate px-1">
                    {story.name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Suggestions Section */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Suggestions</h2>
          <div className="space-y-3">
            {suggestions.map((user) => (
              <div key={user.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center">
                    <span className="text-white font-bold">
                      {user.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">
                      {user.name}
                    </p>
                    <p className="text-xs text-gray-500">@{user.username}</p>
                  </div>
                </div>
                <button className="px-4 py-2 bg-black text-white text-xs font-semibold rounded-lg hover:bg-gray-800 transition-colors">
                  Follow
                </button>
              </div>
            ))}
          </div>
          <button className="mt-4 text-sm text-primary-600 hover:text-primary-700 font-semibold">
            See all
          </button>
        </div>

        {/* Recommendations Section */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Recommendations
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {recommendations.map((rec) => (
              <div
                key={rec.id}
                className={`${rec.color} rounded-2xl p-4 cursor-pointer hover:scale-105 transition-transform`}
              >
                <div className="aspect-square flex items-center justify-center">
                  {rec.icon ? (
                    <span className="text-4xl">{rec.icon}</span>
                  ) : rec.name === "UI/UX" ? (
                    <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center">
                      <svg
                        className="w-8 h-8 text-blue-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                  ) : rec.name === "Cooking" ? (
                    <div className="w-16 h-16 rounded-full bg-white overflow-hidden">
                      <div className="w-full h-full bg-gradient-to-br from-orange-300 to-orange-500"></div>
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-white"></div>
                  )}
                </div>
                <p className="mt-2 font-bold text-center">{rec.name}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
