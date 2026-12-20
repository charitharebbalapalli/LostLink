import sys
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
from werkzeug.security import generate_password_hash, check_password_hash
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired
from functools import wraps

import sqlite3
import os
import uuid
import secrets

# ==========================================
# LOSTLINK AI MATCHING IMPORT
# ==========================================

import sys

# ==========================================
# FLASK APPLICATION CONFIGURATION
# ==========================================

app = Flask(__name__)
CORS(app)

# Project paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE = os.path.join(BASE_DIR, "lostlink.db")
# ==========================================
# LOSTLINK AI MATCHING IMPORT
# ==========================================

AI_MODULE_PATH = os.path.abspath(
    os.path.join(BASE_DIR, "..", "ai-module")
)

if AI_MODULE_PATH not in sys.path:
    sys.path.insert(0, AI_MODULE_PATH)

from ai_matcher import find_similar_items

# Stable authentication secret
SECRET_FILE = os.path.join(BASE_DIR, ".lostlink_secret")

SECRET_KEY = os.environ.get("LOSTLINK_SECRET_KEY")

if not SECRET_KEY:
    if os.path.exists(SECRET_FILE):
        with open(SECRET_FILE, "r") as file:
            SECRET_KEY = file.read().strip()
    else:
        SECRET_KEY = secrets.token_hex(32)

        with open(SECRET_FILE, "w") as file:
            file.write(SECRET_KEY)

app.config["SECRET_KEY"] = SECRET_KEY

token_serializer = URLSafeTimedSerializer(
    app.config["SECRET_KEY"],
    salt="lostlink-auth"
)

# Maximum upload size: 5 MB
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024

# Image upload folder
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}


# ==========================================
# DATABASE CONNECTION
# ==========================================

def get_db_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


# ==========================================
# DATABASE TABLE CREATION
# ==========================================

def create_table():

    connection = get_db_connection()

    try:
        # Items table
        connection.execute("""
            CREATE TABLE IF NOT EXISTS items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                category TEXT NOT NULL,
                item_type TEXT NOT NULL,
                country TEXT NOT NULL,
                state TEXT NOT NULL,
                district TEXT NOT NULL,
                city TEXT NOT NULL,
                area TEXT NOT NULL,
                landmark TEXT,
                date_reported TEXT NOT NULL,
                contact_name TEXT NOT NULL,
                contact_email TEXT NOT NULL,
                status TEXT DEFAULT 'Open',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
                # Add role column for admin access
        user_columns = connection.execute(
            "PRAGMA table_info(users)"
        ).fetchall()

        user_column_names = [
            column["name"] for column in user_columns
        ]

        if "role" not in user_column_names:
            connection.execute("""
                ALTER TABLE users
                ADD COLUMN role TEXT NOT NULL DEFAULT 'user'
            """)

        # Get existing item columns
        cursor = connection.execute("PRAGMA table_info(items)")
        columns = [column["name"] for column in cursor.fetchall()]

        # Add contact phone column
        if "contact_phone" not in columns:
            connection.execute("""
                ALTER TABLE items
                ADD COLUMN contact_phone TEXT
            """)

        # Add image column
        if "image_path" not in columns:
            connection.execute("""
                ALTER TABLE items
                ADD COLUMN image_path TEXT
            """)

        # Add user ID column
        if "user_id" not in columns:
            connection.execute("""
                ALTER TABLE items
                ADD COLUMN user_id INTEGER
            """)

        # Users table
                # Users table
        connection.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                phone TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # Ownership Questions Table
        connection.execute("""
            CREATE TABLE IF NOT EXISTS ownership_questions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                item_id INTEGER NOT NULL,
                question TEXT NOT NULL,
                answer_hash TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (item_id) REFERENCES items(id)
            )
        """)

        # Ownership Claims Table
        connection.execute("""
            CREATE TABLE IF NOT EXISTS ownership_claims (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                item_id INTEGER NOT NULL,
                claimant_id INTEGER NOT NULL,
                evidence TEXT,
                status TEXT DEFAULT 'pending',
                admin_notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (item_id) REFERENCES items(id),
                FOREIGN KEY (claimant_id) REFERENCES users(id)
            )
        """)
        # Ownership Claim Attempt Tracking Table
        connection.execute("""
            CREATE TABLE IF NOT EXISTS ownership_claim_attempts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                item_id INTEGER NOT NULL,
                claimant_id INTEGER NOT NULL,
                attempt_count INTEGER DEFAULT 0,
                last_attempt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(item_id, claimant_id),
                FOREIGN KEY (item_id) REFERENCES items(id),
                FOREIGN KEY (claimant_id) REFERENCES users(id)
            )
        """)

        connection.commit()

        print("Database tables initialized successfully!")

    except sqlite3.Error:
        connection.rollback()
        raise

    finally:
        connection.close()


# ==========================================
# IMAGE VALIDATION
# ==========================================

def allowed_file(filename):

    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    )


# ==========================================
# AUTHENTICATION DECORATOR
# ==========================================

def login_required(function):

    @wraps(function)
    def wrapper(*args, **kwargs):

        auth_header = request.headers.get("Authorization", "")

        if not auth_header.startswith("Bearer "):
            return jsonify({
                "error": "Please login to continue"
            }), 401

        token = auth_header.split(" ", 1)[1].strip()

        if not token:
            return jsonify({
                "error": "Authentication token missing"
            }), 401

        try:
            token_data = token_serializer.loads(
                token,
                max_age=86400
            )

            user_id = token_data.get("user_id")

            if not user_id:
                return jsonify({
                    "error": "Invalid authentication token"
                }), 401

            connection = get_db_connection()

            try:
                user = connection.execute("""
                    SELECT id FROM users WHERE id = ?
                """, (user_id,)).fetchone()

            finally:
                connection.close()

            if not user:
                return jsonify({
                    "error": "User account not found"
                }), 401

            request.user_id = user_id

        except SignatureExpired:
            return jsonify({
                "error": "Login session expired. Please login again"
            }), 401

        except (BadSignature, TypeError, ValueError):
            return jsonify({
                "error": "Invalid authentication token"
            }), 401

        return function(*args, **kwargs)

    return wrapper

# ==========================================
# ADMIN AUTHORIZATION DECORATOR
# ==========================================

def admin_required(function):

    @wraps(function)
    @login_required
    def wrapper(*args, **kwargs):

        connection = get_db_connection()

        try:
            user = connection.execute("""
                SELECT role
                FROM users
                WHERE id = ?
            """, (request.user_id,)).fetchone()

            if not user or user["role"] != "admin":
                return jsonify({
                    "error": "Admin access required"
                }), 403

        finally:
            connection.close()

        return function(*args, **kwargs)

    return wrapper

# ==========================================
# USER REGISTRATION API
# ==========================================

@app.route("/api/register", methods=["POST"])
def register():

    data = request.get_json(silent=True)

    if not data:
        return jsonify({
            "error": "Invalid request data"
        }), 400

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    phone = (data.get("phone") or "").strip()
    password = data.get("password") or ""

    if not name or not email or not phone or not password:
        return jsonify({
            "error": "All fields are required"
        }), 400

    if "@" not in email or "." not in email:
        return jsonify({
            "error": "Enter a valid email address"
        }), 400

    if len(password) < 8:
        return jsonify({
            "error": "Password must contain at least 8 characters"
        }), 400

    password_hash = generate_password_hash(password)

    connection = get_db_connection()

    try:
        cursor = connection.execute("""
            INSERT INTO users (
                name,
                email,
                phone,
                password_hash
            )
            VALUES (?, ?, ?, ?)
        """, (
            name,
            email,
            phone,
            password_hash
        ))

        user_id = cursor.lastrowid

        connection.commit()

        token = token_serializer.dumps({
            "user_id": user_id,
            "email": email
        })

        return jsonify({
            "message": "Registration successful",
            "token": token,
            "user": {
                "id": user_id,
                "name": name,
                "email": email
            }
        }), 201

    except sqlite3.IntegrityError:
        return jsonify({
            "error": "An account with this email already exists"
        }), 409

    except sqlite3.Error as error:
        connection.rollback()

        return jsonify({
            "error": str(error)
        }), 500

    finally:
        connection.close()


# ==========================================
# USER LOGIN API
# ==========================================

@app.route("/api/login", methods=["POST"])
def login():

    data = request.get_json(silent=True)

    if not data:
        return jsonify({
            "error": "Invalid request data"
        }), 400

    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({
            "error": "Email and password are required"
        }), 400

    connection = get_db_connection()

    try:
        user = connection.execute("""
            SELECT * FROM users WHERE email = ?
        """, (email,)).fetchone()

        if not user or not check_password_hash(
            user["password_hash"], password
        ):
            return jsonify({
                "error": "Invalid email or password"
            }), 401

        token = token_serializer.dumps({
            "user_id": user["id"],
            "email": user["email"]
        })

        return jsonify({
            "message": "Login successful",
            "token": token,
            "user": {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"]
            }
        }), 200

    finally:
        connection.close()


# ==========================================
# CURRENT USER API
# ==========================================

@app.route("/api/me", methods=["GET"])
@login_required
def current_user():

    connection = get_db_connection()

    try:
        user = connection.execute("""
            SELECT id, name, email, phone, role
            FROM users
            WHERE id = ?
        """, (request.user_id,)).fetchone()

        if not user:
            return jsonify({
                "error": "User not found"
            }), 404

        return jsonify(dict(user)), 200

    finally:
        connection.close()


# ==========================================
# HOME API
# ==========================================

@app.route("/")
def home():

    return jsonify({
        "message": "Welcome to LostLink API",
        "project": "Intelligent Lost and Found Platform",
        "database": "SQLite",
        "status": "Running successfully"
    })


# ==========================================
# DATABASE HEALTH CHECK
# ==========================================

@app.route("/api/health")
def health():

    try:
        connection = get_db_connection()
        connection.execute("SELECT 1")
        connection.close()

        return jsonify({
            "message": "SQLite database connected successfully"
        })

    except sqlite3.Error as error:
        return jsonify({
            "error": str(error)
        }), 500


# ==========================================
# SERVE UPLOADED IMAGES
# ==========================================

@app.route("/uploads/<filename>")
def uploaded_file(filename):

    return send_from_directory(
        app.config["UPLOAD_FOLDER"],
        filename
    )


# ==========================================
# REPORT LOST OR FOUND ITEM
# ==========================================

@app.route("/api/items", methods=["POST"])
@login_required
def add_item():

    # Support JSON and multipart image uploads
    if request.content_type and "multipart/form-data" in request.content_type:
        data = request.form
    else:
        data = request.get_json(silent=True)

    if data is None:
        return jsonify({
            "error": "Invalid request data"
        }), 400

    required_fields = [
        "title",
        "description",
        "category",
        "item_type",
        "country",
        "state",
        "district",
        "city",
        "area",
        "date_reported",
        "contact_name",
        "contact_email",
        "contact_phone"
    ]

    # Validate required fields
    for field in required_fields:

        if not isinstance(data.get(field), str) or not data[field].strip():
            return jsonify({
                "error": field + " is required"
            }), 400

    # Validate item type
    item_type = data["item_type"].strip().lower()

    if item_type not in ["lost", "found"]:
        return jsonify({
            "error": "Item type must be lost or found"
        }), 400

    # Handle optional image upload
    image_path = None
    uploaded_image = request.files.get("image")

    if uploaded_image and uploaded_image.filename:

        if not allowed_file(uploaded_image.filename):
            return jsonify({
                "error": "Only JPG, JPEG, PNG and WEBP images are allowed"
            }), 400

        original_filename = secure_filename(uploaded_image.filename)

        if "." not in original_filename:
            return jsonify({
                "error": "Invalid image filename"
            }), 400

        extension = original_filename.rsplit(".", 1)[1].lower()

        unique_filename = f"{uuid.uuid4().hex}.{extension}"

        image_path = unique_filename

        uploaded_image.save(
            os.path.join(UPLOAD_FOLDER, unique_filename)
        )

    connection = get_db_connection()

    try:
        cursor = connection.execute("""
            INSERT INTO items (
                title,
                description,
                category,
                item_type,
                country,
                state,
                district,
                city,
                area,
                landmark,
                date_reported,
                contact_name,
                contact_email,
                contact_phone,
                image_path,
                user_id
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            data["title"].strip(),
            data["description"].strip(),
            data["category"].strip(),
            item_type,
            data["country"].strip(),
            data["state"].strip(),
            data["district"].strip(),
            data["city"].strip(),
            data["area"].strip(),
            (data.get("landmark") or "").strip(),
            data["date_reported"].strip(),
            data["contact_name"].strip(),
            data["contact_email"].strip(),
            data["contact_phone"].strip(),
            image_path,
            request.user_id
        ))

        item_id = cursor.lastrowid

        connection.commit()

        return jsonify({
            "message": "Item reported successfully",
            "item_id": item_id,
            "image": image_path
        }), 201

    except sqlite3.Error as error:

        connection.rollback()

        # Remove uploaded image if database insertion fails
        if image_path:
            image_file = os.path.join(UPLOAD_FOLDER, image_path)

            if os.path.exists(image_file):
                os.remove(image_file)

        return jsonify({
            "error": str(error)
        }), 500

    finally:
        connection.close()


# ==========================================
# BROWSE AND FILTER ITEMS
# ==========================================

@app.route("/api/items", methods=["GET"])
@login_required
def get_items():

    connection = get_db_connection()

    query = "SELECT * FROM items WHERE 1=1"
    values = []

    # Location and category filters
    filters = [
        "country",
        "state",
        "district",
        "city",
        "area",
        "category"
    ]

    for field in filters:

        value = request.args.get(field)

        if value and value.strip():

            query += f" AND LOWER({field}) = LOWER(?)"
            values.append(value.strip())

    # Lost or found filter
    item_type = request.args.get("type")

    if item_type:

        item_type = item_type.strip().lower()

        if item_type not in ["lost", "found"]:
            connection.close()

            return jsonify({
                "error": "Type must be lost or found"
            }), 400

        query += " AND item_type = ?"
        values.append(item_type)

    query += " ORDER BY created_at DESC"

    try:
        items = connection.execute(
            query,
            values
        ).fetchall()

        result = []

        for item in items:

            item_data = dict(item)

            # Provide image URL
            if item_data.get("image_path"):

                item_data["image_url"] = (
                    request.host_url.rstrip("/")
                    + "/uploads/"
                    + item_data["image_path"]
                )

            else:
                item_data["image_url"] = None

            result.append(item_data)

        return jsonify(result), 200

    except sqlite3.Error as error:

        return jsonify({
            "error": str(error)
        }), 500

    finally:
        connection.close()

# ==========================================
# AI-BASED ITEM MATCHING API
# ==========================================

@app.route("/api/matches/<int:item_id>", methods=["GET"])
@login_required
def get_ai_matches(item_id):

    connection = get_db_connection()

    try:
        # Retrieve selected item
        source_item = connection.execute(
            "SELECT * FROM items WHERE id = ?",
            (item_id,)
        ).fetchone()

        if not source_item:
            return jsonify({
                "error": "Item not found"
            }), 404

        source_item = dict(source_item)

        # Only compare lost with found, or found with lost
        opposite_type = (
            "found" if source_item["item_type"] == "lost"
            else "lost"
        )

        candidate_rows = connection.execute("""
            SELECT *
            FROM items
            WHERE item_type = ?
            AND LOWER(status) = 'open'
            AND id != ?
        """, (
            opposite_type,
            item_id
        )).fetchall()

        candidate_items = [
            dict(item) for item in candidate_rows
        ]

        if not candidate_items:
            return jsonify({
                "message": "No opposite-type items available for matching",
                "matches": []
            }), 200

    finally:
        connection.close()

    try:
        # Run existing Sentence Transformers matcher
        matches = find_similar_items(
            source_item,
            candidate_items,
            limit=5
        )

        # Include uploaded image URLs
        for match in matches:

            image_path = next(
                (
                    item.get("image_path")
                    for item in candidate_items
                    if item["id"] == match["id"]
                ),
                None
            )

            if image_path:
                match["image_url"] = (
                    request.host_url.rstrip("/")
                    + "/uploads/"
                    + image_path
                )
            else:
                match["image_url"] = None

        # Return matching results
        return jsonify({
            "message": "AI matching completed successfully",
            "source_item": {
                "id": source_item["id"],
                "title": source_item["title"],
                "item_type": source_item["item_type"]
            },
            "total_matches": len(matches),
            "matches": matches
        }), 200

    except Exception as error:
        app.logger.exception("AI matching failed")

        return jsonify({
            "error": "AI matching failed",
            "details": str(error)
        }), 500



# ==========================================
# FILE UPLOAD ERROR HANDLER
# ==========================================

@app.errorhandler(413)
def file_too_large(error):

    return jsonify({
        "error": "Image size must not exceed 5 MB"
    }), 413



# ==========================================
# CONTACT ITEM OWNER API
# ==========================================

@app.route("/api/items/<int:item_id>/contact", methods=["GET"])
@login_required
def contact_item_owner(item_id):

    connection = get_db_connection()

    try:
        item = connection.execute("""
            SELECT
                items.id,
                items.title,
                items.user_id,
                items.contact_name,
                items.contact_email,
                items.contact_phone,
                users.name AS registered_name,
                users.email AS registered_email,
                users.phone AS registered_phone
            FROM items
            LEFT JOIN users
                ON items.user_id = users.id
            WHERE items.id = ?
        """, (item_id,)).fetchone()

        if not item:
            return jsonify({
                "error": "Item not found"
            }), 404

        # Get currently logged-in user's email
        current_user = connection.execute("""
            SELECT email
            FROM users
            WHERE id = ?
        """, (request.user_id,)).fetchone()

        # Prevent contacting yourself
        if item["user_id"] == request.user_id:
            return jsonify({
                "error": "You cannot contact yourself about your own item"
            }), 403

        # Prefer registered account details when available.
        # Otherwise, use contact details saved with the item.
        owner_name = (
            item["registered_name"]
            or item["contact_name"]
        )

        owner_email = (
            item["registered_email"]
            or item["contact_email"]
        )

        owner_phone = (
            item["registered_phone"]
            or item["contact_phone"]
        )

        # Additional self-contact protection for older records
        if (
            current_user
            and current_user["email"]
            and owner_email
            and current_user["email"].strip().lower()
            == owner_email.strip().lower()
        ):
            return jsonify({
                "error": "You cannot contact yourself about your own item"
            }), 403

        if not owner_name and not owner_email and not owner_phone:
            return jsonify({
                "error": "Owner contact information is unavailable"
            }), 404

        return jsonify({
            "message": "Owner details retrieved successfully",
            "item": {
                "id": item["id"],
                "title": item["title"]
            },
            "owner": {
                "name": owner_name,
                "email": owner_email,
                "phone": owner_phone
            }
        }), 200

    except sqlite3.Error:
        app.logger.exception("Contact owner API failed")

        return jsonify({
            "error": "Unable to retrieve owner details"
        }), 500

    finally:
        connection.close()

# ==========================================
# CREATE OWNERSHIP VERIFICATION QUESTIONS
# ==========================================

@app.route(
    "/api/items/<int:item_id>/verification-questions",
    methods=["POST"]
)
@login_required
def create_ownership_questions(item_id):

    data = request.get_json(silent=True) or {}
    questions = data.get("questions", [])

    if not isinstance(questions, list) or not questions:
        return jsonify({
            "error": "At least one verification question is required"
        }), 400

    if len(questions) > 3:
        return jsonify({
            "error": "Maximum 3 verification questions allowed"
        }), 400

    connection = get_db_connection()

    try:
        item = connection.execute("""
            SELECT id, user_id, item_type
            FROM items
            WHERE id = ?
        """, (item_id,)).fetchone()

        if not item:
            return jsonify({"error": "Item not found"}), 404

        if item["user_id"] != request.user_id:
            return jsonify({
                "error": "Only the item reporter can create questions"
            }), 403

        if (item["item_type"] or "").strip().lower() != "found":
            return jsonify({
                "error": "Verification questions are only allowed for found items"
            }), 400

        existing = connection.execute("""
            SELECT id FROM ownership_questions
            WHERE item_id = ?
        """, (item_id,)).fetchone()

        if existing:
            return jsonify({
                "error": "Verification questions already exist for this item"
            }), 409

        prepared_questions = []

        for entry in questions:
            if not isinstance(entry, dict):
                return jsonify({
                    "error": "Each question must contain a question and answer"
                }), 400

            question = str(entry.get("question", "")).strip()
            answer = str(entry.get("answer", "")).strip()

            if not question or not answer:
                return jsonify({
                    "error": "Question and answer cannot be empty"
                }), 400

            if len(question) > 300 or len(answer) > 200:
                return jsonify({
                    "error": "Question or answer is too long"
                }), 400

            answer_hash = generate_password_hash(
                answer.casefold()
            )

            prepared_questions.append((item_id, question, answer_hash))

        connection.executemany("""
            INSERT INTO ownership_questions
            (item_id, question, answer_hash)
            VALUES (?, ?, ?)
        """, prepared_questions)

        connection.commit()

        return jsonify({
            "message": "Ownership verification questions created successfully",
            "total_questions": len(prepared_questions)
        }), 201

    except sqlite3.Error:
        connection.rollback()
        app.logger.exception("Creating ownership questions failed")
        return jsonify({
            "error": "Unable to create verification questions"
        }), 500

    finally:
        connection.close()


# ==========================================
# GET OWNERSHIP VERIFICATION QUESTIONS
# ==========================================

@app.route(
    "/api/items/<int:item_id>/verification-questions",
    methods=["GET"]
)
@login_required
def get_ownership_questions(item_id):

    connection = get_db_connection()

    try:
        item = connection.execute("""
            SELECT id, item_type
            FROM items
            WHERE id = ?
        """, (item_id,)).fetchone()

        if not item:
            return jsonify({"error": "Item not found"}), 404

        if (item["item_type"] or "").strip().lower() != "found":
            return jsonify({
                "error": "Verification is only available for found items"
            }), 400

        questions = connection.execute("""
            SELECT id, question
            FROM ownership_questions
            WHERE item_id = ?
            ORDER BY id
        """, (item_id,)).fetchall()

        if not questions:
            return jsonify({
                "error": "No verification questions are available"
            }), 404

        return jsonify({
            "item_id": item_id,
            "questions": [
                {
                    "question_id": q["id"],
                    "question": q["question"]
                }
                for q in questions
            ]
        }), 200

    except sqlite3.Error:
        app.logger.exception("Fetching verification questions failed")
        return jsonify({
            "error": "Unable to retrieve verification questions"
        }), 500

    finally:
        connection.close()

# ==========================================
# SUBMIT OWNERSHIP CLAIM
# ==========================================

@app.route(
    "/api/items/<int:item_id>/claim",
    methods=["POST"]
)
@login_required
def submit_ownership_claim(item_id):

    data = request.get_json(silent=True) or {}
    answers = data.get("answers", [])
    evidence = str(data.get("evidence", "")).strip()

    if not isinstance(answers, list) or not answers:
        return jsonify({
            "error": "Please provide answers to the verification questions"
        }), 400

    if len(evidence) > 2000:
        return jsonify({
            "error": "Evidence description is too long"
        }), 400

    connection = get_db_connection()

    try:
        # Lock the transaction while checking attempts
        connection.execute("BEGIN IMMEDIATE")

        item = connection.execute("""
            SELECT id, user_id, item_type
            FROM items
            WHERE id = ?
        """, (item_id,)).fetchone()

        if not item:
            connection.rollback()
            return jsonify({"error": "Item not found"}), 404

        if (item["item_type"] or "").strip().lower() != "found":
            connection.rollback()
            return jsonify({
                "error": "Claims are only allowed for found items"
            }), 400

        if item["user_id"] == request.user_id:
            connection.rollback()
            return jsonify({
                "error": "You cannot claim your own reported item"
            }), 403

        existing_claim = connection.execute("""
            SELECT id FROM ownership_claims
            WHERE item_id = ? AND claimant_id = ?
        """, (item_id, request.user_id)).fetchone()

        if existing_claim:
            connection.rollback()
            return jsonify({
                "error": "You have already submitted a claim for this item"
            }), 409

        # Check attempt count
        attempt = connection.execute("""
            SELECT attempt_count
            FROM ownership_claim_attempts
            WHERE item_id = ? AND claimant_id = ?
        """, (item_id, request.user_id)).fetchone()

        attempt_count = attempt["attempt_count"] if attempt else 0

        if attempt_count >= 5:
            connection.rollback()
            return jsonify({
                "error": "Maximum verification attempts reached"
            }), 429

        # Retrieve correct answers securely
        stored_questions = connection.execute("""
            SELECT id, answer_hash
            FROM ownership_questions
            WHERE item_id = ?
            ORDER BY id
        """, (item_id,)).fetchall()

        if not stored_questions:
            connection.rollback()
            return jsonify({
                "error": "No verification questions are available"
            }), 404

        if len(answers) != len(stored_questions):
            connection.rollback()
            return jsonify({
                "error": "Please answer all verification questions"
            }), 400

        submitted_answers = {}

        for entry in answers:
            if not isinstance(entry, dict):
                connection.rollback()
                return jsonify({
                    "error": "Invalid answer format"
                }), 400

            question_id = entry.get("question_id")
            answer = entry.get("answer")

            if (
                not isinstance(question_id, int)
                or isinstance(question_id, bool)
                or not isinstance(answer, str)
                or not answer.strip()
            ):
                connection.rollback()
                return jsonify({
                    "error": "Invalid question or answer"
                }), 400

            if question_id in submitted_answers:
                connection.rollback()
                return jsonify({
                    "error": "Duplicate question answers are not allowed"
                }), 400

            submitted_answers[question_id] = answer.strip()

        correct_ids = {q["id"] for q in stored_questions}

        if set(submitted_answers.keys()) != correct_ids:
            connection.rollback()
            return jsonify({
                "error": "Submitted questions do not match this item"
            }), 400

        # Verify all answers
        all_correct = True

        for question in stored_questions:
            submitted_answer = submitted_answers[question["id"]]

            if not check_password_hash(
                question["answer_hash"],
                submitted_answer.casefold()
            ):
                all_correct = False
                break

        # Record an incorrect attempt
        if not all_correct:

            if attempt:
                connection.execute("""
                    UPDATE ownership_claim_attempts
                    SET attempt_count = attempt_count + 1,
                        last_attempt = CURRENT_TIMESTAMP
                    WHERE item_id = ? AND claimant_id = ?
                """, (item_id, request.user_id))

            else:
                connection.execute("""
                    INSERT INTO ownership_claim_attempts
                    (item_id, claimant_id, attempt_count)
                    VALUES (?, ?, 1)
                """, (item_id, request.user_id))

            connection.commit()

            remaining = 4 - attempt_count

            return jsonify({
                "error": "Verification answers did not match",
                "attempts_remaining": remaining
            }), 400

        # All answers match: create a pending claim
        connection.execute("""
            INSERT INTO ownership_claims
            (item_id, claimant_id, evidence, status)
            VALUES (?, ?, ?, 'pending')
        """, (
            item_id,
            request.user_id,
            evidence
        ))

        connection.commit()

        return jsonify({
            "message": "Verification answers matched. Your claim has been submitted for review.",
            "status": "pending",
            "next_step": "The item reporter or administrator must review your claim before handover."
        }), 201

    except sqlite3.Error:
        connection.rollback()
        app.logger.exception("Submitting ownership claim failed")

        return jsonify({
            "error": "Unable to submit ownership claim"
        }), 500

    finally:
        connection.close()

# ==========================================
# ADMIN - VIEW ALL OWNERSHIP CLAIMS
# ==========================================

@app.route("/api/admin/claims", methods=["GET"])
@admin_required
def get_admin_claims():

    connection = get_db_connection()

    try:
        claims = connection.execute("""
            SELECT
                ownership_claims.id AS claim_id,
                ownership_claims.item_id,
                ownership_claims.claimant_id,
                ownership_claims.evidence,
                ownership_claims.status,
                ownership_claims.admin_notes,
                ownership_claims.created_at,

                items.title AS item_title,
                items.description AS item_description,
                items.category,
                items.city,
                items.area,
                items.image_path,

                users.name AS claimant_name,
                users.email AS claimant_email,
                users.phone AS claimant_phone

            FROM ownership_claims

            JOIN items
                ON ownership_claims.item_id = items.id

            JOIN users
                ON ownership_claims.claimant_id = users.id

            ORDER BY ownership_claims.created_at DESC
        """).fetchall()

        result = []

        for claim in claims:
            claim_data = dict(claim)

            if claim_data.get("image_path"):
                claim_data["image_url"] = (
                    request.host_url.rstrip("/")
                    + "/uploads/"
                    + claim_data["image_path"]
                )
            else:
                claim_data["image_url"] = None

            result.append(claim_data)

        return jsonify({
            "message": "Ownership claims retrieved successfully",
            "total_claims": len(result),
            "claims": result
        }), 200

    except sqlite3.Error:
        app.logger.exception("Admin claims retrieval failed")

        return jsonify({
            "error": "Unable to retrieve ownership claims"
        }), 500

    finally:
        connection.close()

# ==========================================
# ADMIN - APPROVE OR REJECT OWNERSHIP CLAIM
# ==========================================

@app.route(
    "/api/admin/claims/<int:claim_id>",
    methods=["PUT"]
)
@admin_required
def update_claim_status(claim_id):

    data = request.get_json(silent=True) or {}

    status = (data.get("status") or "").strip().lower()
    admin_notes = (data.get("admin_notes") or "").strip()

    if status not in ["approved", "rejected"]:
        return jsonify({
            "error": "Status must be approved or rejected"
        }), 400

    if len(admin_notes) > 1000:
        return jsonify({
            "error": "Admin notes must not exceed 1000 characters"
        }), 400

    connection = get_db_connection()

    try:
        connection.execute("BEGIN IMMEDIATE")

        claim = connection.execute("""
            SELECT
                ownership_claims.id,
                ownership_claims.item_id,
                ownership_claims.status,
                items.status AS item_status
            FROM ownership_claims
            JOIN items
                ON ownership_claims.item_id = items.id
            WHERE ownership_claims.id = ?
        """, (claim_id,)).fetchone()

        if not claim:
            connection.rollback()
            return jsonify({
                "error": "Claim not found"
            }), 404

        if claim["status"] != "pending":
            connection.rollback()
            return jsonify({
                "error": "This claim has already been reviewed"
            }), 409

        if status == "approved" and claim["item_status"] != "Open":
            connection.rollback()
            return jsonify({
                "error": "This item is no longer available"
            }), 409

        connection.execute("""
            UPDATE ownership_claims
            SET status = ?, admin_notes = ?
            WHERE id = ?
        """, (status, admin_notes, claim_id))

        if status == "approved":
            connection.execute("""
                UPDATE items
                SET status = 'Claimed'
                WHERE id = ?
            """, (claim["item_id"],))

            # Reject other pending claims for this item
            connection.execute("""
                UPDATE ownership_claims
                SET status = 'rejected',
                    admin_notes = 'Another ownership claim was approved.'
                WHERE item_id = ?
                AND id != ?
                AND status = 'pending'
            """, (claim["item_id"], claim_id))

        connection.commit()

        return jsonify({
            "message": f"Claim {status} successfully",
            "claim_id": claim_id,
            "status": status
        }), 200

    except sqlite3.Error:
        connection.rollback()
        app.logger.exception("Updating ownership claim failed")

        return jsonify({
            "error": "Unable to update claim status"
        }), 500

    finally:
        connection.close()


# ==========================================
# START APPLICATION
# ==========================================

if __name__ == "__main__":

    create_table()

    print("================================")
    print("       LOSTLINK BACKEND         ")
    print("================================")
    print("SQLite database initialized!")
    print("User authentication enabled!")
    print("Image upload support enabled!")
    print("================================")

    app.run(
        debug=True,
        port=5000
    )