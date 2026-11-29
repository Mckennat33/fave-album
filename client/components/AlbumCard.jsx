// One album tile. Clicking the cover opens the details popup.
// Not on your list: shows "+ Add".
// On your list: shows an "✓ Added" label plus a Remove button.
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

        <div className="card-buttons">
          {isFavorite ? (
            <>
              <span className="btn btn-added">✓ Added</span>
              <button type="button" className="btn btn-remove" onClick={() => onRemove(album)}>
                Remove
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => onAdd(album)}>
              + Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
