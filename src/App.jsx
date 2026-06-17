import { useEffect, useState } from "react";
import Header from "./components/Header";

function App() {
  const [cities, setCities] = useState(() => {
    if (typeof window === "undefined") return [];

    try {
      const stored = localStorage.getItem("weatherCities");
      return stored ? JSON.parse(stored) : [];
    } catch (err) {
      console.error("Failed to load cities from localStorage:", err);
      return [];
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const weatherConditions = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    61: "Rain",
    71: "Snow",
    95: "Thunderstorm",
  };

  const clearCity = (cityId) => {
    setCities((prevCities) => prevCities.filter((item) => item.id !== cityId));
  };

  const clearAllCities = () => {
    setCities([]);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      localStorage.setItem("weatherCities", JSON.stringify(cities));
    } catch (err) {
      console.error("Failed to save cities to localStorage:", err);
    }
  }, [cities]);

  // API الأول - جلب بيانات المدينة (الموقع والـ coordinates)
  const searchCity = async (cityName) => {
    setLoading(true);
    setError("");

    try {
      // الطلب الأول: البحث عن المدينة
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${cityName}&count=1&language=en&format=json`,
      );
      const data = await response.json();

      if (!data.results || data.results.length === 0) {
        setError("City not found");
        setLoading(false);
        return;
      }

      const city = data.results[0];

      // إذا المدينة موجودة مسبقاً، نخليها في القائمة بدون تكرار
      const alreadyAdded = cities.some((item) => item.id === city.id);
      if (alreadyAdded) {
        setError("City already added");
        setLoading(false);
        return;
      }

      // الطلب الثاني: جلب حالة الطقس باستخدام latitude و longitude
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current_weather=true`,
      );
      const weatherData = await weatherResponse.json();

      setCities((prevCities) =>
        [
          ...prevCities,
          {
            id: city.id,
            location: city,
            weather: weatherData.current_weather,
          },
        ].sort((a, b) => a.location.name.localeCompare(b.location.name)),
      );
    } catch (err) {
      setError("Failed to fetch data. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-10 py-8">
      <Header onSearch={searchCity} />

      {/* عرض حالة التحميل */}
      {loading && <p className="text-center mt-4 text-lg">Loading...</p>}

      {/* عرض الأخطاء */}
      {error && (
        <p className="text-center mt-4 text-red-500 text-lg">{error}</p>
      )}

      {/* عرض نتائج الطقس */}
      {cities.length > 0 && (
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={clearAllCities}
            className="px-4 py-2 mb-4 rounded-lg bg-red-500 text-white font-semibold hover:bg-red-600 transition"
          >
            Clear All
          </button>
        </div>
      )}
      {cities.length > 0 && (
        <div className="space-y-6 mt-10">
          {cities.map((item) => (
            <div key={item.id} className="bg-blue-50 p-8 rounded-lg relative">
              <button
                type="button"
                onClick={() => clearCity(item.id)}
                className="absolute top-4 right-4 p-2 rounded-full bg-gray-50 shadow-sm text-2xl text-gray-500 hover:text-red-600 transition"
                aria-label="Delete city"
              >
                🗑️
              </button>

              <div className="grid grid-cols-2 gap-6">
                {/* معلومات المدينة */}
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    {item.location.name}, {item.location.country}
                  </h2>
                  <p className="text-gray-600 mt-2">
                    📍 Location: {item.location.latitude.toFixed(2)}°N,{" "}
                    {item.location.longitude.toFixed(2)}°E
                  </p>
                  <p className="text-gray-600">
                    🕐 Timezone: {item.location.timezone}
                  </p>
                  <p className="text-gray-600">
                    👥 Population: {item.location.population?.toLocaleString()}
                  </p>
                </div>

                {/* حالة الطقس الحالية */}
                <div className="bg-white p-6 rounded-lg">
                  <h3 className="text-xl font-bold mb-4">Current Weather</h3>
                  <div className="space-y-3">
                    <p className="text-lg">
                      🌡️ Temperature:{" "}
                      <span className="font-bold">
                        {item.weather.temperature}°C
                      </span>
                    </p>
                    <p className="text-lg">
                      💨 Windspeed:{" "}
                      <span className="font-bold">
                        {item.weather.windspeed} km/h
                      </span>
                    </p>
                    <p className="text-lg">
                      ⏰ Time:{" "}
                      <span className="font-bold">{item.weather.time}</span>
                    </p>
                    <p className="text-lg">
                      📊 Weather Condition:{" "}
                      <span className="font-bold">
                        {weatherConditions[item.weather.weathercode] ||
                          `Code ${item.weather.weathercode}`}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
