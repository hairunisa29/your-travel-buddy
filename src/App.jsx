import { useState } from "react";
import axios from "axios";

import Card from "./components/Card";
import Hero from "./assets/hero.svg";

function App() {
  const [query, setQuery] = useState("");
  const [countries, setCountries] = useState([]);
  const [suggestion, setSuggestion] = useState({
    country: "",
    capital: "",
    attractions: [],
  });

  const searchCountry = async () => {
    const result = await axios.get(
      `${
        import.meta.env.VITE_API_COUNTRY_URL
      }/name/${query}?fields=name,capital,flags`
    );
    setCountries(result.data);
    setSuggestion(null);
  };

  const clickCountry = async (country, capital) => {
    try {
      const response = await axios.post(
        import.meta.env.VITE_GROQ_API_URL,
        {
          model: "llama-3.1-8b-instant",
          messages: [
            {
              role: "system",
              content: "You are a travel guide. Always respond in valid JSON.",
            },
            {
              role: "user",
              content: `Suggest 3 tourist attractions in ${capital} the capital city of ${country}. 
                      Return the response ONLY in this JSON format:
                      {
                        "attractions": [
                          {"name": "Attraction 1", "reason": "Why it's worth visiting"},
                          {"name": "Attraction 2", "reason": "Why it's worth visiting"},
                          {"name": "Attraction 3", "reason": "Why it's worth visiting"}
                        ]
                      }`,
            },
          ],
          max_tokens: 200,
        },
        {
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
            "Content-Type": "application/json",
          },
        }
      );

      const raw = response.data.choices[0].message.content;
      const parsed = JSON.parse(raw);

      setSuggestion({
        country,
        capital,
        attractions: parsed.attractions || [],
      });
    } catch (error) {
      console.error("Error fetching attractions:", error);
      setSuggestion(null);
    }
  };

  return (
    <div className="m-12 flex flex-col gap-4 items-center">
      <h1 className="font-bold text-3xl text-center">Your Travel Buddy</h1>
      <img src={Hero} alt="hero" className="w-1/3" />
      <p className="text-xl">
        Search your next destination country and we'll suggest you places to
        visit
      </p>

      <div className="relative w-1/2">
        <input
          type="text"
          id="Search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mt-0.5 w-full rounded-full border-gray-300 px-10 py-4 shadow-sm text-sm md:text-xl focus:outline-0"
        />

        <span className="absolute inset-y-0 right-6 grid w-8 place-content-center">
          <button
            type="button"
            onClick={searchCountry}
            className="rounded-full p-1.5 text-gray-700 transition-colors hover:bg-gray-100"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
              stroke="currentColor"
              className="size-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
              />
            </svg>
          </button>
        </span>
      </div>

      {countries.length > 0 && (
        <div className="flex gap-4 mt-12">
          {countries.map((country, index) => (
            <Card
              key={`${index}-${country.name.official}`}
              name={country.name.official}
              img={country.flags.png}
              onClick={() =>
                clickCountry(country.name.official, country.capital?.[0] || "")
              }
            />
          ))}
        </div>
      )}

      <div>
        {suggestion &&
          suggestion.attractions.length > 0 && (
            <div className="mt-8 bg-white rounded-xl shadow-md p-6 w-full max-w-xl">
              <h2 className="font-bold text-lg mb-2">
                Top Attractions in{" "}
                <span className="text-blue-700">{suggestion.capital}</span> the
                capital city of{" "}
                <span className="text-blue-700">{suggestion.country}</span>
              </h2>
              <ul className="list-disc pl-5 space-y-2">
                {suggestion.attractions.map((item, idx) => (
                  <li key={idx}>
                    <span className="font-semibold">{item.name}:</span>{" "}
                    {item.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}
      </div>
    </div>
  );
}

export default App;
