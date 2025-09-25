// Dashboard.jsx
import React, { useState, useEffect } from "react";
import Quiz from "./Quiz";
import Leaderboard from "./Leaderboard";

export default function Dashboard({ user }) {
  const [xp, setXP] = useState(user.xp || 0);
  const [mission, setMission] = useState("");
  const [photo, setPhoto] = useState(null);
  const [submissions, setSubmissions] = useState([]);

  // Fetch user submissions on load
  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = () => {
    fetch("http://localhost:4000/api/submissions")
      .then(res => res.json())
      .then(data => setSubmissions(data))
      .catch(err => console.error(err));
  };

  const handleMissionSubmit = (e) => {
    e.preventDefault();
    if (!mission) return alert("Enter mission description");

    const formData = new FormData();
    formData.append("name", user.name);
    formData.append("mission", mission);
    if (photo) formData.append("photo", photo);

    fetch("http://localhost:4000/api/submit", {
      method: "POST",
      body: formData
    })
      .then(res => res.json())
      .then(data => {
        alert("Mission submitted! +10 XP");
        setXP(xp + 10);
        setMission("");
        setPhoto(null);
        fetchSubmissions();

        // Update backend XP
        fetch("http://localhost:4000/api/updateXP", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: user.name, xp: 10 })
        }).catch(err => console.error(err));
      })
      .catch(err => console.error(err));
  };

  const handleXPUpdate = (earnedXP) => {
    setXP(prev => prev + earnedXP);
  };

  const handleLogout = () => {
    localStorage.removeItem("ecoUser");
    window.location.reload();
  };

  return (
    <div className="p-4 bg-green-50 min-h-screen">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">
          Welcome {user.avatar} {user.name}
        </h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white p-2 rounded"
        >
          Logout
        </button>
      </div>

      {/* XP Bar */}
      <div className="mb-6">
        <p className="font-semibold">XP: {xp}</p>
        <div className="w-full bg-gray-300 rounded h-4">
          <div
            className="bg-green-500 h-4 rounded"
            style={{ width: `${Math.min(xp, 100)}%` }}
          ></div>
        </div>
      </div>

      {/* Quiz */}
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-2">Quiz</h2>
        <Quiz user={user} onXPUpdate={handleXPUpdate} />
      </div>

      {/* Mission Submission */}
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-2">Submit Eco Mission</h2>
        <form onSubmit={handleMissionSubmit} className="flex flex-col gap-2">
          <input
            type="text"
            placeholder="Describe your mission..."
            value={mission}
            onChange={(e) => setMission(e.target.value)}
            className="border p-2 rounded"
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhoto(e.target.files[0])}
          />
          <button
            type="submit"
            className="bg-green-500 text-white p-2 rounded"
          >
            Submit Mission
          </button>
        </form>
      </div>

      {/* Previous Submissions */}
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-2">Your Previous Submissions</h2>
        <ul className="list-disc pl-5">
          {submissions
            .filter(s => s.name === user.name)
            .map(sub => (
              <li key={sub.id} className="mb-2">
                {sub.mission}{" "}
                {sub.photo && (
                  <img
                    src={`http://localhost:4000${sub.photo}`}
                    alt="mission"
                    className="w-24 h-24 mt-1 rounded"
                  />
                )}
              </li>
            ))}
        </ul>
      </div>

      {/* Leaderboard */}
      <Leaderboard />
    </div>
  );
}
