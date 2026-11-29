import { useEffect, useRef, useState } from 'react';

// Turns 221000 (milliseconds) into "3:41".
function formatTime(ms) {
  if (!ms) return '';
  const totalSeconds = Math.round(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

// The popup. App only renders this when an album is open.
// tracks is null while loading, then an array.
export default function AlbumDetails({ album, tracks, isFavorite, onAdd, onRemove, onClose }) {
  const audioRef = useRef(null); // the preview that's currently playing
  const [playingId, setPlayingId] = useState(null);

  // Close the popup with the Escape key.
  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Stop any playing preview when the popup closes.
  useEffect(() => {
    return () => audioRef.current?.pause();
  }, []);

  function togglePreview(track) {
    audioRef.current?.pause();

    if (playingId === track.id) {
      setPlayingId(null);
      return;
    }

    const audio = new Audio(track.previewUrl);
    audio.addEventListener('ended', () => setPlayingId(null));
    audio.play().catch(() => setPlayingId(null));
    audioRef.current = audio;
    setPlayingId(track.id);
  }

  const details = [album.artist, album.year, album.genre].filter(Boolean).join(' · ');
  const spotifyUrl = `https://open.spotify.com/search/${encodeURIComponent(
    `${album.artist} ${album.name}`
  )}`;

  return (
    // Clicking the dark background closes it; clicks inside the box don't.
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          ×
        </button>

        <div className="modal-left">
          <img className="modal-cover" src={album.cover} alt={`${album.name} cover`} />
          <h2 className="modal-title">{album.name}</h2>
          <p className="album-artist">{details}</p>

          <div className="modal-buttons">
            {isFavorite ? (
              <>
                <span className="btn btn-added">✓ In My Albums</span>
                <button type="button" className="btn btn-remove" onClick={() => onRemove(album)}>
                  Remove from My Albums
                </button>
              </>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => onAdd(album)}>
                + Add to My Albums
              </button>
            )}
            {album.appleMusicUrl && (
              <a className="btn btn-outline" href={album.appleMusicUrl} target="_blank" rel="noreferrer">
                Apple Music
              </a>
            )}
            <a className="btn btn-outline" href={spotifyUrl} target="_blank" rel="noreferrer">
              Spotify
            </a>
          </div>
        </div>

        <div className="modal-right">
          <h3>Tracks</h3>
          {tracks === null && <p className="album-artist">Loading tracks...</p>}
          {tracks?.length === 0 && <p className="album-artist">No tracks found.</p>}
          {tracks?.length > 0 && (
            <ol className="track-list">
              {tracks.map((track) => (
                <li className="track" key={track.id}>
                  <span className="track-num">{track.number}</span>
                  <span className="track-name">{track.name}</span>
                  <span className="track-time">{formatTime(track.durationMs)}</span>
                  <button
                    type="button"
                    className="btn-play"
                    disabled={!track.previewUrl}
                    onClick={() => togglePreview(track)}
                    aria-label={playingId === track.id ? 'Pause preview' : 'Play preview'}
                  >
                    {playingId === track.id ? '❚❚' : '▶'}
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
