// Quiz.jsx
import React, { useEffect, useState } from "react";

export default function Quiz({ user, onXPUpdate }) {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(null);

  // Fetch quiz questions from backend
  useEffect(() => {
    fetch("http://localhost:4000/api/quiz")
      .then((res) => res.json())
      .then((data) => setQuestions(data))
      .catch((err) => console.error("Quiz fetch error:", err));
  }, []);

  const handleAnswerChange = (qId, optionIndex) => {
    setAnswers({ ...answers, [qId]: optionIndex });
  };

  const handleSubmit = () => {
    let correctCount = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.answer) correctCount++;
    });
    setScore(correctCount);

    // Calculate XP (5 XP per correct answer)
    const gainedXP = correctCount * 5;

    // Send XP to backend
    fetch("http://localhost:4000/api/updateXP", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: user.name, xp: gainedXP }),
    })
      .then((res) => res.json())
      .then((data) => {
        console.log("XP updated:", data);
        if (onXPUpdate) onXPUpdate(); // optional callback to refresh leaderboard
      })
      .catch((err) => console.error("XP update error:", err));
  };

  return (
    <div className="p-4 border rounded bg-white shadow mb-6">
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
                    onChange={() => handleAnswerChange(q.id, idx)}
                  />{" "}
                  {opt}
                </label>
              ))}
            </div>
          ))}

          <button
            className="mt-2 px-4 py-2 bg-green-500 text-white rounded"
            onClick={handleSubmit}
          >
            Submit Quiz
          </button>

          {score !== null && (
            <p className="mt-2 font-semibold">
              You got {score} / {questions.length} correct! 🎉
            </p>
          )}
        </div>
      )}
    </div>
  );
}

