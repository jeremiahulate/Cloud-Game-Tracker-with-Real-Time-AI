import { useNavigate } from "react-router-dom";

export default function GameCarousel({ title, games = [] }) {
  const navigate = useNavigate();

  if (!games.length) return null;

  return (
    <section className="carousel-section">
      <div className="carousel-header">
        <h2>{title}</h2>
      </div>

      <div className="game-carousel">
        {games.map((game) => (
          <div
            className="carousel-game-card"
            key={game.gameId}
            onClick={() =>
              navigate(`/games/${game.gameId}`, { state: { game } })
            }
          >
            <div className="carousel-poster">
              {game.coverUrl ? (
                <img src={game.coverUrl} alt={game.title || game.gameId} />
              ) : (
                <div className="carousel-placeholder">🎮</div>
              )}

              {game.showRatingBadge &&game.averageRating && (
                <div className="poster-rating-badge">
                  ⭐ {game.averageRating}
                </div>
              )}

              {game.genres?.length > 0 && (
                <div className="poster-genre-tags">
                  {game.genres.slice(0, 2).map((genre) => (
                    <span key={genre}>{genre}</span>
                  ))}
                </div>
              )}

              {game.averageRating && (
                <div className="poster-rating-badge">
                  ⭐ {game.averageRating}
                </div>
              )}

              <div className="poster-overlay">
                <span>View Game</span>
              </div>
            </div>

            <h3>{game.title || game.gameId}</h3>

           <p>
            {game.reason
              ? game.reason
              : game.genres?.length > 0
              ? `${game.genres.slice(0, 2).join(", ")} • ${game.reviewCount || 0} reviews`
              : `${game.reviewCount || 0} reviews`}
          </p>
                      </div>
        ))}
      </div>
    </section>
  );
}