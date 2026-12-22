import { useState } from 'react';
import { siteConfig } from '../config/siteConfig';
import { useReviews } from '../context/ReviewContext';
import StarRating from './StarRating';
import './ReviewSection.css';

const STAR_LEVELS = [5, 4, 3, 2, 1];

function formatReviewDate(isoDate) {
  try {
    return new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

/**
 * Customer Reviews Section — built faithfully from the uploaded reference layout:
 * Left column: Overall stars, total count, and 5-star breakdown progress bars.
 * Right column: Multi-criteria rating form ("Your rating *", criteria rows, review, name, email).
 * Below: Individual customer reviews list with dates and ratings.
 */
export default function ReviewSection({ product }) {
  const { getProductReviews, getReviewStats, addReview } = useReviews();
  const reviews = getProductReviews(product.id);
  const stats = getReviewStats(product.id);

  const [overallRating, setOverallRating] = useState(0);
  const [criteriaRatings, setCriteriaRatings] = useState(() =>
    siteConfig.reviewCriteria.reduce((acc, item) => {
      acc[item.key] = 0;
      return acc;
    }, {})
  );
  const [comment, setComment] = useState('');
  const [author, setAuthor] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState('');

  const handleCriteriaChange = (key, score) => {
    setCriteriaRatings((prev) => ({ ...prev, [key]: score }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setSubmittedMessage('');

    if (overallRating < 1) {
      setError('Please select an overall star rating before submitting.');
      return;
    }
    if (!comment.trim()) {
      setError('Please write a short review describing your experience.');
      return;
    }
    if (!author.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address (it will not be published).');
      return;
    }

    addReview(product.id, {
      author,
      rating: overallRating,
      criteria: criteriaRatings,
      comment,
    });

    setOverallRating(0);
    setCriteriaRatings(
      siteConfig.reviewCriteria.reduce((acc, item) => {
        acc[item.key] = 0;
        return acc;
      }, {})
    );
    setComment('');
    setAuthor('');
    setEmail('');
    setSubmittedMessage('Thank you. Your review has been added below.');
  };

  return (
    <section
      id="customer-reviews"
      className="reviews-section"
      aria-labelledby="customer-reviews-heading"
    >
      <div className="reviews-panel">
        <h2 id="customer-reviews-heading" className="reviews-panel__title">
          Customer Reviews
        </h2>

        <div className="reviews-panel__grid">
          {/* Left Column: Overall Rating + 5-Row Histogram */}
          <div className="reviews-summary">
            <div className="reviews-summary__head">
              <StarRating value={stats.average} size={20} />
              {stats.count > 0 && (
                <p className="reviews-summary__score tabular-nums">
                  {stats.average.toFixed(1)} out of 5
                </p>
              )}
              <p className="reviews-summary__count tabular-nums">
                {stats.count} {stats.count === 1 ? 'review' : 'reviews'}
              </p>
            </div>

            <div className="reviews-breakdown" aria-label="Rating breakdown">
              {STAR_LEVELS.map((level) => {
                const countForStar = stats.distribution[level] || 0;
                const percent =
                  stats.count > 0 ? Math.round((countForStar / stats.count) * 100) : 0;

                return (
                  <div key={level} className="reviews-breakdown__row">
                    <div className="reviews-breakdown__stars" aria-label={`${level} stars`}>
                      <StarRating value={level} size={13} />
                    </div>

                    <div className="reviews-breakdown__bar-track" aria-hidden="true">
                      <div
                        className="reviews-breakdown__bar-fill"
                        style={{ width: `${percent}%` }}
                      />
                    </div>

                    <span className="reviews-breakdown__num tabular-nums">
                      {countForStar}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Review Submission Form */}
          <div className="reviews-form-wrap">
            <h3 className="reviews-form__heading">
              {stats.count === 0
                ? `Be the first to review “${product.name}”`
                : `Write a review for “${product.name}”`}
            </h3>
            <p className="reviews-form__note">
              Your email address will not be published. Required fields are marked{' '}
              <span className="form-required">*</span>
            </p>

            <form className="reviews-form" onSubmit={handleSubmit} noValidate>
              <div className="reviews-criteria-list">
                <div className="reviews-criteria-row">
                  <span className="reviews-criteria-label">
                    Your rating <span className="form-required">*</span> :
                  </span>
                  <StarRating
                    interactive
                    value={overallRating}
                    onChange={setOverallRating}
                    size={18}
                    label="Your overall rating"
                  />
                </div>

                {siteConfig.reviewCriteria.map((criterion) => (
                  <div key={criterion.key} className="reviews-criteria-row">
                    <span className="reviews-criteria-label">{criterion.label} :</span>
                    <StarRating
                      interactive
                      value={criteriaRatings[criterion.key]}
                      onChange={(score) => handleCriteriaChange(criterion.key, score)}
                      size={18}
                      label={criterion.label}
                    />
                  </div>
                ))}
              </div>

              <div className="form-field">
                <label htmlFor="review-comment" className="form-label">
                  Your review <span className="form-required">*</span>
                </label>
                <textarea
                  id="review-comment"
                  className="form-textarea reviews-form__textarea"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your thoughts on taste, aroma, packaging, or freshness..."
                  required
                />
              </div>

              <div className="reviews-form__identity">
                <div className="form-field">
                  <label htmlFor="review-author" className="form-label">
                    Name <span className="form-required">*</span>
                  </label>
                  <input
                    id="review-author"
                    type="text"
                    className="form-input"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Your name"
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="review-email" className="form-label">
                    Email <span className="form-required">*</span>
                  </label>
                  <input
                    id="review-email"
                    type="email"
                    className="form-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}

              {submittedMessage && (
                <p className="form-notice" role="status">
                  {submittedMessage}
                </p>
              )}

              <div>
                <button type="submit" className="btn btn-primary">
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Published Individual Customer Reviews */}
        <div className="reviews-list-wrap">
          <div className="reviews-list__head">
            <h3 className="reviews-list__title">
              {stats.count > 0
                ? `Showing ${stats.count} ${stats.count === 1 ? 'Review' : 'Reviews'}`
                : 'Customer Feedback'}
            </h3>
          </div>

          {reviews.length === 0 ? (
            <p className="reviews-list__empty">
              There are no reviews for this product yet. Share your experience above.
            </p>
          ) : (
            <ul className="reviews-list">
              {reviews.map((review) => {
                const ratedCriteria = siteConfig.reviewCriteria.filter(
                  (c) => review.criteria && review.criteria[c.key] > 0
                );

                return (
                  <li key={review.id} className="review-item">
                    <div className="review-item__top">
                      <div>
                        <p className="review-item__author">{review.author}</p>
                        <time className="review-item__date" dateTime={review.date}>
                          {formatReviewDate(review.date)}
                        </time>
                      </div>
                      <StarRating value={review.rating} size={15} />
                    </div>

                    <p className="review-item__body">{review.comment}</p>

                    {ratedCriteria.length > 0 && (
                      <div className="review-item__criteria">
                        {ratedCriteria.map((c) => (
                          <span key={c.key} className="review-item__criterion-pill tabular-nums">
                            {c.label}: {review.criteria[c.key]}/5
                          </span>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
