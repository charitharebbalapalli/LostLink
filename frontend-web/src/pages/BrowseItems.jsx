
import "./BrowseItems.css";
import { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  Sparkles,
  RefreshCw,
  UserRound,
  Mail,
  Phone,
  Eye,
  EyeOff
} from "lucide-react";

function BrowseItems() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");

  const [country, setCountry] = useState("");
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // AI matching states
  const [matches, setMatches] = useState({});
  const [matchingItem, setMatchingItem] = useState(null);
  const [matchErrors, setMatchErrors] = useState({});

  // Contact owner states
  const [contactDetails, setContactDetails] = useState({});
  const [contactLoading, setContactLoading] = useState({});
  const [contactErrors, setContactErrors] = useState({});
  // Ownership claim states
  const [claimQuestions, setClaimQuestions] = useState({});
  const [claimAnswers, setClaimAnswers] = useState({});
  const [claimEvidence, setClaimEvidence] = useState({});
  const [claimOpen, setClaimOpen] = useState({});
  const [claimLoading, setClaimLoading] = useState({});
  const [claimSubmitting, setClaimSubmitting] = useState({});
  const [claimErrors, setClaimErrors] = useState({});
  const [claimMessages, setClaimMessages] = useState({});

  // Fetch reported items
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
        console.error("Browse Items Error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, []);

  // Find AI matches for an item
  const findAIMatches = async (itemId) => {
    try {
      const token = sessionStorage.getItem("lostlink_token");

      if (!token) {
        throw new Error("Please login to use AI matching.");
      }

      setMatchingItem(itemId);

      setMatchErrors((previous) => ({
        ...previous,
        [itemId]: ""
      }));

      const response = await fetch(
        `http://127.0.0.1:5000/api/matches/${itemId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to find AI matches.");
      }

      setMatches((previous) => ({
        ...previous,
        [itemId]: data.matches || []
      }));

    } catch (err) {
      console.error("AI Matching Error:", err);

      setMatchErrors((previous) => ({
        ...previous,
        [itemId]: err.message
      }));

    } finally {
      setMatchingItem(null);
    }
  };

  // Contact item owner
  const contactOwner = async (itemId) => {
    // Hide details if already displayed
    if (contactDetails[itemId]) {
      setContactDetails((previous) => {
        const updated = { ...previous };
        delete updated[itemId];
        return updated;
      });
      return;
    }

    try {
      const token = sessionStorage.getItem("lostlink_token");

      if (!token) {
        throw new Error("Please login to contact the owner.");
      }

      setContactLoading((previous) => ({
        ...previous,
        [itemId]: true
      }));

      setContactErrors((previous) => ({
        ...previous,
        [itemId]: ""
      }));

      const response = await fetch(
        `http://127.0.0.1:5000/api/items/${itemId}/contact`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to retrieve owner details."
        );
      }

      setContactDetails((previous) => ({
        ...previous,
        [itemId]: data.owner
      }));

    } catch (err) {
      console.error("Contact Owner Error:", err);

      setContactErrors((previous) => ({
        ...previous,
        [itemId]: err.message
      }));

    } finally {
      setContactLoading((previous) => ({
        ...previous,
        [itemId]: false
      }));
    }
  };

// Open ownership claim and fetch verification questions
const openOwnershipClaim = async (itemId) => {
  if (claimOpen[itemId]) {
    setClaimOpen((previous) => ({
      ...previous,
      [itemId]: false
    }));
    return;
  }

  // Reuse questions if already fetched
  if (claimQuestions[itemId]) {
    setClaimOpen((previous) => ({
      ...previous,
      [itemId]: true
    }));
    return;
  }

  try {
    const token = sessionStorage.getItem("lostlink_token");

    if (!token) {
      throw new Error("Please login to claim an item.");
    }

    setClaimLoading((previous) => ({
      ...previous,
      [itemId]: true
    }));

    setClaimErrors((previous) => ({
      ...previous,
      [itemId]: ""
    }));

    const response = await fetch(
      `http://127.0.0.1:5000/api/items/${itemId}/verification-questions`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Unable to load verification questions."
      );
    }

    setClaimQuestions((previous) => ({
      ...previous,
      [itemId]: data.questions
    }));

    setClaimAnswers((previous) => ({
      ...previous,
      [itemId]: {}
    }));

    setClaimOpen((previous) => ({
      ...previous,
      [itemId]: true
    }));

  } catch (err) {
    console.error("Ownership Questions Error:", err);

    setClaimErrors((previous) => ({
      ...previous,
      [itemId]: err.message
    }));

  } finally {
    setClaimLoading((previous) => ({
      ...previous,
      [itemId]: false
    }));
  }
};


// Update an answer
const updateClaimAnswer = (itemId, questionId, answer) => {
  setClaimAnswers((previous) => ({
    ...previous,
    [itemId]: {
      ...(previous[itemId] || {}),
      [questionId]: answer
    }
  }));
};


// Submit ownership claim
const submitOwnershipClaim = async (itemId) => {
  try {
    const token = sessionStorage.getItem("lostlink_token");

    if (!token) {
      throw new Error("Please login to submit a claim.");
    }

    const questions = claimQuestions[itemId] || [];
    const answers = claimAnswers[itemId] || {};

    const submittedAnswers = questions.map((question) => ({
      question_id: question.question_id,
      answer: (answers[question.question_id] || "").trim()
    }));

    if (submittedAnswers.length === 0) {
      throw new Error("No verification questions are available.");
    }

    if (submittedAnswers.some((entry) => !entry.answer)) {
      throw new Error("Please answer all verification questions.");
    }

    setClaimSubmitting((previous) => ({
      ...previous,
      [itemId]: true
    }));

    setClaimErrors((previous) => ({
      ...previous,
      [itemId]: ""
    }));

    setClaimMessages((previous) => ({
      ...previous,
      [itemId]: ""
    }));

    const response = await fetch(
      `http://127.0.0.1:5000/api/items/${itemId}/claim`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          answers: submittedAnswers,
          evidence: claimEvidence[itemId] || ""
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Unable to submit ownership claim."
      );
    }

    setClaimMessages((previous) => ({
      ...previous,
      [itemId]: data.message ||
        "Your claim has been submitted for review."
    }));

    setClaimOpen((previous) => ({
      ...previous,
      [itemId]: false
    }));

  } catch (err) {
    console.error("Ownership Claim Error:", err);

    setClaimErrors((previous) => ({
      ...previous,
      [itemId]: err.message
    }));

  } finally {
    setClaimSubmitting((previous) => ({
      ...previous,
      [itemId]: false
    }));
  }
};


  // Search and location filtering
  const filteredItems = items.filter((item) => {
    const title = (item.title || "").toLowerCase();
    const description = (item.description || "").toLowerCase();

    const matchesSearch =
      title.includes(search.toLowerCase()) ||
      description.includes(search.toLowerCase());

    const matchesType =
      type === "all" || item.item_type === type;

    const matchesCountry =
      !country ||
      (item.country || "").toLowerCase().includes(country.toLowerCase());

    const matchesState =
      !state ||
      (item.state || "").toLowerCase().includes(state.toLowerCase());

    const matchesDistrict =
      !district ||
      (item.district || "").toLowerCase().includes(district.toLowerCase());

    const matchesCity =
      !city ||
      (item.city || "").toLowerCase().includes(city.toLowerCase());

    const matchesArea =
      !area ||
      (item.area || "").toLowerCase().includes(area.toLowerCase());

    return (
      matchesSearch &&
      matchesType &&
      matchesCountry &&
      matchesState &&
      matchesDistrict &&
      matchesCity &&
      matchesArea
    );
  });

  const clearFilters = () => {
    setSearch("");
    setType("all");
    setCountry("");
    setState("");
    setDistrict("");
    setCity("");
    setArea("");
  };

  return (
    <div className="browse-page">
      <h1>Browse Lost & Found Items</h1>

      <p>
        Search for lost or found belongings reported by people.
      </p>

      <div className="form-card">
        <h2>
          <Search size={20} /> Search Items
        </h2>

        <label>Search Item</label>

        <input
          type="text"
          placeholder="Enter item name or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <label>Item Type</label>

        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="all">All Items</option>
          <option value="lost">Lost Items</option>
          <option value="found">Found Items</option>
        </select>

        <h2>
          <MapPin size={20} /> Filter by Location
        </h2>

        <label>Country</label>
        <input
          type="text"
          placeholder="Enter country"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
        />

        <label>State</label>
        <input
          type="text"
          placeholder="Enter state"
          value={state}
          onChange={(e) => setState(e.target.value)}
        />

        <label>District</label>
        <input
          type="text"
          placeholder="Enter district"
          value={district}
          onChange={(e) => setDistrict(e.target.value)}
        />

        <label>City</label>
        <input
          type="text"
          placeholder="Enter city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />

        <label>Area</label>
        <input
          type="text"
          placeholder="Enter area"
          value={area}
          onChange={(e) => setArea(e.target.value)}
        />

        <button
          className="form-button"
          type="button"
          onClick={clearFilters}
        >
          Clear Filters
        </button>
      </div>

      {loading && <p>Loading reported items...</p>}

      {error && (
        <p className="error-message">{error}</p>
      )}

      {!loading && !error && (
        <>
          <h2>Reported Items ({filteredItems.length})</h2>

          <div className="items-grid">
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <div className="item-card" key={item.id}>
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.title || "Reported item"}
                      className="item-image"
                    />
                  ) : (
                    <div className="no-image">
                      No Image Available
                    </div>
                  )}

                  <span
                    className={
                      item.item_type === "lost"
                        ? "lost-badge"
                        : "found-badge"
                    }
                  >
                    {(item.item_type || "unknown").toUpperCase()}
                  </span>

                  <h2>{item.title || "Untitled Item"}</h2>

                  <p>
                    {item.description || "No description provided."}
                  </p>

                  <p>
                    <strong>Category:</strong>{" "}
                    {item.category || "Not specified"}
                  </p>

                  <p>
                    <MapPin size={16} />{" "}
                    {[
                      item.area,
                      item.city,
                      item.district,
                      item.state,
                      item.country
                    ]
                      .filter(Boolean)
                      .join(", ") || "Location not specified"}
                  </p>

                  <p>
                    <strong>Date:</strong>{" "}
                    {item.date_reported || "Not available"}
                  </p>

                  <p>
                   <strong>Status:</strong>{" "}
                   {item.status || "Open"}
                  </p>

                  
{/* Claim Ownership - Found Items Only */}
{item.item_type === "found" && (
  <div className="claim-ownership-section">

    <button
      type="button"
      className="claim-owner-button"
      disabled={
        claimLoading[item.id] ||
        !!claimMessages[item.id]
      }
      onClick={() => openOwnershipClaim(item.id)}
    >
      {claimLoading[item.id] ? (
        <>
          <RefreshCw size={17} className="ai-spinner" />
          Loading Questions...
        </>
      ) : (
        <>
          <Eye size={17} />
          {claimOpen[item.id]
            ? "Close Claim Form"
            : "Claim Ownership"}
        </>
      )}
    </button>

    {claimErrors[item.id] && (
      <p className="claim-error">
        {claimErrors[item.id]}
      </p>
    )}

    {claimOpen[item.id] && claimQuestions[item.id] && (
      <div className="claim-form">
        <h3>Ownership Verification</h3>

        <p>
          Answer the following private questions to support
          your ownership claim.
        </p>

        {claimQuestions[item.id].map((question, index) => (
          <div className="claim-question" key={question.question_id}>
            <label>
              {index + 1}. {question.question}
            </label>

            <input
              type="text"
              placeholder="Enter your answer"
              value={
                claimAnswers[item.id]?.[question.question_id] || ""
              }
              onChange={(e) =>
                updateClaimAnswer(
                  item.id,
                  question.question_id,
                  e.target.value
                )
              }
            />
          </div>
        ))}

        <label>Supporting Ownership Evidence</label>

        <textarea
          placeholder="Describe any additional proof of ownership..."
          rows="4"
          value={claimEvidence[item.id] || ""}
          onChange={(e) =>
            setClaimEvidence((previous) => ({
              ...previous,
              [item.id]: e.target.value
            }))
          }
        />

        <button
          type="button"
          className="submit-claim-button"
          disabled={claimSubmitting[item.id]}
          onClick={() => submitOwnershipClaim(item.id)}
        >
          {claimSubmitting[item.id]
            ? "Submitting Claim..."
            : "Submit Ownership Claim"}
        </button>
      </div>
    )}

    {claimMessages[item.id] && (
      <div className="claim-success">
        <strong>Claim Submitted!</strong>
        <p>{claimMessages[item.id]}</p>
        <p><strong>Status:</strong> Pending Review</p>
        <small>
          Your claim must be reviewed before the item can be handed over.
        </small>
      </div>
    )}
  </div>
)}



                  {/* AI Matching Button */}
                  <button
                    className="ai-match-button"
                    type="button"
                    disabled={matchingItem === item.id}
                    onClick={() => findAIMatches(item.id)}
                  >
                    {matchingItem === item.id ? (
                      <>
                        <RefreshCw size={17} className="ai-spinner" />
                        Finding Matches...
                      </>
                    ) : (
                      <>
                        <Sparkles size={18} />
                        Find AI Matches
                      </>
                    )}
                  </button>

                  {matchErrors[item.id] && (
                    <p className="ai-error">
                      {matchErrors[item.id]}
                    </p>
                  )}

                  {/* AI Match Results */}
                  {matches[item.id] && (
                    <div className="ai-results">
                      <h3>
                        <Sparkles size={18} />
                        AI Potential Matches
                      </h3>

                      {matches[item.id].length > 0 ? (
                        matches[item.id].map((match) => (
                          <div
                            className="ai-match-card"
                            key={match.id}
                          >
                            {match.image_url ? (
                              <img
                                src={match.image_url}
                                alt={match.title}
                                className="ai-match-image"
                              />
                            ) : (
                              <div className="ai-no-image">
                                No Image
                              </div>
                            )}

                            <span
                              className={
                                match.item_type === "lost"
                                  ? "lost-badge"
                                  : "found-badge"
                              }
                            >
                              {(match.item_type || "").toUpperCase()}
                            </span>

                            <h4>{match.title}</h4>

                            <p>{match.description}</p>

                            <p>
                              <strong>Category:</strong>{" "}
                              {match.category}
                            </p>

                            <p>
                              <MapPin size={14} />{" "}
                              {[match.area, match.city]
                                .filter(Boolean)
                                .join(", ") || "Location unavailable"}
                            </p>

                            <div className="similarity-score">
                              <Sparkles size={16} />
                              AI Similarity Score:{" "}
                              <strong>
                                {Number(
                                  match.similarity_score
                                ).toFixed(2)}%
                              </strong>
                            </div>

                            {/* Contact Owner Button */}
                            <button
                              type="button"
                              className="contact-owner-button"
                              disabled={contactLoading[match.id]}
                              onClick={() => contactOwner(match.id)}
                            >
                              {contactLoading[match.id] ? (
                                <>
                                  <RefreshCw
                                    size={17}
                                    className="ai-spinner"
                                  />
                                  Loading Details...
                                </>
                              ) : contactDetails[match.id] ? (
                                <>
                                  <EyeOff size={17} />
                                  Hide Owner Details
                                </>
                              ) : (
                                <>
                                  <UserRound size={17} />
                                  Contact Owner
                                </>
                              )}
                            </button>

                            {/* Contact Owner Error */}
                            {contactErrors[match.id] && (
                              <p className="contact-error">
                                {contactErrors[match.id]}
                              </p>
                            )}

                            {/* Owner Contact Details */}
                            {contactDetails[match.id] && (
                              <div className="owner-contact-box">
                                <h4>Owner Details</h4>

                                <p>
                                  <UserRound size={16} />
                                  <strong>Name:</strong>{" "}
                                  {contactDetails[match.id].name ||
                                    "Not available"}
                                </p>

                                <p>
                                  <Mail size={16} />
                                  <strong>Email:</strong>{" "}
                                  {contactDetails[match.id].email ? (
                                    <a
                                      href={`mailto:${contactDetails[match.id].email}`}
                                    >
                                      {contactDetails[match.id].email}
                                    </a>
                                  ) : (
                                    "Not available"
                                  )}
                                </p>

                                <p>
                                  <Phone size={16} />
                                  <strong>Phone:</strong>{" "}
                                  {contactDetails[match.id].phone ? (
                                    <a
                                      href={`tel:${contactDetails[match.id].phone}`}
                                    >
                                      {contactDetails[match.id].phone}
                                    </a>
                                  ) : (
                                    "Not available"
                                  )}
                                </p>
                              </div>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="no-ai-matches">
                          <p>No potential matches found.</p>
                          <small>
                            Try again when more compatible items
                            are reported.
                          </small>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="empty-state">
                <MapPin size={35} />
                <h2>No matching items found</h2>
                <p>
                  Try changing your search or location filters.
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default BrowseItems;
