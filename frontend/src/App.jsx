import { useState } from "react";
import Login from "./components/login";
import ProfileSetup from "./components/ProfileSetup";
import Dashboard from "./components/Dashboard";

function App() {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user")) || null
  );
  const [profileCreated, setProfileCreated] = useState(
    localStorage.getItem("profileCreated") === "true"
  );

  if (!user) {
    return <Login setUser={setUser} />;
  }

  if (!profileCreated) {
    return <ProfileSetup user={user} onComplete={() => setProfileCreated(true)} />;
  }

  return <Dashboard user={user} />;
}

export default App;
