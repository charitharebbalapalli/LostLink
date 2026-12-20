import sqlite3

db = sqlite3.connect("lostlink.db")

tables = db.execute(
    "SELECT name FROM sqlite_master WHERE type='table'"
).fetchall()

print("\n========== DATABASE TABLES ==========")

for table in tables:
    table_name = table[0]

    print("\nTABLE:", table_name)
    print("--------------------------------")

    columns = db.execute(
        f"PRAGMA table_info('{table_name}')"
    ).fetchall()

    for column in columns:
        print("Column:", column[1], "| Type:", column[2])

db.close()

print("\nDatabase inspection completed!")