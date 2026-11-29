import express from 'express';
import { getFavorites, addFavorite, removeFavorite } from './db.js';
import { searchAlbums, getAlbumTracks } from './itunes.js';

const app = express();
const PORT = 3001;

app.use(express.json());

// ----- iTunes routes -----
// Search iTunes for albums: /api/search?q=radiohead
app.get('/api/search', async (req, res) => {
  const q = req.query.q?.trim();
  if (!q) return res.status(400).json({ error: 'Add a search term with ?q=' });
  try {
    res.json(await searchAlbums(q));
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: 'Could not reach iTunes' });
  }
});

// Track list for one album (used by the details popup)
app.get('/api/albums/:id/tracks', async (req, res) => {
  try {
    res.json(await getAlbumTracks(req.params.id));
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: 'Could not reach iTunes' });
  }
});

// ----- test route -----
app.get('/api/hello', (req, res) => {
  res.json({ message: 'Server is working!' });
});

// ----- favorites routes -----
app.get('/api/favorites', async (req, res) => {
  res.json(await getFavorites());
});

app.post('/api/favorites', async (req, res) => {
  const album = req.body ?? {}; // body is undefined if nothing was sent
  if (!album.id || !album.name) {
    return res.status(400).json({ error: 'Album needs an id and name' });
  }
  res.status(201).json(await addFavorite(album));
});

app.delete('/api/favorites/:id', async (req, res) => {
  const removed = await removeFavorite(req.params.id);
  if (!removed) return res.status(404).json({ error: 'Not in favorites' });
  res.status(204).end();
});

// ----- start server (always last) -----
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});