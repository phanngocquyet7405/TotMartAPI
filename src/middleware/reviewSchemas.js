const Joi = require('joi');

const id = Joi.string().hex().length(24);
const ratingField = Joi.number().integer().min(1).max(5);
const commentField = Joi.string().trim().max(2000).allow('');
const existingImageItem = Joi.string().trim().min(1).max(500);
const existingImagesArray = Joi.array().items(existingImageItem).max(5).unique();

const existingImagesField = Joi.alternatives().try(
  existingImagesArray,
  Joi.string().custom((value, helpers) => {
    try {
      const parsed = JSON.parse(value);
      const { error, value: valid } = existingImagesArray.validate(parsed);
      if (error) return helpers.error('any.invalid');
      return valid;
    } catch {
      return helpers.error('any.invalid');
    }
  }),
);

const createReview = Joi.object({
  rating: ratingField.required(),
  comment: commentField.default(''),
});

const updateReview = Joi.object({
  rating: ratingField.optional(),
  comment: commentField.optional(),
  existingImages: existingImagesField.optional(),
}).min(1);

const replySchema = Joi.object({
  content: Joi.string().trim().min(1).max(1000).required(),
});

const moderateReviewSchema = Joi.object({
  status: Joi.string().valid('visible', 'hidden').required(),
  moderationReason: Joi.string().trim().max(500).allow('', null).optional(),
});

const listProductReviewsQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
  rating: ratingField.optional(),
  hasImages: Joi.boolean().optional(),
  sort: Joi.string().valid('newest', 'oldest', 'highest', 'lowest').default('newest'),
});

const listMyReviewsQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
});

const listManagerReviewsQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(20),
  productId: id.optional(),
  rating: ratingField.optional(),
  replied: Joi.boolean().optional(),
});

const listAdminReviewsQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(20),
  productId: id.optional(),
  userId: id.optional(),
  status: Joi.string().valid('visible', 'hidden').optional(),
  rating: ratingField.optional(),
});

module.exports = {
  createReview,
  updateReview,
  replySchema,
  moderateReviewSchema,
  listProductReviewsQuery,
  listMyReviewsQuery,
  listManagerReviewsQuery,
  listAdminReviewsQuery,
};
