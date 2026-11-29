import { useCallback, useEffect, useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import SearchBar from './components/SearchBar.jsx';
import AlbumGrid from './components/AlbumGrid.jsx';
import AlbumDetails from './components/AlbumDetails.jsx';

// Small helper: fetch JSON from our server and throw if it failed.
async function api(path, options) {
  const res = await fetch(path, options);
  if (!res.ok && res.status !== 404) throw new Error(`Request failed (${res.status})`);
  return res.status === 204 ? null : res.json();
}

export default function App() {
  const [activeTab, setActiveTab] = useState('favorites'); // 'favorites' | 'search'
  const [favorites, setFavorites] = useState([]);
  const [results, setResults] = useState([]);
  const [searchStatus, setSearchStatus] = useState('idle'); // idle | loading | done | error
  const [openAlbum, setOpenAlbum] = useState(null); // album shown in the popup
  const [tracks, setTracks] = useState(null); // null = still loading
  const [error, setError] = useState('');

  // Load saved albums once when the page opens.
  useEffect(() => {
    api('/api/favorites')
      .then(setFavorites)
      .catch(() => setError('Could not load your albums. Is the server running?'));
  }, []);

  // A Set makes "is this album saved?" a quick lookup for every card.
  const favoriteIds = useMemo(() => new Set(favorites.map((a) => a.id)), [favorites]);

  async function handleSearch(query) {
    setSearchStatus('loading');
    try {
      setResults(await api(`/api/search?q=${encodeURIComponent(query)}`));
      setSearchStatus('done');
    } catch {
      setSearchStatus('error');
    }
  }

  async function handleAdd(album) {
    setError('');
    try {
      await api('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(album),
      });
      setFavorites((prev) => (prev.some((a) => a.id === album.id) ? prev : [album, ...prev]));
    } catch {
      setError(`Could not add "${album.name}".`);
    }
  }

  async function handleRemove(album) {
    setError('');
    try {
      await api(`/api/favorites/${album.id}`, { method: 'DELETE' });
      setFavorites((prev) => prev.filter((a) => a.id !== album.id));
    } catch {
      setError(`Could not remove "${album.name}".`);
    }
  }

  async function handleOpen(album) {
    setOpenAlbum(album);
    setTracks(null);
    try {
      setTracks(await api(`/api/albums/${album.id}/tracks`));
    } catch {
      setTracks([]);
    }
  }

  // useCallback keeps this the same function between renders,
  // so AlbumDetails doesn't re-add its Escape-key listener every time.
  const handleClose = useCallback(() => {
    setOpenAlbum(null);
    setTracks(null);
  }, []);

  const gridProps = { favoriteIds, onAdd: handleAdd, onRemove: handleRemove, onOpen: handleOpen };

  return (
    <>
      <Header activeTab={activeTab} onTabChange={setActiveTab} favoriteCount={favorites.length} />

      <main className="container main">
        {error && <p className="album-artist">{error}</p>}

        {activeTab === 'search' ? (
          <>
            <SearchBar onSearch={handleSearch} />
            {searchStatus === 'loading' && <p className="album-artist">Searching...</p>}
            {searchStatus === 'error' && (
              <p className="album-artist">Search failed. Please try again.</p>
            )}
            {searchStatus === 'done' && (
              <>
                <h2 className="section-title">Results</h2>
                <AlbumGrid albums={results} emptyMessage="No albums found." {...gridProps} />
              </>
            )}
          </>
        ) : (
          <>
            <h2 className="section-title">My Albums</h2>
            <AlbumGrid
              albums={favorites}
              emptyMessage="You haven't added any albums yet. Use the Search tab to find some."
              {...gridProps}
            />
          </>
        )}
      </main>

      {openAlbum && (
        <AlbumDetails
          key={openAlbum.id}
          album={openAlbum}
          tracks={tracks}
          isFavorite={favoriteIds.has(openAlbum.id)}
          onAdd={handleAdd}
          onRemove={handleRemove}
          onClose={handleClose}
        />
      )}

      <footer className="footer">
        <div className="container">
          <p>Album Shelf · Data from the iTunes Search API</p>
        </div>
      </footer>
    </>
  );
}
