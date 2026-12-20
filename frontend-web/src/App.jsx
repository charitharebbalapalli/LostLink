
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";

import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import BrowseItems from "./pages/BrowseItems";
import Location from "./pages/Location";
import ReportLost from "./pages/ReportLost";
import ReportFound from "./pages/ReportFound";
import About from "./pages/About";

import Login from "./pages/Login";
import Register from "./pages/Register";

import VoiceAssistant from "./components/VoiceAssistant";
import Profile from "./pages/Profile";
import "./App.css";

import Admin from "./pages/Admin";

// Check whether the user is logged in
function ProtectedLayout() {
  const token = sessionStorage.getItem("lostlink_token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content">
        <Outlet />
      </main>

      <VoiceAssistant />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Protected Pages */}
        <Route element={<ProtectedLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/browse" element={<BrowseItems />} />
          <Route path="/location" element={<Location />} />
          <Route path="/report-lost" element={<ReportLost />} />
          <Route path="/report-found" element={<ReportFound />} />
          <Route path="/about" element={<About />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/admin" element={<Admin />} />
        </Route>

        {/* Unknown URLs */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
