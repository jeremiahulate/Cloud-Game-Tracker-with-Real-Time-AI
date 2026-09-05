import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ReviewCard from "../components/ReviewCard";
import { authFetch } from "../api/api";
import GameCarousel from "../components/GameCarousel";

export default function Home() {
  const [topGames, setTopGames] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(true);
  const [recentReviews, setRecentReviews] = useState([]);

  console.log("recentReviews state:", recentReviews);

  const navigate = useNavigate();
  function cleanDate(value) {
    return new Date(String(value || "").split("#")[0]);
  }

  async function loadHome() {
    try {
      const [topGamesData, recommendationsData, recentReviewsData] = 
      await Promise.all([
        authFetch("/analytics/top-games"),
        authFetch("/recommendations"),
        authFetch("/users/me/reviews"),
      ]);

      setTopGames(topGamesData.items || []);
      setRecommendations(recommendationsData.items || []);
      setRecentReviews((recentReviewsData.items || [])
      .sort((a, b) => cleanDate(b.createdAt) - cleanDate(a.createdAt))
      .slice(0, 5)
     );
    } catch (error) {
      console.error("Failed to load home:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHome();
  }, []);

  useEffect(() => {
  const query = searchQuery.trim();

  if (!query) {
    setSearchResults([]);
    return;
  }

  const timer = setTimeout(async () => {
    try {
      setSearching(true);
      const data = await authFetch(
        `/games/search?q=${encodeURIComponent(query)}`
      );
      setSearchResults(data.items || []);
    } catch (error) {
      console.error("Live game search failed:", error);
    } finally {
      setSearching(false);
    }
  }, 500);

  return () => clearTimeout(timer);
}, [searchQuery]);

  async function handleSearch(event) {
    event.preventDefault();

    const query = searchQuery.trim();
    if (!query) return;

    navigate(`/games?search=${encodeURIComponent(query)}`);
  }

  async function openGame(game) {
  try {
    await authFetch("/games", {
      method: "POST",
      body: JSON.stringify(game),
    });

    navigate(`/games/${game.gameId}`, { state: { game } });
  } catch (error) {
    console.error("Failed to save game before opening:", error);
    navigate(`/games/${game.gameId}`, { state: { game } });
  }
}
    async function openGameDetail(game) {
        navigate(`/games/${game.gameId}`, { state: { game } });
    }

  return (
    <div className="container">
      <section className="hero">
        <div>
          <h1>Track games you play.</h1>
          <p>Review, rate, wishlist, and follow what your friends are playing.</p>
        </div>

        <Link to="/games/igdb-740" className="primary-link">
          View Game
        </Link>
      </section>

      <section className="card">
        <h2>Search Games</h2>

        <form className="game-search-form" onSubmit={handleSearch}>
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search IGDB games..."
          />
          <button type="submit">
            {searching ? "Searching..." : "Search"}
          </button>
        </form>

        <div className="game-row search-results">
          {searchResults.map((game) => (
            <div
              className="game-card"
              key={game.gameId}
              onClick={() => openGame(game)}
            >
              <div className="game-poster">
                {game.coverUrl ? (
                  <img src={game.coverUrl} alt={game.title} />
                ) : (
                  <span>{game.title}</span>
                )}
              </div>

              <div className="game-info">
                <h3>{game.title}</h3>
                <p>{game.releaseDate || "Release date unknown"}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

     <section>
      {loading ? (
        <>
        <div className="title-skeleton" />
        <div className="game-row">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="game-card-skeleton" />
          ))}
        </div>
        </>
      ) : (
        <GameCarousel title="Top Games" games={topGames} />
      )}
    </section>

      <section>
        {loading ? (
          <>
          <div className="title-skeleton" />
          <div className="game-row">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="game-card-skeleton" />
            ))}
          </div>
          </>
        ) : (
          <GameCarousel title="Recommended Games" games={recommendations} />
        )}
      </section>
        <section>
          <h2>Your Recent Activity</h2>

          {loading ? (
            <div className="review-list">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="review-skeleton" />
              ))}
            </div>
          ) : recentReviews.length === 0 ? (
            <p className="muted">No recent reviews yet.</p>
          ) : (
            <div className="review-list">
              {recentReviews.map((review) => (
                <ReviewCard
                  key={review.reviewId || review.SK}
                  review={{
                    ...review,
                    username: review.username || "you",
                  }}
                />
              ))}
            </div>
          )}
        </section>
    </div>
  );
}