
import React, { useState } from "react";
import "./ReportFound.css";
import VoiceFormFiller from "../components/VoiceFormFiller";

function ReportFound() {
  const initialFormData = {
    title: "",
    description: "",
    category: "",
    country: "India",
    state: "Tamil Nadu",
    district: "",
    city: "",
    area: "",
    landmark: "",
    date_reported: "",
    contact_name: "",
    contact_email: "",
    contact_phone: ""
  };

  const [formData, setFormData] = useState(initialFormData);

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Private ownership verification questions
  const [verificationQuestions, setVerificationQuestions] = useState([
    { question: "", answer: "" },
    { question: "", answer: "" }
  ]);

  const [savedItemId, setSavedItemId] = useState(null);

  const token = sessionStorage.getItem("lostlink_token");

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value
    }));
  }

  function handleVoiceFill(name, value) {
    setFormData((previousData) => ({
      ...previousData,
      [name]:
        name === "contact_phone"
          ? value.replace(/\D/g, "").slice(0, 10)
          : value
    }));
  }

  function handleImageChange(e) {
    const selectedFile = e.target.files[0];

    if (!selectedFile) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      setMessage("Please upload JPG, PNG or WEBP images only.");
      e.target.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setMessage("Image size should not exceed 5MB.");
      e.target.value = "";
      return;
    }

    setImage(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setMessage("");
  }

  function handleVerificationChange(index, field, value) {
    setVerificationQuestions((previous) =>
      previous.map((entry, i) =>
        i === index
          ? { ...entry, [field]: value }
          : entry
      )
    );
  }

  function addVerificationQuestion() {
    if (verificationQuestions.length >= 3) return;

    setVerificationQuestions((previous) => [
      ...previous,
      { question: "", answer: "" }
    ]);
  }

  function removeVerificationQuestion(index) {
    if (verificationQuestions.length <= 2) return;

    setVerificationQuestions((previous) =>
      previous.filter((_, i) => i !== index)
    );
  }

  async function saveVerificationQuestions(itemId, currentToken) {
    const response = await fetch(
      `http://127.0.0.1:5000/api/items/${itemId}/verification-questions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${currentToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          questions: verificationQuestions.map((entry) => ({
            question: entry.question.trim(),
            answer: entry.answer.trim()
          }))
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error || "Item saved, but verification questions could not be saved."
      );
    }

    return result;
  }

  async function retryVerificationQuestions() {
    if (!savedItemId) return;

    try {
      setLoading(true);
      setMessage("");

      const currentToken = sessionStorage.getItem("lostlink_token");

      await saveVerificationQuestions(savedItemId, currentToken);

      setMessage(
        `Ownership questions saved successfully for item ${savedItemId}.`
      );

      setSavedItemId(null);

      setVerificationQuestions([
        { question: "", answer: "" },
        { question: "", answer: "" }
      ]);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    const currentToken = sessionStorage.getItem("lostlink_token");

    if (!currentToken) {
      setMessage("Please login to report a found item.");
      return;
    }

    if (!formData.title.trim()) {
      setMessage("Please enter the item name.");
      return;
    }

    if (!formData.contact_phone.trim()) {
      setMessage("Please enter your contact number.");
      return;
    }

    if (!/^\d{10}$/.test(formData.contact_phone)) {
      setMessage("Please enter a valid 10-digit phone number.");
      return;
    }

    const validQuestions = verificationQuestions.filter(
      (entry) => entry.question.trim() && entry.answer.trim()
    );

    if (validQuestions.length !== verificationQuestions.length) {
      setMessage("Please complete every verification question and answer.");
      return;
    }

    if (validQuestions.length < 2) {
      setMessage("Please provide at least two verification questions.");
      return;
    }

    const data = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      data.append(key, value);
    });

    data.append("item_type", "found");

    if (image) {
      data.append("image", image);
    }

    try {
      setLoading(true);

      // Step 1: Save found item
      const response = await fetch(
        "http://127.0.0.1:5000/api/items",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${currentToken}`
          },
          body: data
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || result.error || "Failed to report found item."
        );
      }

      if (!result.item_id) {
        throw new Error(
          "Item was saved, but the backend did not return its ID."
        );
      }

      // Step 2: Save private ownership questions
      try {
        await saveVerificationQuestions(
          result.item_id,
          currentToken
        );
      } catch (verificationError) {
        setSavedItemId(result.item_id);

        setMessage(
          `Item #${result.item_id} was reported, but verification questions were not saved. ${verificationError.message}`
        );

        return;
      }

      // Step 3: Success
      setMessage(
        `Found item and ownership verification questions saved successfully! Item ID: ${result.item_id}`
      );

      setFormData(initialFormData);

      setImage(null);
      setPreview("");

      setVerificationQuestions([
        { question: "", answer: "" },
        { question: "", answer: "" }
      ]);

    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <div className="report-container">
        <h1>Report a Found Item</h1>
        <p>
          Help someone recover their belongings by reporting the item you found.
        </p>
        <h3>Please login to continue</h3>
      </div>
    );
  }

  return (
    <div className="report-container">

      <div className="report-header">
        <h1>Report a Found Item</h1>
        <p>
          Help someone recover their belongings by reporting the item you found.
        </p>
      </div>

      <VoiceFormFiller onFill={handleVoiceFill} />

      <form onSubmit={handleSubmit} className="report-form">

        <h2>Item Details</h2>

        <label>Item Name *</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Enter item name"
          required
        />

        <label>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe the found item"
          rows="4"
        />

        <label>Category</label>
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
        >
          <option value="">Select Category</option>
          <option value="Electronics">Electronics</option>
          <option value="Documents">Documents</option>
          <option value="Accessories">Accessories</option>
          <option value="Bags">Bags</option>
          <option value="Keys">Keys</option>
          <option value="Others">Others</option>
        </select>

        <label>Date Found</label>
        <input
          type="date"
          name="date_reported"
          value={formData.date_reported}
          onChange={handleChange}
        />

        <h2>Private Ownership Verification</h2>

        <p>
          Create at least two questions about details that are not visible
          in the uploaded photo or public description.
          Only claimants will see these questions. Your answers remain private.
        </p>

        {verificationQuestions.map((entry, index) => (
          <div className="verification-question" key={index}>

            <h3>Verification Question {index + 1}</h3>

            <label>Question *</label>

            <input
              type="text"
              value={entry.question}
              onChange={(e) =>
                handleVerificationChange(
                  index,
                  "question",
                  e.target.value
                )
              }
              placeholder="Example: What is the exact letter engraved inside?"
              maxLength={300}
              required
            />

            <label>Correct Answer (Private) *</label>

            <input
              type="text"
              value={entry.answer}
              onChange={(e) =>
                handleVerificationChange(
                  index,
                  "answer",
                  e.target.value
                )
              }
              placeholder="Enter the correct answer"
              maxLength={200}
              required
            />

            {verificationQuestions.length > 2 && (
              <button
                type="button"
                onClick={() => removeVerificationQuestion(index)}
              >
                Remove Question
              </button>
            )}

          </div>
        ))}

        {verificationQuestions.length < 3 && (
          <button
            type="button"
            onClick={addVerificationQuestion}
          >
            + Add Another Question
          </button>
        )}

        <h2>Location Details</h2>

        <label>Country</label>
        <input
          type="text"
          name="country"
          value={formData.country}
          onChange={handleChange}
        />

        <label>State</label>
        <input
          type="text"
          name="state"
          value={formData.state}
          onChange={handleChange}
        />

        <label>District</label>
        <input
          type="text"
          name="district"
          value={formData.district}
          onChange={handleChange}
          placeholder="Enter district"
        />

        <label>City</label>
        <input
          type="text"
          name="city"
          value={formData.city}
          onChange={handleChange}
          placeholder="Enter city"
        />

        <label>Area</label>
        <input
          type="text"
          name="area"
          value={formData.area}
          onChange={handleChange}
          placeholder="Enter area"
        />

        <label>Landmark</label>
        <input
          type="text"
          name="landmark"
          value={formData.landmark}
          onChange={handleChange}
          placeholder="Nearby landmark (optional)"
        />

        <h2>Contact Details</h2>

        <label>Your Name</label>
        <input
          type="text"
          name="contact_name"
          value={formData.contact_name}
          onChange={handleChange}
          placeholder="Enter your name"
        />

        <label>Email</label>
        <input
          type="email"
          name="contact_email"
          value={formData.contact_email}
          onChange={handleChange}
          placeholder="Enter email address"
        />

        <label>Phone Number *</label>
        <input
          type="tel"
          name="contact_phone"
          value={formData.contact_phone}
          onChange={handleChange}
          placeholder="Enter 10-digit phone number"
          maxLength="10"
          required
        />

        <h2>Upload Item Image</h2>

        <label>Choose Image</label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageChange}
        />

        {preview && (
          <div className="image-preview">
            <img
              src={preview}
              alt="Found item preview"
              style={{
                width: "200px",
                height: "auto",
                borderRadius: "10px",
                marginTop: "10px"
              }}
            />
          </div>
        )}

        {message && (
          <p className="form-message" role="status">
            {message}
          </p>
        )}

        {savedItemId && (
          <button
            type="button"
            onClick={retryVerificationQuestions}
            disabled={loading}
          >
            Retry Saving Verification Questions for Item #{savedItemId}
          </button>
        )}

        <button type="submit" disabled={loading || !!savedItemId}>
          {loading ? "Submitting..." : "Report Found Item"}
        </button>

      </form>
    </div>
  );
}

export default ReportFound;
