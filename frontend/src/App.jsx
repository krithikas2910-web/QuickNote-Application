
import { useState, useEffect } from "react";
import "./App.css";

const API = "http://127.0.0.1:5000/api/notes";

function App() {
  const [content, setContent] = useState(
    () => localStorage.getItem("quicknote-draft") || ""
  );

  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Auto-save unfinished draft
  useEffect(() => {
    localStorage.setItem("quicknote-draft", content);
  }, [content]);

  // Get all notes
  const fetchNotes = async () => {
    try {
      const response = await fetch(API);
      if (!response.ok) throw new Error("Unable to load notes");

      const data = await response.json();
      setNotes(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  // Create or update note
  const saveNote = async () => {
    if (!content.trim()) {
      alert("Please write something first!");
      return;
    }

    setLoading(true);

    try {
      const url = editingId ? `${API}/${editingId}` : API;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ content })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to save note");
      }

      alert(
        editingId
          ? "Note updated successfully!"
          : "Note saved successfully!"
      );

      setContent("");
      setEditingId(null);
      await fetchNotes();

    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Select note for editing
  const editNote = (note) => {
    setContent(note.content);
    setEditingId(note.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Cancel editing
  const cancelEdit = () => {
    setContent("");
    setEditingId(null);
  };

  // Search notes
  const filteredNotes = notes.filter((note) =>
    note.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Delete note
  const deleteNote = async (id) => {
    if (!window.confirm("Are you sure you want to delete this note?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) throw new Error("Failed to delete note");

      await fetchNotes();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>QuickNote</h1>
        <p>Capture your thoughts. Save your ideas.</p>
      </header>

      <main className="container">
        <section className="note-input">
          <h2>{editingId ? "Edit Note" : "Create a New Note"}</h2>

          <textarea
            placeholder="Write your thoughts here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />

          <button onClick={saveNote} disabled={loading}>
            {loading
              ? "Saving..."
              : editingId
              ? "Update Note"
              : "Save Note"}
          </button>

          {editingId && (
            <button onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </section>

        <section className="saved-notes">
          <h2>My Notes ({filteredNotes.length})</h2>

          <input
            type="text"
            placeholder="Search your notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          {filteredNotes.length === 0 ? (
            <p className="empty">
              {notes.length === 0
                ? "No notes yet. Create your first note!"
                : "No matching notes found."}
            </p>
          ) : (
            <div className="notes-grid">
              {filteredNotes.map((note) => (
                <article className="note-card" key={note.id}>
                  <p>{note.content}</p>
                  <small>{note.created_at}</small>

                  <button onClick={() => editNote(note)}>
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteNote(note.id)}
                  >
                    Delete
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer>QuickNote © 2026 | Your Personal Notes Space</footer>
    </div>
  );
}

export default App;
