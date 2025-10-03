"use client";

interface AboutSectionProps {
  profile: any;
  isOwner: boolean;
  onEdit: () => void;
}

export function AboutSection({ profile, isOwner, onEdit }: AboutSectionProps) {
  const aboutItems = [
    { label: "Live in:", value: profile.region },
    { label: "Hometown:", value: profile.hometown },
    { label: "Work as:", value: profile.work_as },
    { label: "Education:", value: profile.education },
    { label: "Languages:", value: profile.languages },
    { label: "Relationship:", value: profile.relationship_status },
    { label: "Family plans:", value: profile.family_plans },
    { label: "Smoke:", value: profile.smoke },
    { label: "Drink:", value: profile.drink },
  ];

  const leftColumn = aboutItems.slice(0, 5);
  const rightColumn = aboutItems.slice(5);

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">About</h2>
        {isOwner && (
          <button
            onClick={onEdit}
            className="px-4 py-2 bg-pink-50 text-pink-600 font-semibold rounded-lg hover:bg-pink-100 transition-colors"
          >
            Edit
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
        {/* Left Column */}
        <div className="space-y-4">
          {leftColumn.map((item, index) => (
            <div key={index}>
              <p className="text-sm text-gray-500 mb-1">{item.label}</p>
              <p className="text-gray-900 font-medium">
                {item.value || "Not specified"}
              </p>
            </div>
          ))}
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {rightColumn.map((item, index) => (
            <div key={index}>
              <p className="text-sm text-gray-500 mb-1">{item.label}</p>
              <p className="text-gray-900 font-medium">
                {item.value || "Not specified"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}





