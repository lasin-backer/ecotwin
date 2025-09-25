// Quiz.jsx
import React, { useEffect, useState } from "react";

export default function Quiz({ user, onXPUpdate }) {
  const [quiz, setQuiz] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    fetch("http://localhost:4000/api/quiz")
      .then(res => res.json())
      .then(data => setQuiz(data))
      .catch(err => console.error("Error fetching quiz:", err));
  }, []);

  const handleOptionSelect = (index) => {
    setSelectedOption(index);
  };

  const handleSubmit = () => {
    const correctAnswer = quiz[currentIndex].answer;
    if (selectedOption === correctAnswer) setScore(score + 1);

    setShowResult(true);

    // Add XP to backend
    fetch("http://localhost:4000/api/updateXP", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: user.name, xp: 5 }) // 5 XP per question
    })
      .then(res => res.json())
      .then(() => onXPUpdate(5))
      .catch(err => console.error(err));
  };

  const handleNext = () => {
    setSelectedOption(null);
    setShowResult(false);
    setCurrentIndex(currentIndex + 1);
  };

  if (!quiz.length) return <p>Loading quiz…</p>;

  if (currentIndex >= quiz.length) {
    return (
      <div className="card">
        <h2>Quiz Completed!</h2>
        <p>Your score: {score} / {quiz.length}</p>
      </div>
    );
  }

  const currentQuestion = quiz[currentIndex];

  return (
    <div className="card">
      <h2 className="mb-2">Question {currentIndex + 1}:</h2>
      <p className="mb-4">{currentQuestion.question}</p>
      <div className="quiz-options mb-4">
        {currentQuestion.options.map((opt, idx) => (
          <label key={idx} className={`block p-2 mb-2 border rounded cursor-pointer ${selectedOption === idx ? "bg-green-200" : ""}`}>
            <input
              type="radio"
              name="option"
              value={idx}
              checked={selectedOption === idx}
              onChange={() => handleOptionSelect(idx)}
              className="mr-2"
            />
            {opt}
          </label>
        ))}
      </div>

      {!showResult ? (
        <button className="bg-green p-2 rounded" onClick={handleSubmit} disabled={selectedOption === null}>
          Submit
        </button>
      ) : (
        <div>
          {selectedOption === currentQuestion.answer ? (
            <p className="text-green-700 font-bold">Correct! +5 XP</p>
          ) : (
            <p className="text-red-700 font-bold">Wrong! Correct answer: {currentQuestion.options[currentQuestion.answer]}</p>
          )}
          <button className="bg-blue p-2 rounded mt-2" onClick={handleNext}>
            Next
          </button>
        </div>
      )}
    </div>
  );
}
