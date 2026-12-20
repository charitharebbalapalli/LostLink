
import { useEffect, useState } from "react";
import { UserRound, Mail, Phone, ShieldCheck } from "lucide-react";
import "./Profile.css";

function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      const token = sessionStorage.getItem("lostlink_token");

      if (!token) {
        setError("Please login to view your profile.");
        setLoading(false);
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

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load profile.");
        }

        setUser(data);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return <div className="profile-page">Loading profile...</div>;
  }

  if (error) {
    return <div className="profile-page profile-error">{error}</div>;
  }

  if (!user) return null;

  return (
    <div className="profile-page">

      <div className="profile-card">

        <div className="profile-heading">
          <div className="profile-avatar">
            <UserRound size={38} />
          </div>

          <h2>My Account</h2>
          <p>Manage your LostLink account information</p>
        </div>

        <div className="profile-details">

          <div className="profile-detail">
            <UserRound />
            <div>
              <small>Full Name</small>
              <strong>{user.name}</strong>
            </div>
          </div>

          <div className="profile-detail">
            <Mail />
            <div>
              <small>Email Address</small>
              <strong>{user.email}</strong>
            </div>
          </div>

          <div className="profile-detail">
            <Phone />
            <div>
              <small>Phone Number</small>
              <strong>{user.phone || "Not available"}</strong>
            </div>
          </div>

          <div className="profile-detail">
            <ShieldCheck />
            <div>
              <small>Account ID</small>
              <strong>{user.id}</strong>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

export default Profile;
