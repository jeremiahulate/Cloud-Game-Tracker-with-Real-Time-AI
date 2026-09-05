import { useEffect, useState } from "react";
import ReviewCard from "../components/ReviewCard";
import { authFetch } from "../api/api";


export default function Profile() {
  const [user, setUser] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [loading, setLoading] = useState(true);

  async function loadProfile() {
  try {
    const [profileData, reviewsData] = await Promise.all([
      authFetch("/users/me/profile"),
      authFetch("/users/me/reviews"),
    ]);

    setUser(profileData);
    setFollowerCount(profileData.followers || 0);
    setReviews(reviewsData.items || []);
  } catch (error) {
    console.error("Failed to load profile:", error);
  } finally {
    setLoading(false);
  }
}

  useEffect(() => {
    loadProfile();
  }, []);

  async function handleFollowToggle() {
    try {
      if (isFollowing) {
        await authFetch(`/users/${PROFILE_USER_ID}/follow`, {
          method: "DELETE",
        });

        setIsFollowing(false);
        setFollowerCount((count) => Math.max(0, count - 1));
      } else {
        await authFetch(`/users/${PROFILE_USER_ID}/follow`, {
          method: "POST",
        });

        setIsFollowing(true);
        setFollowerCount((count) => count + 1);
      }
    } catch (error) {
      console.error("Follow action failed:", error);
      alert("Follow action failed.");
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
    alert(`Delete failed: ${error.message}`);
  }
}

  if (loading) return <div className="container">Loading profile...</div>;
  if (!user) return <div className="container">Profile not found.</div>;

  return (
    <div className="container">
      <section className="profile-header">
        <div
          className="profile-banner"
          style={{
            backgroundImage: user.bannerUrl ? `url(${user.bannerUrl})` : undefined,
          }}
        />

        <div className="profile-content">
          {user.avatarUrl ? (
            <img className="avatar-img" src={user.avatarUrl} alt={user.username} />
          ) : (
            <div className="avatar">
              {(user.displayName || user.username || "U").slice(0, 2).toUpperCase()}
            </div>
          )}

          <div>
            <h1>{user.displayName || "Unnamed User"}</h1>
            <p>@{user.username || user.userId}</p>
            <p>{user.bio || "No bio yet."}</p>

            <div className="profile-stats">
              <span>{followerCount} followers</span>
              <span>{user.following || 0} following</span>
            </div>
          </div>

          <button disabled>Edit Profile</button>
        </div>
      </section>

      <section>
        <h2>Favorite Games</h2>
        <div className="mini-game-row">
          {(user.favoriteGames || []).map((gameId) => (
            <div className="mini-game-card" key={gameId}>{gameId}</div>
          ))}
        </div>
      </section>

      <section>
        <h2>Wishlist</h2>
        <div className="mini-game-row">
          {(user.wishlist || []).map((gameId) => (
            <div className="mini-game-card" key={gameId}>{gameId}</div>
          ))}
        </div>
      </section>

      <section>
        <h2>Reviews</h2>
        <div className="review-list">
          {reviews.map((review) => (
            <ReviewCard
              key={review.reviewId || review.SK}
              review={review}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </section>
    </div>
  );
}