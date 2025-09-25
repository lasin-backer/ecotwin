// ProfileSetup.jsx
import React, { useState } from "react";

export default function ProfileSetup({ onProfileComplete }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Student");
  const [avatar, setAvatar] = useState("🌱");

  const avatars = ["🌱", "🐬", "🦋", "🌳", "🐢"];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name) return alert("Please enter your name");

    const profile = {
      name,
      email,
      role,
      avatar,
      xp: 0 // initial XP
    };

    localStorage.setItem("ecoUser", JSON.stringify(profile));
    onProfileComplete(profile);
  };

  return (
    <div className="flex justify-center items-center h-screen bg-green-50">
      <div className="bg-white p-6 rounded shadow-md w-80">
        <h1 className="text-2xl font-bold mb-4 text-center">Profile Setup 🌿</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border p-2 rounded"
            required
          />
          <input
            type="email"
            placeholder="Enter email or school ID (optional)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border p-2 rounded"
          />

          <label className="font-semibold">Role:</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="border p-2 rounded"
          >
            <option>Student</option>
            <option>Teacher</option>
            <option>Parent</option>
          </select>

          <label className="font-semibold">Choose Avatar:</label>
          <div className="flex gap-2">
            {avatars.map((av, idx) => (
              <span
                key={idx}
                className={`p-2 text-2xl cursor-pointer border rounded ${
                  avatar === av ? "border-green-500 bg-green-100" : ""
                }`}
                onClick={() => setAvatar(av)}
              >
                {av}
              </span>
            ))}
          </div>

          <button
            type="submit"
            className="bg-green-500 text-white p-2 rounded mt-2 hover:bg-green-600"
          >
            Start Eco Journey
          </button>
        </form>
      </div>
    </div>
  );
}
