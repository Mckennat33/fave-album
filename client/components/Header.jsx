// Top bar: logo + the two tabs.
// It doesn't store anything itself — App tells it which tab is active
// and what to do when a tab is clicked.
export default function Header({ activeTab, onTabChange, favoriteCount }) {
  return (
    <header className="header">
      <div className="container header-inner">
        <h1 className="logo">Album Shelf</h1>

        <nav className="tabs">
          <button
            type="button"
            className={activeTab === 'favorites' ? 'tab active' : 'tab'}
            onClick={() => onTabChange('favorites')}
          >
            My Albums ({favoriteCount})
          </button>
          <button
            type="button"
            className={activeTab === 'search' ? 'tab active' : 'tab'}
            onClick={() => onTabChange('search')}
          >
            Search
          </button>
        </nav>
      </div>
    </header>
  );
}
