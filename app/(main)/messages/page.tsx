export default function MessagesPage() {
  return (
    <div className="text-center py-20">
      <div className="inline-block p-4 bg-primary-100 rounded-full mb-4">
        <svg
          className="w-16 h-16 text-primary-600"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
          />
        </svg>
      </div>
      <h1 className="text-4xl font-bold text-gray-900 mb-4">Messages</h1>
      <p className="text-xl text-gray-600">Chat with your travel buddies! 💬</p>
      <p className="text-gray-500 mt-2">Coming soon...</p>
    </div>
  );
}





