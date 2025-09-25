// Login.jsx
import React, { useState } from "react";

export default function Login({ onLogin }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("Student");
  const [avatar, setAvatar] = useState("🌱");
  const [email, setEmail] = useState("");

  const avatars = ["🌱", "🐬", "🦋", "🌳", "🐢"]; // Eco avatars

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name) return alert("Enter your name");
    const user = {
      name,
      role,
      avatar,
      email,
      xp: 0, // start with 0 XP
    };
    // Pass user to parent (Dashboard)
    onLogin(user);
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-green-50">
      <div className="bg-white p-6 rounded shadow-md w-80">
        <h1 className="text-2xl font-bold mb-4 text-center">EcoTwin Login 🌿</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="text"
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border p-2 rounded"
            required
          />

          <input
            type="email"
            placeholder="Email (optional)"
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

          <label className="font-semibold">Choose Eco Avatar:</label>
          <div className="flex gap-2">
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
            Start Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}
