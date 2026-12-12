import React, { useState } from "react";
import {
  Link,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useLocation,
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CreateEvent from "./pages/CreateEvent";
import Builder from "./pages/Builder";
import PublicEvent from "./pages/PublicEvent";
import Participants from "./pages/Participants";

function Private({ children }) {
  return localStorage.getItem("token") ? (
    children
  ) : (
    <Navigate to="/login" replace />
  );
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(
    Boolean(localStorage.getItem("token")),
  );

  const navigate = useNavigate();
  const location = useLocation();

  // Check whether the current page is a public event page
  const isPublicEventPage = location.pathname.startsWith("/event/");

  function logout() {
    localStorage.removeItem("token");
    setLoggedIn(false);
    navigate("/login");
  }

  return (
    <>
      {!isPublicEventPage && (
        <header className="topbar">
          <Link className="brand" to="/">
            EventHub
          </Link>

          <nav>
            {loggedIn ? (
              <>
                <Link to="/dashboard">Dashboard</Link>
                <button className="link-button" onClick={logout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/register">Create organization</Link>
              </>
            )}
          </nav>
        </header>
      )}

      <main className="container">
        <Routes>
          <Route
            path="/"
            element={
              loggedIn ? <Navigate to="/dashboard" /> : <Navigate to="/login" />
            }
          />

          <Route
            path="/login"
            element={<Login onLogin={() => setLoggedIn(true)} />}
          />

          <Route
            path="/register"
            element={<Register onLogin={() => setLoggedIn(true)} />}
          />

          <Route
            path="/dashboard"
            element={
              <Private>
                <Dashboard />
              </Private>
            }
          />

          <Route
            path="/events/new"
            element={
              <Private>
                <CreateEvent />
              </Private>
            }
          />

          <Route
            path="/events/:id/builder"
            element={
              <Private>
                <Builder />
              </Private>
            }
          />

          <Route
            path="/events/:id/participants"
            element={
              <Private>
                <Participants />
              </Private>
            }
          />

          <Route path="/event/:slug" element={<PublicEvent />} />

          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
    