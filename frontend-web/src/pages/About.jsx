
import { Package, Search, MapPin, ShieldCheck } from "lucide-react";

function About() {
  return (
    <div className="page-container">
      <h1>About LostLink</h1>

      <p>
        LostLink is an intelligent lost and found platform
        designed to connect people who have lost belongings
        with people who have found them.
      </p>

      <div className="about-features">
        <div className="feature-card">
          <Search size={30} />
          <h3>Easy Search</h3>
          <p>Search for reported lost and found items.</p>
        </div>

        <div className="feature-card">
          <MapPin size={30} />
          <h3>Location-Based Discovery</h3>
          <p>Find items based on their reported locations.</p>
        </div>

        <div className="feature-card">
          <Package size={30} />
          <h3>Item Reporting</h3>
          <p>Report belongings that are lost or found.</p>
        </div>

        <div className="feature-card">
          <ShieldCheck size={30} />
          <h3>Community Support</h3>
          <p>Help people reconnect with their belongings.</p>
        </div>
      </div>
    </div>
  );
}

export default About;
