// Leaderboard.jsx
import React, { useEffect, useState } from "react";

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);

  // Fetch leaderboard from backend
  const fetchLeaderboard = () => {
    fetch("http://localhost:4000/api/leaderboard")
      .then((res) => res.json())
      .then((data) => {
        // Sort descending by XP
        const sorted = data.sort((a, b) => (b.xp || 0) - (a.xp || 0));
        setLeaderboard(sorted);
      })
      .catch((err) => console.error("Leaderboard fetch error:", err));
  };

  useEffect(() => {
    fetchLeaderboard();
    // Optional: refresh leaderboard every 10 seconds
    const interval = setInterval(fetchLeaderboard, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-4 border rounded shadow bg-white max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Leaderboard 🏆</h2>
      {leaderboard.length === 0 ? (
        <p>Loading leaderboard…</p>
      ) : (
        <ul>
          {leaderboard.map((user, index) => (
            <li
              key={user.id || index}
              className="flex justify-between py-1 border-b last:border-b-0"
            >
              <span>
                {index + 1}. {user.name}
              </span>
              <span>{user.xp} XP</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}


