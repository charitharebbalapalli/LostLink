
import { useEffect, useState } from "react";
import { ShieldCheck, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import "./Admin.css";

function Admin() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchClaims = async () => {
    setLoading(true);
    setError("");

    try {
      const token = sessionStorage.getItem("lostlink_token");

      const response = await fetch("http://127.0.0.1:5000/api/admin/claims", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load claims.");
      }

      setClaims(data.claims || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  const reviewClaim = async (claimId, status) => {
    const adminNotes = window.prompt(
      `Optional notes for ${status === "approved" ? "approval" : "rejection"}:`
    );

    if (adminNotes === null) return;

    try {
      const token = sessionStorage.getItem("lostlink_token");

      const response = await fetch(
        `http://127.0.0.1:5000/api/admin/claims/${claimId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            status,
            admin_notes: adminNotes
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update claim.");
      }

      setMessage(data.message);
      await fetchClaims();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <h1><ShieldCheck /> Admin Verification Dashboard</h1>
          <p>Review ownership claims submitted by LostLink users.</p>
        </div>

        <button onClick={fetchClaims} className="admin-refresh">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {message && <p className="admin-success">{message}</p>}
      {error && <p className="admin-error">{error}</p>}

      {loading ? (
        <p>Loading ownership claims...</p>
      ) : claims.length === 0 ? (
        <p className="admin-empty">No ownership claims found.</p>
      ) : (
        <div className="admin-claims">
          {claims.map((claim) => (
            <div className="admin-claim-card" key={claim.claim_id}>
              <h3>{claim.item_title}</h3>

              {claim.image_url && (
                <img
                  src={claim.image_url}
                  alt={claim.item_title}
                  className="admin-item-image"
                />
              )}

              <p><strong>Claim ID:</strong> {claim.claim_id}</p>
              <p><strong>Item ID:</strong> {claim.item_id}</p>
              <p><strong>Category:</strong> {claim.category}</p>
              <p><strong>Location:</strong> {[claim.area, claim.city].filter(Boolean).join(", ") || "Not available"}</p>
              <p><strong>Claimant:</strong> {claim.claimant_name}</p>
              <p><strong>Email:</strong> {claim.claimant_email}</p>
              <p><strong>Phone:</strong> {claim.claimant_phone || "Not available"}</p>
              <p><strong>Evidence:</strong> {claim.evidence || "Not provided"}</p>
              <p><strong>Status:</strong> {claim.status}</p>
              <p><strong>Submitted:</strong> {claim.created_at}</p>

              {claim.status === "pending" && (
                <div className="admin-actions">
                  <button
                    className="admin-approve"
                    onClick={() => reviewClaim(claim.claim_id, "approved")}
                  >
                    <CheckCircle size={16} /> Approve
                  </button>

                  <button
                    className="admin-reject"
                    onClick={() => reviewClaim(claim.claim_id, "rejected")}
                  >
                    <XCircle size={16} /> Reject
                  </button>
                </div>
              )}

              {claim.admin_notes && (
                <p><strong>Admin notes:</strong> {claim.admin_notes}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Admin;
