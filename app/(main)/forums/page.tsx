export default function ForumsPage() {
  return (
    <div className="text-center py-20">
      <div className="inline-block p-4 bg-purple-100 rounded-full mb-4">
        <svg
          className="w-16 h-16 text-purple-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"
          />
        </svg>
      </div>
      <h1 className="text-4xl font-bold text-gray-900 mb-4">Forums</h1>
      <p className="text-xl text-gray-600">
        Join discussions with fellow travelers! 🗣️
      </p>
      <p className="text-gray-500 mt-2">Coming soon...</p>
    </div>
  );
}





