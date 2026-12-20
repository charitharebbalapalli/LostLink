
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Location.css";

function Location() {
  const navigate = useNavigate();

  const [location, setLocation] = useState({
    country: "India",
    state: "",
    district: "",
    city: "",
    area: "",
    landmark: "",
  });

  const suggestions = {
    country: ["India", "United States", "United Kingdom", "Canada", "Australia"],
    state: ["Tamil Nadu", "Kerala", "Karnataka", "Andhra Pradesh", "Telangana"],
    district: ["Chennai", "Tiruvallur", "Kancheepuram", "Coimbatore", "Madurai"],
    city: ["Chennai", "Avadi", "Tambaram", "Coimbatore", "Madurai"],
    area: ["Madhuravoyal", "Porur", "Anna Nagar", "Velachery", "T Nagar"],
    landmark: ["Bus Stop", "Railway Station", "Shopping Mall", "Hospital", "College"],
  };

  function handleChange(event) {
    setLocation({
      ...location,
      [event.target.name]: event.target.value,
    });
  }

  function handleSearch(event) {
    event.preventDefault();

    const params = new URLSearchParams();

    Object.entries(location).forEach(([key, value]) => {
      if (value.trim()) {
        params.set(key, value.trim());
      }
    });

    navigate(`/browse?${params.toString()}`);
  }

  const fields = [
    { label: "Country", name: "country" },
    { label: "State", name: "state" },
    { label: "District", name: "district" },
    { label: "City", name: "city" },
    { label: "Area", name: "area" },
    { label: "Landmark (Optional)", name: "landmark" },
  ];

  return (
    <div className="page-container location-page">
      <span className="eyebrow">LOCATION BASED SEARCH</span>

      <h1>Find Items Near You</h1>

      <p>
        Select a location to discover lost and found items
        reported in that area.
      </p>

      <form className="location-form" onSubmit={handleSearch}>
        {fields.map((field) => (
          <div className="location-field" key={field.name}>
            <label htmlFor={field.name}>{field.label}</label>

            <input
              id={field.name}
              name={field.name}
              list={`${field.name}-suggestions`}
              value={location[field.name]}
              onChange={handleChange}
              placeholder={`Select or type ${field.label.toLowerCase()}`}
            />

            <datalist id={`${field.name}-suggestions`}>
              {suggestions[field.name].map((option) => (
                <option key={option} value={option} />
              ))}
            </datalist>
          </div>
        ))}

        <button type="submit" className="form-button">
          Search Items
        </button>
      </form>
    </div>
  );
}

export default Location;
