
import "./Home.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function ItemCard({ item, type }) {
  const location = [
    item.area,
    item.city,
    item.district,
    item.state,
    item.country
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="home-item-card">

      {item.image_url ? (
        <img
          src={item.image_url}
          alt={item.title || "Reported item"}
        />
      ) : (
        <div className="no-image">
          No Image Available
        </div>
      )}

      <div className="home-item-details">

        <span className={`item-status ${type}`}>
          {type === "lost" ? "Lost Item" : "Found Item"}
        </span>

        <h3>{item.title || "Untitled Item"}</h3>

        <p>{item.category || "Not specified"}</p>

        <p>📍 {location || "Location not specified"}</p>

        <p>
          {item.description || "No description available."}
        </p>

      </div>
    </div>
  );
}

function Home() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch reported items with authentication
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const token = sessionStorage.getItem("lostlink_token");

        if (!token) {
          throw new Error("Please login to view reported items.");
        }

        const response = await fetch(
          "http://127.0.0.1:5000/api/items",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json"
            }
          }
        );

        if (!response.ok) {
          if (response.status === 401) {
            throw new Error("Session expired. Please login again.");
          }

          throw new Error("Unable to fetch reported items.");
        }

        const data = await response.json();

        setItems(Array.isArray(data) ? data : []);

      } catch (err) {
        console.error("Home Items Error:", err);
        setError(err.message);

      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, []);

  // Sort reports by latest date
  const sortedItems = [...items].sort((a, b) => {
    return (
      new Date(b.created_at || b.date_reported || 0) -
      new Date(a.created_at || a.date_reported || 0)
    );
  });

  // Latest four lost items
  const lostItems = sortedItems
    .filter((item) => item.item_type === "lost")
    .slice(0, 4);

  // Latest four found items
  const foundItems = sortedItems
    .filter((item) => item.item_type === "found")
    .slice(0, 4);

  return (
    <div className="home-page">

      {/* Hero Section */}
      <section className="hero-section">

        <div className="hero-content">

          <span className="eyebrow">
            WELCOME TO LOSTLINK
          </span>

          <h1>
            Lost something? Let's find it together.
          </h1>

          <p>
            LostLink connects people who have lost belongings
            with those who have found them. Search, discover
            and help reunite belongings with their owners.
          </p>

          <div className="hero-buttons">

            <Link to="/browse" className="primary-btn">
              Browse Items
            </Link>

            <Link to="/location" className="secondary-btn">
              Search by Location
            </Link>

          </div>

        </div>
      </section>

      {/* Recently Lost Items */}
      <section className="home-items-section">

        <div className="section-heading">

          <div>
            <span className="eyebrow">
              RECENT REPORTS
            </span>

            <h2>Recently Lost Items</h2>

            <p>
              Take a look at belongings reported missing.
            </p>
          </div>

          <Link to="/browse?type=lost">
            View All
          </Link>

        </div>

        {loading ? (
          <p>Loading lost items...</p>

        ) : error ? (
          <p>{error}</p>

        ) : lostItems.length > 0 ? (

          <div className="home-items-grid">

            {lostItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                type="lost"
              />
            ))}

          </div>

        ) : (
          <p>No lost items reported yet.</p>
        )}

      </section>

      {/* Recently Found Items */}
      <section className="home-items-section">

        <div className="section-heading">

          <div>
            <span className="eyebrow">
              HELP SOMEONE
            </span>

            <h2>Recently Found Items</h2>

            <p>
              See belongings that have been reported found.
            </p>
          </div>

          <Link to="/browse?type=found">
            View All
          </Link>

        </div>

        {loading ? (
          <p>Loading found items...</p>

        ) : error ? (
          <p>{error}</p>

        ) : foundItems.length > 0 ? (

          <div className="home-items-grid">

            {foundItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                type="found"
              />
            ))}

          </div>

        ) : (
          <p>No found items reported yet.</p>
        )}

      </section>

      {/* Location Section */}
      <section className="home-location-section">

        <h2>Search items by location</h2>

        <p>
          Find lost and found belongings based on country,
          state, district, city and area.
        </p>

        <Link to="/location" className="primary-btn">
          Explore Locations
        </Link>

      </section>

    </div>
  );
}

export default Home;
