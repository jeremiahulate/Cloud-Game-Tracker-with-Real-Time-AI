export default function ReviewCard({ review, onDelete }) {
  const reviewId = review.reviewId || review.SK?.replace("REVIEW#", "");

  return (
    <div className="review-card">
      <div className="review-header">
        <div>
          <h3>{review.title}</h3>
          <p>@{review.username || "user"} • Rating {review.rating}/10</p>
        </div>

        {onDelete && (
          <button
            className="delete-btn"
            onClick={() => onDelete(reviewId)}
            disabled={!reviewId}
          >
            Delete
          </button>
        )}
      </div>

      <p>{review.body}</p>

      <span className="sentiment-badge">
        {review.sentimentLabel || "unknown"}
      </span>
    </div>
  );
}