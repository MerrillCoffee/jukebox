import db from "#db/client";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  await db.query(`
    -- Insert 10 Playlists
    INSERT INTO playlists (name, description) VALUES
    ('Morning Vibes', 'Wake up music'),
    ('Workout', 'Pump iron to this'),
    ('Study Focus', 'Deep work'),
    ('Commute', 'Traffic jams'),
    ('Relaxing', 'Chill out'),
    ('Party', 'Weekend vibes'),
    ('Coding Session', 'Building apps'),
    ('Road Trip', 'Highway tunes'),
    ('Dinner Mix', 'Eating background'),
    ('Sleep', 'Drift off');

    -- Insert 20 Tracks
    INSERT INTO tracks (name, duration_ms) VALUES
    ('Track 1', 180000), ('Track 2', 200000), ('Track 3', 210000), ('Track 4', 190000), ('Track 5', 220000),
    ('Track 6', 230000), ('Track 7', 170000), ('Track 8', 240000), ('Track 9', 250000), ('Track 10', 160000),
    ('Track 11', 185000), ('Track 12', 205000), ('Track 13', 215000), ('Track 14', 195000), ('Track 15', 225000),
    ('Track 16', 235000), ('Track 17', 175000), ('Track 18', 245000), ('Track 19', 255000), ('Track 20', 165000);

    -- Insert 15 Playlist-Track relationships
    INSERT INTO playlists_tracks (playlist_id, track_id) VALUES
    (1, 1), (1, 2), (2, 3), (2, 4), (3, 5),
    (3, 6), (4, 7), (4, 8), (5, 9), (5, 10),
    (6, 11), (6, 12), (7, 13), (7, 14), (8, 15);
  `);
}