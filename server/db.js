import { readFile, writeFile, mkdir } from 'node:fs/promises';

const DIR = new URL('./data/', import.meta.url);
const FILE = new URL('./data/favorites.json', import.meta.url);

async function load() {
  try {
    const text = await readFile(FILE, 'utf8');
    return JSON.parse(text);
  } catch (err) {
    // No file yet (fresh clone) means no favorites yet.
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function save(list) {
  await mkdir(DIR, { recursive: true }); // create server/data/ if missing
  await writeFile(FILE, JSON.stringify(list, null, 2));
}

// iTunes ids are numbers, but ids from the URL are strings,
// so compare them as strings.
function sameId(a, b) {
  return String(a) === String(b);
}

export async function getFavorites() {
  return load();
}

export async function addFavorite(album) {
  const list = await load();
  if (list.some((a) => sameId(a.id, album.id))) return album;
  list.unshift({ ...album, addedAt: new Date().toISOString() });
  await save(list);
  return album;
}

export async function removeFavorite(id) {
  const list = await load();
  const newList = list.filter((a) => !sameId(a.id, id));
  await save(newList);
  return newList.length !== list.length;
}
