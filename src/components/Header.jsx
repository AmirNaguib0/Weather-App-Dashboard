import { useState } from "react";

export default function Header({ onSearch }) {
  const [input, setInput] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      onSearch(input);
      setInput("");
    }
  };

  return (
    <header className="mb-8">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <div className="text-3xl bg-gray-100 rounded p-2">🌦️</div>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Weather App Dashboard
            </h1>
            <h3 className="text-sm text-gray-500">
              Real-time Weather Updates every 15 seconds for your favorite
              cities
            </h3>
          </div>
        </div>
        <div className="text-lg font-bold text-red-500 bg-gray-100 rounded-full px-2 py-1">
          🔴 Live
        </div>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search for a city..."
          className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          className="px-6 py-3 bg-blue-500 text-white font-bold rounded-lg hover:bg-blue-600 transition"
        >
          🔍 Search
        </button>
      </form>
    </header>
  );
}
