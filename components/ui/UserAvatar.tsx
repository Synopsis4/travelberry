"use client";

interface UserAvatarProps {
  userId?: string;
  username: string;
  avatarUrl?: string;
  isOnline?: boolean;
  size?: "sm" | "md" | "lg";
  showStatus?: boolean;
  className?: string;
}

export function UserAvatar({
  username,
  avatarUrl,
  isOnline = false,
  size = "md",
  showStatus = true,
  className = "",
}: UserAvatarProps) {
  const sizeClasses = {
    sm: "w-10 h-10",
    md: "w-12 h-12",
    lg: "w-14 h-14",
  };

  const statusSizeClasses = {
    sm: "w-3 h-3",
    md: "w-3.5 h-3.5",
    lg: "w-4 h-4",
  };

  const statusPositionClasses = {
    sm: "-bottom-0.5 -right-0.5",
    md: "-bottom-0.5 -right-0.5",
    lg: "-bottom-1 -right-1",
  };

  return (
    <div className={`relative flex-shrink-0 ${className}`}>
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={username}
          className={`${sizeClasses[size]} rounded-full object-cover ring-2 ring-transparent hover:ring-primary-400 transition-all`}
        />
      ) : (
        <div
          className={`${sizeClasses[size]} rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center ring-2 ring-transparent hover:ring-primary-400 transition-all`}
        >
          <span className="text-white font-bold text-lg">
            {username.charAt(0).toUpperCase()}
          </span>
        </div>
      )}

      {/* Status Indicator */}
      {showStatus && (
        <div
          className={`absolute ${statusPositionClasses[size]} ${
            statusSizeClasses[size]
          } rounded-full border-2 border-white ${
            isOnline
              ? "bg-green-400 shadow-lg shadow-green-400/50"
              : "bg-blue-400"
          }`}
          title={isOnline ? "Online" : "Offline"}
        />
      )}
    </div>
  );
}



