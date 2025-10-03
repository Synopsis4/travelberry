"use client";

export function MobileRecommendations() {
  const stories = [
    { id: 1, name: "Anatoly Pr.", gradient: "from-yellow-400 to-orange-500" },
    { id: 2, name: "Lolita Earns", gradient: "from-pink-400 to-purple-500" },
    { id: 3, name: "John Doe", gradient: "from-blue-400 to-cyan-500" },
  ];

  const suggestions = [
    { id: 1, name: "Nick Shelburne" },
    { id: 2, name: "Brittni Lando" },
    { id: 3, name: "Ivan Shevchenko" },
    { id: 4, name: "Sarah Connor" },
  ];

  const recommendations = [
    { id: 1, name: "UI/UX", color: "bg-blue-100 text-blue-700" },
    { id: 2, name: "Music", color: "bg-pink-100 text-pink-700", icon: "🎵" },
    { id: 3, name: "Cooking", color: "bg-orange-100 text-orange-700" },
    {
      id: 4,
      name: "Hiking",
      color: "bg-purple-100 text-purple-700",
      icon: "⛰️",
    },
  ];

  return (
    <div className="xl:hidden space-y-4 mb-6">
      {/* Stories */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900 mb-3">Stories</h2>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {stories.map((story) => (
            <div key={story.id} className="flex-shrink-0">
              <div
                className={`w-20 h-28 rounded-xl bg-gradient-to-br ${story.gradient} p-0.5`}
              >
                <div className="w-full h-full rounded-lg bg-gray-200"></div>
              </div>
              <p className="text-xs font-semibold text-gray-700 mt-1 text-center truncate w-20">
                {story.name}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Suggestions */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-gray-900">Suggestions</h2>
          <button className="text-xs text-primary-600 font-semibold">
            See all
          </button>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {suggestions.map((user) => (
            <div key={user.id} className="flex-shrink-0 text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center mb-2">
                <span className="text-white font-bold text-lg">
                  {user.name.charAt(0)}
                </span>
              </div>
              <p className="text-xs font-semibold text-gray-900 truncate w-16 mb-1">
                {user.name.split(" ")[0]}
              </p>
              <button className="px-3 py-1 bg-black text-white text-xs font-semibold rounded-md">
                Follow
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900 mb-3">
          Recommendations
        </h2>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {recommendations.map((rec) => (
            <div
              key={rec.id}
              className={`flex-shrink-0 ${rec.color} rounded-xl p-4 w-28 h-28 flex flex-col items-center justify-center`}
            >
              {rec.icon && <span className="text-3xl mb-1">{rec.icon}</span>}
              {rec.name === "UI/UX" && (
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center mb-1">
                  <svg
                    className="w-6 h-6 text-blue-600"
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
              )}
              {rec.name === "Cooking" && !rec.icon && (
                <div className="w-12 h-12 rounded-full bg-white mb-1"></div>
              )}
              <p className="font-bold text-sm text-center">{rec.name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}





