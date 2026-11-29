import express from 'express';

const app = express();
const PORT = 3001;

app.use(express.json()); // lets the server read JSON request bodies

app.get('/api/hello', (req, res) => {
  res.json({ message: 'Server is working!' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});