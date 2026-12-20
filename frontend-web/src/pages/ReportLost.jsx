
import { useEffect, useState } from "react";
import VoiceFormFiller from "../components/VoiceFormFiller";

function ReportLost() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    country: "",
    state: "",
    district: "",
    city: "",
    area: "",
    landmark: "",
    date_reported: "",
    contact_name: "",
    contact_email: "",
    contact_phone: ""
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Image preview and cleanup
  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return;
    }

    const previewURL = URL.createObjectURL(imageFile);
    setImagePreview(previewURL);

    return () => URL.revokeObjectURL(previewURL);
  }, [imageFile]);

  // Handle input changes
  function handleChange(event) {
    const { name, value } = event.target;

    let updatedValue = value;

    if (name === "contact_phone") {
      updatedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    setFormData((previousData) => ({
      ...previousData,
      [name]: updatedValue
    }));
  }

  // Voice form filling
  function handleVoiceFill(name, value) {
    setFormData((previousData) => ({
      ...previousData,
      [name]: name === "contact_phone"
        ? value.replace(/\D/g, "").slice(0, 10)
        : value
    }));
  }

  // Handle image selection
  function handleImageChange(event) {
    const file = event.target.files[0];

    setError("");
    setMessage("");

    if (!file) {
      setImageFile(null);
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      setImageFile(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must not exceed 5 MB.");
      event.target.value = "";
      setImageFile(null);
      return;
    }

    setImageFile(file);
  }

  // Submit lost item report
  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setError("");

    // Check login token
    const token = sessionStorage.getItem("lostlink_token");

    if (!token) {
      setError("Please login to continue.");
      return;
    }

    // Validate phone number
    if (formData.contact_phone.length !== 10) {
      setError("Please enter a valid 10-digit contact number.");
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        data.append(key, value);
      });

      data.append("item_type", "lost");

      if (imageFile) {
        data.append("image", imageFile);
      }

      const response = await fetch(
        "http://127.0.0.1:5000/api/items",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: data
        }
      );

      const result = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Session expired. Please login again.");
        }

        throw new Error(
          result.error || "Failed to submit lost item report."
        );
      }

      setMessage(
        "Lost item reported successfully! Report ID: " +
        result.item_id
      );

      // Reset form after successful submission
      setFormData({
        title: "",
        description: "",
        category: "",
        country: "",
        state: "",
        district: "",
        city: "",
        area: "",
        landmark: "",
        date_reported: "",
        contact_name: "",
        contact_email: "",
        contact_phone: ""
      });

      setImageFile(null);

      const fileInput = document.getElementById("lost-item-image");

      if (fileInput) {
        fileInput.value = "";
      }

    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to the server. Please check whether Flask is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container">

      <h1>Report a Lost Item</h1>

      <p>
        Provide the details of the item you have lost.
      </p>

      {message && (
        <p style={{ color: "green", fontWeight: "bold" }}>
          {message}
        </p>
      )}

      {error && (
        <p style={{ color: "red", fontWeight: "bold" }}>
          {error}
        </p>
      )}

      {/* Voice Assistance */}
      <VoiceFormFiller
        onFill={handleVoiceFill}
      />

      <form
        className="form-card"
        onSubmit={handleSubmit}
      >

        <label>Item Name</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Example: Mobile Phone"
          required
        />

        <label>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe your lost item..."
          rows="4"
          required
        />

        <label>Category</label>
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          required
        >
          <option value="">Select category</option>
          <option value="Electronics">Electronics</option>
          <option value="Documents">Documents</option>
          <option value="Accessories">Accessories</option>
          <option value="Bags">Bags</option>
          <option value="Keys">Keys</option>
          <option value="Others">Others</option>
        </select>

        <label>Upload Item Image (Optional)</label>
        <input
          id="lost-item-image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageChange}
        />

        {imagePreview && (
          <div style={{ marginTop: "12px" }}>
            <p>
              <strong>Image Preview:</strong>
            </p>

            <img
              src={imagePreview}
              alt="Lost item preview"
              style={{
                width: "200px",
                height: "160px",
                objectFit: "contain",
                borderRadius: "8px"
              }}
            />

            <button
              type="button"
              onClick={() => {
                setImageFile(null);

                document.getElementById(
                  "lost-item-image"
                ).value = "";
              }}
            >
              Remove Image
            </button>
          </div>
        )}

        <p style={{ fontSize: "13px" }}>
          Supported formats: JPG, PNG, WEBP.
          Maximum size: 5 MB.
        </p>

        <label>Country</label>
        <input
          type="text"
          name="country"
          value={formData.country}
          onChange={handleChange}
          placeholder="Enter country"
          required
        />

        <label>State</label>
        <input
          type="text"
          name="state"
          value={formData.state}
          onChange={handleChange}
          placeholder="Enter state"
          required
        />

        <label>District</label>
        <input
          type="text"
          name="district"
          value={formData.district}
          onChange={handleChange}
          placeholder="Enter district"
          required
        />

        <label>City</label>
        <input
          type="text"
          name="city"
          value={formData.city}
          onChange={handleChange}
          placeholder="Enter city"
          required
        />

        <label>Area</label>
        <input
          type="text"
          name="area"
          value={formData.area}
          onChange={handleChange}
          placeholder="Enter area"
          required
        />

        <label>Landmark (Optional)</label>
        <input
          type="text"
          name="landmark"
          value={formData.landmark}
          onChange={handleChange}
          placeholder="Nearby landmark"
        />

        <label>Date Lost</label>
        <input
          type="date"
          name="date_reported"
          value={formData.date_reported}
          onChange={handleChange}
          required
        />

        <label>Your Name</label>
        <input
          type="text"
          name="contact_name"
          value={formData.contact_name}
          onChange={handleChange}
          placeholder="Enter your name"
          required
        />

        <label>Email Address</label>
        <input
          type="email"
          name="contact_email"
          value={formData.contact_email}
          onChange={handleChange}
          placeholder="Enter your email"
          required
        />

        <label>Contact Number</label>
        <input
          type="tel"
          name="contact_phone"
          value={formData.contact_phone}
          onChange={handleChange}
          placeholder="Enter your 10-digit mobile number"
          inputMode="numeric"
          pattern="[0-9]{10}"
          maxLength={10}
          required
        />

        <button
          type="submit"
          className="form-button"
          disabled={loading}
        >
          {loading
            ? "Submitting..."
            : "Submit Lost Report"}
        </button>

      </form>
    </div>
  );
}

export default ReportLost;
