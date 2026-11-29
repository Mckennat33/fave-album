// One album tile. Clicking the cover opens the details popup;
// the button adds it to favorites, or removes it if it's already added.
export default function AlbumCard({ album, isFavorite, onAdd, onRemove, onOpen }) {
  return (
    <div className="album-card">
      <img
        className="album-cover"
        src={album.cover}
        alt={`${album.name} cover`}
        onClick={() => onOpen(album)}
      />
      <div className="album-info">
        <h3 className="album-title">{album.name}</h3>
        <p className="album-artist">
          {album.artist}
          {album.year && ` · ${album.year}`}
        </p>

        {isFavorite ? (
          <button
            type="button"
            className="btn btn-added"
            title="Remove from My Albums"
            onClick={() => onRemove(album)}
          >
            ✓ Added
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={() => onAdd(album)}>
            + Add
          </button>
        )}
      </div>
    </div>
  );
}
