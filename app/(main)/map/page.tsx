export default function MapPage() {
  return (
    <div className="text-center py-20">
      <div className="inline-block p-4 bg-blue-100 rounded-full mb-4">
        <svg
          className="w-16 h-16 text-blue-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
          />
        </svg>
      </div>
      <h1 className="text-4xl font-bold text-gray-900 mb-4">Travel Map</h1>
      <p className="text-xl text-gray-600">
        Explore destinations around the world! 🗺️
      </p>
      <p className="text-gray-500 mt-2">Coming soon...</p>
    </div>
  );
}





