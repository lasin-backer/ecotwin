// ProfileSetup.jsx
import React, { useState } from "react";

export default function ProfileSetup({ onProfileComplete }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("Student");
  const [avatar, setAvatar] = useState("🌱");
  const [email, setEmail] = useState("");

  // Predefined eco avatars
  const avatars = ["🌱", "🐬", "🦋", "🌳", "🐢", "🌞", "🍀"];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name) return alert("Please enter your name");

    const profile = {
      name,
      role,
      avatar,
      email,
      xp: 0, // start XP at 0
    };

    // Pass profile data to parent component
    onProfileComplete(profile);
  };

  return (
    <div className="flex justify-center items-center h-screen bg-green-50">
      <div className="bg-white p-6 rounded shadow-md w-80">
        <h1 className="text-2xl font-bold mb-4 text-center">Profile Setup 🌿</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {/* Name input */}
          <input
            type="text"
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border p-2 rounded"
            required
          />

          {/* Email / School ID */}
          <input
            type="text"
            placeholder="Email or School ID (optional)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border p-2 rounded"
          />

          {/* Role selection */}
          <label className="font-semibold">Select Role:</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="border p-2 rounded"
          >
            <option>Student</option>
            <option>Teacher</option>
            <option>Parent</option>
          </select>

          {/* Avatar selection */}
          <label className="font-semibold">Choose Eco Avatar:</label>
          <div className="flex gap-2 flex-wrap">
            {avatars.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAvatar(a)}
                className={`p-2 border rounded ${
                  avatar === a ? "border-green-500" : ""
                }`}
              >
                {a}
              </button>
            ))}
          </div>

          <button
            type="submit"
            className="mt-4 px-4 py-2 bg-green-500 text-white rounded font-semibold"
          >
            Complete Setup
          </button>
        </form>
      </div>
    </div>
  );
}
