import "./App.css";
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { fetchAuthSession, signInWithRedirect } from "aws-amplify/auth";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import GameDetail from "./pages/GameDetail";
import Games from "./pages/Games";

function App() {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isSignedIn, setIsSignedIn] = useState(false);

  async function checkAuth() {
    try {
      const session = await fetchAuthSession();
      const token = session.tokens?.accessToken?.toString();
      setIsSignedIn(!!token);
    } catch {
      setIsSignedIn(false);
    } finally {
      setIsCheckingAuth(false);
    }
  }

  useEffect(() => {
    checkAuth();
  }, []);

  if (isCheckingAuth) {
    return <div className="container">Checking login...</div>;
  }

  if (!isSignedIn) {
    return (
      <div className="login-page">
        <h1>GameTracker</h1>
        <p>A Letterboxd-style game review tracker.</p>
        <button onClick={() => signInWithRedirect()}>
          Login with Cognito
        </button>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/games" element={<Games />} />
        <Route path="/games/:gameId" element={<GameDetail />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;