
import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useLocation
} from "react-router-dom";

import {
  Package,
  LogOut,
  UserRound,
  ChevronDown,
  ShieldCheck
} from "lucide-react";

import "../App.css";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      const token = sessionStorage.getItem("lostlink_token");

      if (!token) {
        setUser(null);
        return;
      }

      try {
        const response = await fetch(
          "http://127.0.0.1:5000/api/me",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (!response.ok) {
          throw new Error("Unable to fetch account details");
        }

        const data = await response.json();
        setUser(data);

        sessionStorage.setItem(
          "lostlink_user",
          JSON.stringify(data)
        );

      } catch (error) {
        console.error("Account Error:", error);

        const savedUser = sessionStorage.getItem("lostlink_user");

        if (savedUser) {
          try {
            setUser(JSON.parse(savedUser));
          } catch {
            setUser(null);
          }
        }
      }
    };

    fetchUser();
  }, [location.pathname]);

  function handleLogout() {
    sessionStorage.removeItem("lostlink_token");
    sessionStorage.removeItem("lostlink_user");

    setUser(null);
    setMenuOpen(false);

    navigate("/login", { replace: true });
  }

  return (
    <nav className="navbar">

      <Link to="/" className="logo">
        <span className="logo-icon">
          <Package size={25} />
        </span>
        LostLink
      </Link>

      <div className="nav-links">

        <Link to="/">Home</Link>
        <Link to="/browse">Browse Items</Link>
        <Link to="/location">Location</Link>
        <Link to="/report-lost">Report Lost</Link>
        <Link to="/report-found">Report Found</Link>
        <Link to="/about">About</Link>

        {user ? (
          <div className="account-menu">

            <button
              className="account-button"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <UserRound size={18} />

              <span>
                {user.name}
              </span>

              <ChevronDown size={16} />
            </button>

            {menuOpen && (
              <div className="account-dropdown">

                <div className="account-info">
                  <strong>{user.name}</strong>
                  <small>{user.email}</small>
                </div>

                <Link
                to="/profile"
                onClick={() => setMenuOpen(false)}
                >
                <UserRound size={16} />
                 My Account
             </Link>

            {user?.role === "admin" && (
            <Link
            to="/admin"
            onClick={() => setMenuOpen(false)}
             >
             <ShieldCheck size={16} />
             Admin Dashboard
              </Link>
               )}
                <button onClick={handleLogout}>
                  <LogOut size={16} />
                  Logout
                </button>

              </div>
            )}

          </div>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}

      </div>
    </nav>
  );
}

export default Navbar;
