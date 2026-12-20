
import sys
import os

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from ai_matcher import find_similar_items

lost_item = {
    "id": 1,
    "title": "Samsung mobile phone",
    "description": "Black Samsung smartphone with a cracked screen",
    "category": "Electronics",
    "city": "Chennai",
    "area": "Madhuravoyal"
}

found_items = [
    {
        "id": 2,
        "title": "Black mobile phone",
        "description": "Found a black Samsung phone near a bus stop",
        "category": "Electronics",
        "city": "Chennai",
        "area": "Madhuravoyal",
        "item_type": "found",
        "date_reported": "2026-12-13",
        "status": "active"
    },
    {
        "id": 3,
        "title": "Brown leather wallet",
        "description": "Found a brown wallet containing cards",
        "category": "Accessories",
        "city": "Chennai",
        "area": "Anna Nagar",
        "item_type": "found",
        "date_reported": "2026-12-13",
        "status": "active"
    }
]

matches = find_similar_items(lost_item, found_items)

print("\nLOSTLINK AI MATCHING RESULTS")
print("----------------------------")

for match in matches:
    print("\nItem:", match["title"])
    print("Similarity:", match["similarity_score"], "%")
    print("Location:", match["city"], "-", match["area"])
