const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const validationHandler = require('../middleware/validationHandler');
const validationSchemas = require('../middleware/validationSchemas');
const reviewSchemas = require('../middleware/reviewSchemas');
const { reviewLimiter } = require('../middleware/rateLimiter');
const { reviewUpload } = require('../middleware/uploadMiddleware');
const reviewController = require('../controllers/reviewController');

const router = express.Router();

router.get(
  '/me',
  authMiddleware.authenticate,
  validationHandler.validate(reviewSchemas.listMyReviewsQuery, 'query'),
  reviewController.listMyReviews,
);

router.get(
  '/:_id',
  validationHandler.validate(validationSchemas.idParamSchema, 'params'),
  reviewController.getReviewById,
);

router.patch(
  '/:_id',
  authMiddleware.authenticate,
  validationHandler.validate(validationSchemas.idParamSchema, 'params'),
  reviewController.requireReviewerRole,
  reviewLimiter,
  reviewUpload.array('images', 5),
  reviewController.sanitizeMultipartBody,
  (req, res, next) =>
    validationHandler.validate(
      req.files?.length ? reviewSchemas.updateReview.min(0) : reviewSchemas.updateReview,
    )(req, res, next),
  reviewController.updateReview,
);

router.delete(
  '/:_id',
  authMiddleware.authenticate,
  validationHandler.validate(validationSchemas.idParamSchema, 'params'),
  reviewController.requireReviewerRole,
  reviewLimiter,
  reviewController.deleteReview,
);

module.exports = router;
