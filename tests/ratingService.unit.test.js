const reviewSchemas = require('../src/middleware/reviewSchemas');
const { normalizeBreakdown } = require('../src/services/ratingService');

describe('Review Joi schemas and breakdown normalization', () => {
  test('validates createReview rating integer bounds and comment trimming', () => {
    const valid = reviewSchemas.createReview.validate({ rating: '5', comment: '  Tốt  ' });
    expect(valid.error).toBeUndefined();
    expect(valid.value).toEqual({ rating: 5, comment: 'Tốt' });

    for (const bad of [
      {},
      { rating: 0 },
      { rating: 6 },
      { rating: 4.5 },
      { rating: 5, comment: 'x'.repeat(2001) },
    ]) {
      expect(reviewSchemas.createReview.validate(bad).error).toBeDefined();
    }
  });

  test('validates updateReview existingImages in both array and multipart JSON string forms', () => {
    const asArray = reviewSchemas.updateReview.validate({
      existingImages: ['reviews/img-1', 'reviews/img-2'],
    });
    expect(asArray.error).toBeUndefined();
    expect(asArray.value.existingImages).toEqual(['reviews/img-1', 'reviews/img-2']);

    const asJsonString = reviewSchemas.updateReview.validate({
      existingImages: JSON.stringify(['https://cdn.invalid/a.webp']),
    });
    expect(asJsonString.error).toBeUndefined();
    expect(asJsonString.value.existingImages).toEqual(['https://cdn.invalid/a.webp']);

    expect(
      reviewSchemas.updateReview.validate({ existingImages: JSON.stringify(['dup', 'dup']) }).error,
    ).toBeDefined();
    expect(reviewSchemas.updateReview.validate({ existingImages: 'not-json' }).error).toBeDefined();
    expect(reviewSchemas.updateReview.validate({}).error).toBeDefined();
  });

  test('normalizeBreakdown fills missing rating buckets with 0', () => {
    expect(normalizeBreakdown(undefined)).toEqual({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });
    expect(normalizeBreakdown({ 5: 3, 2: 1 })).toEqual({ 1: 0, 2: 1, 3: 0, 4: 0, 5: 3 });
  });
});
