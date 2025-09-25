// App.jsx
import React, { useState, useEffect } from "react";
import Login from "./components/Login";
import ProfileSetup from "./components/ProfileSetup";
import Dashboard from "./components/Dashboard";

export default function App() {
  const [user, setUser] = useState(null);
  const [profileCompleted, setProfileCompleted] = useState(false);

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem("ecoUser");
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      setUser(parsed);
      setProfileCompleted(true); // assume profile is done
    }
  }, []);

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setProfileCompleted(false); // now go to profile setup
  };

  const handleProfileComplete = (profile) => {
    setUser(profile);
    setProfileCompleted(true);
  };

  if (!user) {
    // Show login page first
    return <Login onLogin={handleLogin} />;
  }

  if (!profileCompleted) {
    // Show profile setup after login
    return <ProfileSetup onProfileComplete={handleProfileComplete} />;
  }

  // Once profile is complete, show dashboard
  return <Dashboard user={user} />;
}


