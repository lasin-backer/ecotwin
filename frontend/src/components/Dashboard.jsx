// Dashboard.jsx
import React, { useEffect, useState } from "react";

export default function Dashboard({ user }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(null);

  const [mission, setMission] = useState("");
  const [file, setFile] = useState(null);

  const [leaderboard, setLeaderboard] = useState([]);

  // Fetch quiz questions
  useEffect(() => {
    fetch("http://localhost:4000/api/quiz")
      .then((res) => res.json())
      .then((data) => setQuestions(data))
      .catch((err) => console.error("Quiz fetch error:", err));
  }, []);

  // Fetch leaderboard
  const fetchLeaderboard = () => {
    fetch("http://localhost:4000/api/leaderboard")
      .then((res) => res.json())
      .then((data) => setLeaderboard(data))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  // Handle quiz submit
  const handleQuizSubmit = () => {
    let correct = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.answer) correct++;
    });
    setScore(correct);
    const gainedXP = correct * 5;

    // Send XP to backend
    fetch("http://localhost:4000/api/updateXP", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: user.name, xp: gainedXP }),
    })
      .then((res) => res.json())
      .then((data) => {
        console.log("XP updated:", data);
        fetchLeaderboard();
      })
      .catch((err) => console.error(err));
  };

  // Handle mission submission
  const handleMissionSubmit = async (e) => {
    e.preventDefault();
    if (!mission) return alert("Enter a mission");

    const formData = new FormData();
    formData.append("name", user.name);
    formData.append("mission", mission);
    if (file) formData.append("photo", file);

    const res = await fetch("http://localhost:4000/api/submit", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    console.log("Submission response:", data);

    alert("Mission submitted!");
    setMission("");
    setFile(null);

    // Give 5 XP for submission
    fetch("http://localhost:4000/api/updateXP", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: user.name, xp: 5 }),
    })
      .then(() => fetchLeaderboard())
      .catch((err) => console.error(err));
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Welcome, {user.name} 🌱</h1>

      {/* Leaderboard */}
      <div className="mb-6 p-4 border rounded bg-white shadow">
        <h2 className="text-xl font-bold mb-2">Leaderboard 🏆</h2>
        <ul>
          {leaderboard.map((u, i) => (
            <li key={i} className="flex justify-between">
              <span>
                {i + 1}. {u.name}
              </span>
              <span>{u.xp} XP</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Quiz */}
      <div className="mb-6 p-4 border rounded bg-white shadow">
        <h2 className="text-xl font-bold mb-2">Quiz 🎮</h2>
        {questions.length === 0 ? (
          <p>Loading quiz…</p>
        ) : (
          <div>
            {questions.map((q) => (
              <div key={q.id} className="mb-4">
                <p className="font-semibold">{q.question}</p>
                {q.options.map((opt, idx) => (
                  <label key={idx} className="block">
                    <input
                      type="radio"
                      name={`q-${q.id}`}
                      checked={answers[q.id] === idx}
                      onChange={() =>
                        setAnswers({ ...answers, [q.id]: idx })
                      }
                    />{" "}
                    {opt}
                  </label>
                ))}
              </div>
            ))}
            <button
              className="mt-2 px-4 py-2 bg-green-500 text-white rounded"
              onClick={handleQuizSubmit}
            >
              Submit Quiz
            </button>
            {score !== null && <p>You got {score} correct!</p>}
          </div>
        )}
      </div>

      {/* Mission Submission */}
      <div className="p-4 border rounded bg-white shadow">
        <h2 className="text-xl font-bold mb-2">Submit Mission 📸</h2>
        <form onSubmit={handleMissionSubmit}>
          <input
            type="text"
            placeholder="Mission description"
            value={mission}
            onChange={(e) => setMission(e.target.value)}
            className="border p-2 w-full mb-2"
            required
          />
          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
            className="mb-2"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-500 text-white rounded"
          >
            Submit Mission
          </button>
        </form>
      </div>
    </div>
  );
}



