
from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
from datetime import datetime

app = Flask(__name__)
CORS(app)

DATABASE = "notes.db"


# Connect to database
def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


# Create notes table
def initialize_db():
    conn = get_db()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS notes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            content TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)

    conn.commit()
    conn.close()


# Display all notes
@app.route("/api/notes", methods=["GET"])
def get_notes():
    conn = get_db()

    notes = conn.execute(
        "SELECT * FROM notes ORDER BY id DESC"
    ).fetchall()

    conn.close()

    return jsonify([dict(note) for note in notes])


# Save a new note
@app.route("/api/notes", methods=["POST"])
def add_note():
    data = request.get_json() or {}
    content = data.get("content", "")

    if not isinstance(content, str) or not content.strip():
        return jsonify({
            "error": "Note cannot be empty"
        }), 400

    content = content.strip()

    created_at = datetime.now().strftime(
        "%d-%m-%Y %I:%M %p"
    )

    conn = get_db()

    cursor = conn.execute(
        "INSERT INTO notes (content, created_at) VALUES (?, ?)",
        (content, created_at)
    )

    conn.commit()
    note_id = cursor.lastrowid
    conn.close()

    return jsonify({
        "id": note_id,
        "content": content,
        "created_at": created_at
    }), 201


# Update an existing note
@app.route("/api/notes/<int:note_id>", methods=["PUT"])
def update_note(note_id):
    data = request.get_json() or {}
    content = data.get("content", "")

    if not isinstance(content, str) or not content.strip():
        return jsonify({
            "error": "Note cannot be empty"
        }), 400

    content = content.strip()

    conn = get_db()

    cursor = conn.execute(
        "UPDATE notes SET content = ? WHERE id = ?",
        (content, note_id)
    )

    conn.commit()
    updated = cursor.rowcount

    conn.close()

    if updated == 0:
        return jsonify({
            "error": "Note not found"
        }), 404

    return jsonify({
        "message": "Note updated successfully"
    })


# Delete a note
@app.route("/api/notes/<int:note_id>", methods=["DELETE"])
def delete_note(note_id):
    conn = get_db()

    cursor = conn.execute(
        "DELETE FROM notes WHERE id = ?",
        (note_id,)
    )

    conn.commit()
    deleted = cursor.rowcount
    conn.close()

    if deleted == 0:
        return jsonify({
            "error": "Note not found"
        }), 404

    return jsonify({
        "message": "Note deleted successfully"
    })


# Run Flask application
if __name__ == "__main__":
    initialize_db()

    app.run(
        debug=True,
        port=5000
    )
