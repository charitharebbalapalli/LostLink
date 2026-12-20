
from sentence_transformers import SentenceTransformer, util

# Pretrained AI model
MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"

model = None

# Minimum score required to show a potential match
MINIMUM_MATCH_SCORE = 40.0


def get_model():
    """Load the AI model only once."""
    global model

    if model is None:
        print("Loading LostLink AI model...")
        model = SentenceTransformer(MODEL_NAME)
        print("LostLink AI model loaded successfully!")

    return model


def get_value(item, field):
    """Safely retrieve and normalize item details."""
    return str(item.get(field) or "").strip()


def normalize(value):
    """Normalize text for comparison."""
    return str(value or "").strip().lower()


def create_item_text(item):
    """
    Create text for semantic comparison.
    Focus on item identity rather than location.
    """

    title = get_value(item, "title")
    description = get_value(item, "description")

    return (
        f"Item name: {title}. "
        f"Item description: {description}."
    )


def find_similar_items(source_item, candidate_items, limit=5):
    """
    Find similar lost and found reports using:
    1. Sentence Transformers semantic similarity.
    2. Category compatibility.
    3. City and area location relevance.
    """

    if not candidate_items:
        return []

    ai_model = get_model()

    source_text = create_item_text(source_item)

    # Create source embedding
    source_embedding = ai_model.encode(
        source_text,
        convert_to_tensor=True,
        normalize_embeddings=True
    )

    matches = []

    # Process only category-compatible candidates
    compatible_items = []

    source_category = normalize(
        source_item.get("category")
    )

    for item in candidate_items:

        candidate_category = normalize(
            item.get("category")
        )

        # Different categories should not be matched
        if source_category != candidate_category:
            continue

        compatible_items.append(item)

    if not compatible_items:
        return []

    candidate_texts = [
        create_item_text(item)
        for item in compatible_items
    ]

    # Generate candidate embeddings
    candidate_embeddings = ai_model.encode(
        candidate_texts,
        convert_to_tensor=True,
        normalize_embeddings=True
    )

    # Calculate semantic similarity
    similarity_scores = util.cos_sim(
        source_embedding,
        candidate_embeddings
    )[0]

    for index, item in enumerate(compatible_items):

        semantic_score = float(
            similarity_scores[index].item()
        )

        # Convert semantic similarity to percentage
        semantic_percentage = max(
            0.0,
            semantic_score * 100
        )

        # Compare location
        source_city = normalize(
            source_item.get("city")
        )

        candidate_city = normalize(
            item.get("city")
        )

        source_area = normalize(
            source_item.get("area")
        )

        candidate_area = normalize(
            item.get("area")
        )

        location_bonus = 0.0

        # Same city: add 8 points
        if source_city and source_city == candidate_city:
            location_bonus += 8.0

        # Same area: add 7 points
        if source_area and source_area == candidate_area:
            location_bonus += 7.0

        # Combined score
        final_score = min(
            100.0,
            (semantic_percentage * 0.85) + location_bonus
        )

        final_score = round(final_score, 2)

        # Filter weak matches
        if final_score < MINIMUM_MATCH_SCORE:
            continue

        matches.append({
            "id": item.get("id"),
            "title": get_value(item, "title"),
            "description": get_value(item, "description"),
            "category": get_value(item, "category"),
            "item_type": get_value(item, "item_type"),
            "city": get_value(item, "city"),
            "area": get_value(item, "area"),
            "date_reported": get_value(item, "date_reported"),
            "status": get_value(item, "status"),
            "semantic_score": round(
                semantic_percentage, 2
            ),
            "location_bonus": round(
                location_bonus, 2
            ),
            "similarity_score": final_score
        })

    # Sort highest-scoring matches first
    matches.sort(
        key=lambda item: item["similarity_score"],
        reverse=True
    )

    return matches[:limit]
