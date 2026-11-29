import { readFile, writeFile } from 'node:fs/promises';

const FILE = new URL('./data/favorites.json', import.meta.url);

async function load() {
  const text = await readFile(FILE, 'utf8');
  return JSON.parse(text);
}

async function save(list) {
  await writeFile(FILE, JSON.stringify(list, null, 2));
}

export async function getFavorites() {
  return load();
}

export async function addFavorite(album) {
  const list = await load();
  if (list.some((a) => a.id === album.id)) return album;
  list.unshift({ ...album, addedAt: new Date().toISOString() });
  await save(list);
  return album;
}

export async function removeFavorite(id) {
  const list = await load();
  const newList = list.filter((a) => a.id !== id);
  await save(newList);
  return newList.length !== list.length;
}