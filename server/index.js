import express from 'express';
import { getFavorites, addFavorite, removeFavorite } from './db.js';

const app = express();
const PORT = 3001;

app.use(express.json()); // lets the server read JSON request bodies

app.get('/api/favorites', async (req, res) => {
  res.json(await getFavorites());
});

app.post('/api/favorites', async (req, res) => {
  const album = req.body;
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

app.get('/api/hello', (req, res) => {
  res.json({ message: 'Server is working!' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});