import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { authFetch } from "../api/api";
import { useNavigate } from "react-router-dom";
import GameCarousel from "../components/GameCarousel";

export default function Games() {
  const [searchParams, setSearchParams] = useSearchParams();

  const navigate = useNavigate();
  const initialQuery = searchParams.get("q") || "";

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [games, setGames] = useState([]);
  const [genreFilters, setGenreFilters] = useState([]);
  const [sortFilter, setSortFilter] = useState("none");
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const popularGenres = [
  "Action",
  "Adventure",
  "Role-playing (RPG)",
  "Shooter",
  "Strategy",
  "Platform",
  "Puzzle",
  "Indie",
  "Racing",
  "Sport",
  "Fighting",
  "Simulator",
];

  async function searchGames(query, nextOffset = 0, append = false) {
    const trimmedQuery = query.trim();

    const searchPath = trimmedQuery 
        ? `/games/search?q=${encodeURIComponent(trimmedQuery)}&limit=20&offset=${nextOffset}`
        : `/games/search?limit=20&offset=${nextOffset}`;

    try {
        if (append) {
            setLoadingMore(true);
        } else {
            setLoading(true);
        }

      const data = await authFetch(searchPath);
      if (append) {
        setGames((current) => [...current, ...(data.items || [])]);
      } else {
        setGames(data.items || []);
      }

      setOffset(data.nextOffset || nextOffset + 20);
      setHasMore(Boolean(data.hasMore));
    } catch (error) {
      console.error("Failed to search games:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  useEffect(() => {
    searchGames(initialQuery || "", 0, false);
  }, [initialQuery]);

  async function handleSearch(event) {
    event.preventDefault();

    const query = searchQuery.trim();
    if (!query) return;

    setSearchParams({ q: query });
    setOffset(0);
    await searchGames(query, 0, false);
  }

  const genres = popularGenres;

  const filteredGames = useMemo(() => {
    let result = [...games];

    if (genreFilters.length > 0) {
      result = result.filter((game) =>
        genreFilters.some((genre) => game.genres?.includes(genre))
      );
    }

    if (sortFilter === "high-to-low") {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    if (sortFilter === "low-to-high") {
      result.sort((a, b) => (a.rating || 0) - (b.rating || 0));
    }

    if (sortFilter === "no-reviews") {
      result = result.filter((game) => !game.ratingCount || game.ratingCount === 0);
    }

    return result;
  }, [games, genreFilters, sortFilter]);

   useEffect(() => {
  function handleScroll() {
    const nearBottom =
      window.innerHeight + window.scrollY >= document.body.offsetHeight - 500;

    if (nearBottom && hasMore && !loadingMore && !loading) {
        searchGames(searchQuery, offset, true);
    }
  }

  window.addEventListener("scroll", handleScroll);
  return () => window.removeEventListener("scroll", handleScroll);
}, [hasMore, loadingMore, loading, offset, searchQuery]);

  return (
    <div className="container">
      <section className="card games-search-page">
        <h1>Games</h1>
        <p className="muted">Search IGDB and filter games by genre or rating.</p>

        <form className="game-search-form" onSubmit={handleSearch}>
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search games..."
          />

          <button type="submit">
            {loading ? "Searching..." : "Search"}
          </button>
        </form>
    <div className="games-filter-row">

        <div className="genre-checkbox-grid">
        {genres
            .filter((genre) => genre !== "all")
            .map((genre) => (
            <label key={genre} className="genre-checkbox">
                <input
                type="checkbox"
                checked={genreFilters.includes(genre)}
                onChange={() => {
                    setGenreFilters((current) =>
                    current.includes(genre)
                        ? current.filter((g) => g !== genre)
                        : [...current, genre]
                    );
                }}
                />
                <span>{genre}</span>
            </label>
            ))}
        </div>
          <select
            value={sortFilter}
            onChange={(event) => setSortFilter(event.target.value)}
          >
            <option value="none">Default Sort</option>
            <option value="high-to-low">Rating: High to Low</option>
            <option value="low-to-high">Rating: Low to High</option>
            <option value="no-reviews">No Reviews</option>
          </select>

          <button onClick={() => setGenreFilters([])}>
            Clear Genres
            </button>
        </div>
      </section>

      {loading ? (
        <p>Loading games...</p>
      ) : (
<section>
  <h2>
    {searchQuery.trim()
      ? `Results for "${searchQuery}"`
      : "Search for games"}
  </h2>

  <div className="games-grid">
    {filteredGames.map((game) => (
      <div
        key={game.gameId}
        className="game-card clickable-card"
        onClick={() =>
          navigate(`/games/${game.gameId}`, { state: { game } })
        }
      >
        <div className="game-poster">
          {game.coverUrl ? (
            <img src={game.coverUrl} alt={game.title} />
          ) : (
            <div className="placeholder">No Image</div>
          )}
        </div>

        <div className="game-info">
          <h3>{game.title}</h3>

          <p className="game-meta">
            {game.genres?.join(", ") || "No genres"}
          </p>

          <p className="game-meta">
            ⭐ {game.userAvgrating ?? Math.round(game.rating) ?? "N/A"}
          </p>

          <p className="game-meta">
            📝 {game.userReviewCount || 0} reviews
          </p>
        </div>
      </div>
    ))}
  </div>

 {loadingMore && <p className="muted">Loading more games...</p>}

 {!loadingMore && hasMore && (
  <p className="muted">Scroll to load more games...</p>
 )}

 {!hasMore && filteredGames.length > 0 && (
  <p className="muted">You've reached the end.</p>
 )}

</section>
      )}

      {!loading && searchQuery && filteredGames.length === 0 && (
        <p className="muted">No games found.</p>
      )}
    </div>
  );
}