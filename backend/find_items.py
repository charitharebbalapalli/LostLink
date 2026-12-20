
import sqlite3

connection = sqlite3.connect("lostlink.db")
connection.row_factory = sqlite3.Row

print("\nREGISTERED USERS")
print("-" * 60)

users = connection.execute("""
    SELECT id, name, email
    FROM users
    ORDER BY id DESC
""").fetchall()

for user in users:
    print("User ID:", user["id"])
    print("Name:", user["name"])
    print("Email:", user["email"])
    print("-" * 60)

print("\nFOUND ITEMS")
print("-" * 60)

items = connection.execute("""
    SELECT id, title, item_type, user_id
    FROM items
    WHERE LOWER(item_type) = 'found'
    ORDER BY id DESC
""").fetchall()

for item in items:
    print("Item ID:", item["id"])
    print("Title:", item["title"])
    print("User ID:", item["user_id"])
    print("-" * 60)

connection.close()
