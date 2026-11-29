// Talks to the iTunes Search API and trims its results down to
// just the fields the client uses.
// Docs: https://performance-partners.apple.com/search-api

const BASE = 'https://itunes.apple.com';

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`iTunes request failed (${res.status})`);
  return res.json();
}

// iTunes gives 100x100 artwork; the same URL works with a bigger size.
function bigCover(url) {
  return url ? url.replace('100x100bb', '600x600bb') : '';
}

function toAlbum(item) {
  return {
    id: item.collectionId,
    name: item.collectionName,
    artist: item.artistName,
    year: item.releaseDate ? Number(item.releaseDate.slice(0, 4)) : null,
    genre: item.primaryGenreName,
    cover: bigCover(item.artworkUrl100),
    appleMusicUrl: item.collectionViewUrl,
  };
}

function toTrack(item) {
  return {
    id: item.trackId,
    number: item.trackNumber,
    disc: item.discNumber,
    name: item.trackName,
    durationMs: item.trackTimeMillis,
    previewUrl: item.previewUrl,
  };
}

export async function searchAlbums(term) {
  const params = new URLSearchParams({ term, entity: 'album', limit: '24' });
  const data = await getJson(`${BASE}/search?${params}`);
  return data.results.map(toAlbum);
}

export async function getAlbumTracks(albumId) {
  const params = new URLSearchParams({ id: albumId, entity: 'song' });
  const data = await getJson(`${BASE}/lookup?${params}`);
  // The first result is the album itself; the rest are its songs.
  return data.results
    .filter((item) => item.wrapperType === 'track')
    .map(toTrack)
    .sort((a, b) => a.disc - b.disc || a.number - b.number);
}
