import AlbumCard from './AlbumCard.jsx';

// Lays out a list of albums as cards. Used for both search results
// and My Albums. favoriteIds is a Set of album ids that are saved.
export default function AlbumGrid({
  albums,
  favoriteIds,
  onAdd,
  onRemove,
  onOpen,
  emptyMessage = 'No albums to show.',
}) {
  if (albums.length === 0) {
    return <p className="album-artist">{emptyMessage}</p>;
  }

  return (
    <section className="album-grid">
      {albums.map((album) => (
        <AlbumCard
          key={album.id}
          album={album}
          isFavorite={favoriteIds.has(album.id)}
          onAdd={onAdd}
          onRemove={onRemove}
          onOpen={onOpen}
        />
      ))}
    </section>
  );
}
