import { useParams, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import ReviewCard from "../components/ReviewCard";
import { authFetch } from "../api/api";

export default function GameDetail() {
  const { gameId } = useParams();
  const location = useLocation();

  const [game, setGame] = useState(location.state?.game || null);

  const [reviews, setReviews] = useState([]);
  const [title, setTitle] = useState("");
  const [rating, setRating] = useState(9);
  const [body, setBody] = useState("");
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState("");
  const [gameLoading, setGameLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);
  const [isInLibrary, setIsInLibrary] = useState(false);
  const isGameReady = Boolean(game);

    useEffect(() => {
      loadGame();
      loadReviews();
      loadUserGameStatus();
    }, [gameId]);


  async function loadReviews() {
    try {
      const data = await authFetch(`/games/${gameId}/reviews`);
      setReviews(data.items || []);
    } catch (error) {
      console.error("Failed to load reviews:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleLibraryToggle() {
  try {
    if (isInLibrary) {
      await authFetch(`/games/${gameId}/library`, {
        method: "DELETE",
      });

      setIsInLibrary(false);
      setStatusMessage("Game removed from library.");
    } else {
      if (!game) {
        alert("Loading game data...");
        return;
      }

      await authFetch("/games", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(game),
      });

      setIsInLibrary(true);
      setStatusMessage("Game added to library.");
    }

    setTimeout(() => setStatusMessage(""), 2500);
  } catch (error) {
    console.error("Library action failed:", error);
    alert(error.message || "Library action failed.");
  }
}

  async function loadGame() {
  try {
    const data = await authFetch(`/games/${gameId}`);

    setGame((currentGame) => ({
      ...currentGame,
      ...data,
    }));
  } catch (error) {
    console.error("Failed to load game:", error);
  } finally {
    setGameLoading(false);
  }
}

  async function handlePostReview(event) {
    event.preventDefault();

    try {
      await authFetch("/reviews", {
        method: "POST",
        body: JSON.stringify({
          gameId,
          title,
          body,
          rating,
        }),
      });

      setTitle("");
      setRating(9);
      setBody("");
      await loadReviews();
    } catch (error) {
      console.error("Post review failed:", error);
      alert("Post review failed.");
    }
  }

  async function handleDelete(reviewId) {
    if (!reviewId) {
      alert("Missing review id.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this review?")) return;

    try {
      await authFetch(`/reviews/${encodeURIComponent(reviewId)}`, {
        method: "DELETE",
      });

      setReviews((items) =>
        items.filter(
          (review) =>
            review.reviewId !== reviewId &&
            review.SK !== `REVIEW#${reviewId}`
        )
      );
    } catch (error) {
      console.error("Delete failed:", error);
      alert(error.message || "Delete failed.");
    }
  }

  async function handleWishlistToggle() {
  try {
    if (game) {
      await authFetch("/games", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(game),
      });
    }

    if (isWishlisted) {
      await authFetch(`/games/${gameId}/wishlist`, {
        method: "DELETE",
      });
      setIsWishlisted(false);
      setStatusMessage("Game removed from wishlist.")
    } else {
      await authFetch(`/games/${gameId}/wishlist`, {
        method: "POST",
      });
      setIsWishlisted(true);
      setStatusMessage("Game added to wishlist.")
    }
    setTimeout(() => setStatusMessage(""), 2500);
  } catch (error) {
    console.error("Wishlist action failed:", error);
    alert(error.message || "Wishlist action failed.");
  }
}

    async function loadUserGameStatus() {
    try {
        const data = await authFetch(`/games/${gameId}/status`);
        setIsWishlisted(Boolean(data.isWishlisted));
        setIsFavorited(Boolean(data.isFavorited));
        setIsInLibrary(Boolean(data.isInLibrary));
    } catch (error) {
        console.error("Failed to load game status:", error);
    }
    }

    async function handleFavoriteToggle() {
    try {
        if (game) {
        await authFetch("/games", {
            method: "POST",
            headers: {
            "Content-Type": "application/json",
            },
            body: JSON.stringify(game),
        });
        }

        if (isFavorited) {
        await authFetch(`/games/${gameId}/favorite`, {
            method: "DELETE",
        });
        setIsFavorited(false);
        setStatusMessage("Game removed from Favorites.")
        } else {
        await authFetch(`/games/${gameId}/favorite`, {
            method: "POST",
        });
        setIsFavorited(true);
        setStatusMessage("Game added to Favorites.")
        }

        setTimeout(() => setStatusMessage(""), 2500);
    } catch (error) {
        console.error("Favorite action failed:", error);
        alert(error.message || "Favorite action failed.");
    }
    }

  return (
    <div className="container">
      <section className="game-detail">
        <div className="game-poster-large">
          {game?.coverUrl ? (
            <img src={game.coverUrl} alt={game.title} />
          ) : (
            <span>{gameId}</span>
          )}
        </div>

        <div>
          <h1>{game?.title || gameId}</h1>

          <p className="muted">
            {game?.releaseDate || "Release date unknown"}
          </p>

          <p>
            {game?.summary ||
              "Loading game data..."}
          </p>

          {game?.genres?.length > 0 && (
            <p>
              <strong>Genres:</strong> {game.genres.join(", ")}
            </p>
          )}

          {game?.platforms?.length > 0 && (
            <p>
              <strong>Platforms:</strong> {game.platforms.join(", ")}
            </p>
          )}

           <div className="game-actions">
            <button onClick={handleLibraryToggle} disabled={!isGameReady}>
                {isInLibrary ? "Remove from Library" : "Add to Library"}
            </button>

            <button onClick={handleFavoriteToggle} disabled={!isGameReady}>
                {isFavorited ? "Remove from Favorites" : "Add to Favorites"}
            </button>

            <button onClick={handleWishlistToggle} disabled={!isGameReady}>
                {isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
            </button>
            </div>

          {statusMessage && (
            <p className="status-message">{statusMessage}</p>
          )}
        </div>
      </section>

      <section className="card">
        <h2>Post a Review</h2>

        <form className="review-form" onSubmit={handlePostReview}>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Review title"
            required
          />

          <input
            type="number"
            min="1"
            max="10"
            value={rating}
            onChange={(event) => setRating(Number(event.target.value))}
            required
          />

          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Write your review..."
            required
          />

          <button type="submit">Post Review</button>
        </form>
      </section>

      <section>
        <h2>Reviews</h2>

        {loading ? (
          <p>Loading reviews...</p>
        ) : (
          <div className="review-list">
            {reviews.map((review) => (
              <ReviewCard
                key={review.reviewId || review.SK}
                review={review}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}