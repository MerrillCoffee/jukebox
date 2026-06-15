import express from "express";
import db from "#db/client";

const app = express();

app.use(express.json());

app.get("/tracks", async (req, res) => {
  try {
    const { rows } = await db.query("SELECT * FROM tracks");
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/tracks/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID format. Must be a number." });
    }

    const { rows } = await db.query("SELECT * FROM tracks WHERE id = $1", [id]);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Track not found." });
    }

    res.status(200).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/playlists", async (req, res) => {
  try {
    const { rows } = await db.query("SELECT * FROM playlists");
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /playlists - Create a new playlist
app.post("/playlists", async (req, res) => {
  try {
    // Check for missing body or missing required fields
    if (!req.body || !req.body.name || !req.body.description) {
      return res.status(400).json({ error: "Name and description are required." });
    }

    const { name, description } = req.body;
    
    // Insert and return the newly created record
    const { rows } = await db.query(
      "INSERT INTO playlists (name, description) VALUES ($1, $2) RETURNING *",
      [name, description]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /playlists/:id - Get a specific playlist
app.get("/playlists/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID format." });
    }

    const { rows } = await db.query("SELECT * FROM playlists WHERE id = $1", [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: "Playlist not found." });
    }

    res.status(200).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /playlists/:id/tracks - Get all tracks for a specific playlist
app.get("/playlists/:id/tracks", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: "Invalid ID format." });
    }

    // Check if the playlist actually exists first
    const playlistCheck = await db.query("SELECT * FROM playlists WHERE id = $1", [id]);
    if (playlistCheck.rows.length === 0) {
      return res.status(404).json({ error: "Playlist not found." });
    }

    // Join the tracks table with the playlists_tracks junction table
    const { rows } = await db.query(`
      SELECT tracks.* FROM tracks
      JOIN playlists_tracks ON tracks.id = playlists_tracks.track_id
      WHERE playlists_tracks.playlist_id = $1
    `, [id]);

    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/playlists/:id/tracks", async (req, res) => {
  try {
    const playlistId = parseInt(req.params.id, 10);
    if (isNaN(playlistId)) {
      return res.status(400).json({ error: "Invalid playlist ID." });
    }

    if (!req.body || req.body.trackId === undefined) {
      return res.status(400).json({ error: "trackId is required." });
    }

    const trackId = parseInt(req.body.trackId, 10);
    if (isNaN(trackId)) {
      return res.status(400).json({ error: "trackId must be a number." });
    }

    const playlistCheck = await db.query("SELECT * FROM playlists WHERE id = $1", [playlistId]);
    if (playlistCheck.rows.length === 0) {
      return res.status(404).json({ error: "Playlist not found." });
    }

    const trackCheck = await db.query("SELECT * FROM tracks WHERE id = $1", [trackId]);
    if (trackCheck.rows.length === 0) {
      return res.status(400).json({ error: "Track does not exist." });
    }

    const { rows } = await db.query(
      "INSERT INTO playlists_tracks (playlist_id, track_id) VALUES ($1, $2) RETURNING *",
      [playlistId, trackId]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: "Track is already in this playlist." });
    }
    res.status(500).json({ error: err.message });
  }
});

export default app;