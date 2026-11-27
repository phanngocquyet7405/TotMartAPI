const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const validationHandler = require('../middleware/validationHandler');
const validationSchemas = require('../middleware/validationSchemas');
const reviewSchemas = require('../middleware/reviewSchemas');
const reviewController = require('../controllers/reviewController');

const router = express.Router();

router.use(authMiddleware.authenticate);

router.get(
  '/',
  authMiddleware.requireAdmin,
  validationHandler.validate(reviewSchemas.listAdminReviewsQuery, 'query'),
  reviewController.listForAdmin,
);

router.patch(
  '/:_id/status',
  validationHandler.validate(validationSchemas.idParamSchema, 'params'),
  authMiddleware.requireAdmin,
  validationHandler.validate(reviewSchemas.moderateReviewSchema),
  reviewController.moderateReview,
);

router.delete(
  '/:_id',
  validationHandler.validate(validationSchemas.idParamSchema, 'params'),
  authMiddleware.requireAdmin,
  reviewController.adminDeleteReview,
);

module.exports = router;
