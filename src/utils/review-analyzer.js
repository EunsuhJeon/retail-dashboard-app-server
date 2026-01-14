// Review analysis using regular expressions

const POSITIVE_KEYWORDS = [
  /\b(great|excellent|amazing|wonderful|fantastic|awesome|perfect|love|best|good|nice|satisfied|pleased|happy|recommend|outstanding|superb|brilliant)\b/gi,
];

const NEGATIVE_KEYWORDS = [
  /\b(bad|terrible|awful|horrible|disappoint|broken|defective|poor|worst|hate|useless|waste|regret|problem|issue|faulty|damaged)\b/gi,
];

/**
 * Analyze review comments for positive and negative keywords
 * @param {string} comment - Review comment text
 * @returns {Object} - { positive: number, negative: number }
 */
export function analyzeReviewSentiment(comment) {
  let positiveCount = 0;
  let negativeCount = 0;

  // Check for positive keywords
  POSITIVE_KEYWORDS.forEach((pattern) => {
    const matches = comment.match(pattern);
    if (matches) {
      positiveCount += matches.length;
    }
  });

  // Check for negative keywords
  NEGATIVE_KEYWORDS.forEach((pattern) => {
    const matches = comment.match(pattern);
    if (matches) {
      negativeCount += matches.length;
    }
  });

  return {
    positive: positiveCount,
    negative: negativeCount,
  };
}

/**
 * Analyze all reviews and return aggregated sentiment data
 * @param {Array} products - Array of products with reviews
 * @returns {Object} - { positive: number, negative: number }
 */
export function analyzeAllReviews(products) {
  let totalPositive = 0;
  let totalNegative = 0;

  products.forEach((product) => {
    if (product.reviews && Array.isArray(product.reviews)) {
      product.reviews.forEach((review) => {
        const sentiment = analyzeReviewSentiment(review.comment);
        totalPositive += sentiment.positive;
        totalNegative += sentiment.negative;
      });
    }
  });

  return {
    positive: totalPositive,
    negative: totalNegative,
  };
}
