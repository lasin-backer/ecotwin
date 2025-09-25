// Leaderboard.jsx
import React, { useEffect, useState } from "react";

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);

  // Fetch leaderboard from backend
  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = () => {
    fetch("http://localhost:4000/api/leaderboard")
      .then(res => res.json())
      .then(data => setLeaderboard(data))
      .catch(err => console.error("Error fetching leaderboard:", err));
  };

  return (
    <div className="card p-4 bg-white rounded shadow-md mb-6">
      <h2 className="text-xl font-bold mb-2">Leaderboard</h2>
      <ol className="list-decimal pl-5">
        {leaderboard.map((user, idx) => (
          <li key={idx} className="mb-1">
            <span className="font-semibold">{user.name}</span> - XP: {user.xp || 0}
          </li>
        ))}
      </ol>
    </div>
  );
}
