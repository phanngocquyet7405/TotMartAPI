const mongoSanitize = require('express-mongo-sanitize');
const ratingService = require('../services/ratingService');
const { uploadReviewImages, cleanupReviewImages } = require('../utils/reviewImageStorage');

class ReviewController {
  requireReviewerRole(req, res, next) {
    if (req.user?.role === 'merchant') {
      return res.status(403).json({
        success: false,
        message: 'Tài khoản merchant chỉ vận hành cửa hàng; không thể gửi đánh giá sản phẩm',
      });
    }
    next();
  }

  sanitizeMultipartBody(req, res, next) {
    if (req.body && typeof req.body === 'object') {
      mongoSanitize.sanitize(req.body);
    }
    next();
  }

  async listByProduct(req, res, next) {
    try {
      const result = await ratingService.listProductReviews(req.params._id, req.queryValidated);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async checkEligibility(req, res, next) {
    try {
      const data = await ratingService.checkEligibility(req.userId, req.user?.role, req.params._id);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async createReview(req, res, next) {
    let uploaded = [];
    let saved = false;
    try {
      await ratingService.assertCanCreateReview(req.userId, req.params._id);
      uploaded = await uploadReviewImages(req.files);
      const { review, summary } = await ratingService.createReview(
        req.userId,
        req.params._id,
        req.validatedBody,
        uploaded,
      );
      saved = true;
      res.status(201).json({
        success: true,
        message: 'Đánh giá sản phẩm thành công',
        data: review,
        summary,
      });
    } catch (error) {
      if (!saved) await cleanupReviewImages(uploaded);
      next(error);
    }
  }

  async listMyReviews(req, res, next) {
    try {
      const result = await ratingService.listMyReviews(req.userId, req.queryValidated);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async getReviewById(req, res, next) {
    try {
      const data = await ratingService.getPublicReviewById(req.params._id);
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }

  async updateReview(req, res, next) {
    let uploaded = [];
    let saved = false;
    try {
      const input = req.validatedBody || {};
      await ratingService.assertCanUpdateReview(
        req.userId,
        req.params._id,
        input,
        req.files?.length || 0,
      );
      uploaded = await uploadReviewImages(req.files);
      const { review, summary, removedImages } = await ratingService.updateReview(
        req.userId,
        req.params._id,
        input,
        uploaded,
      );
      saved = true;
      await cleanupReviewImages(removedImages);
      res.json({
        success: true,
        message: 'Cập nhật đánh giá thành công',
        data: review,
        summary,
      });
    } catch (error) {
      if (!saved) await cleanupReviewImages(uploaded);
      next(error);
    }
  }

  async deleteReview(req, res, next) {
    try {
      const { summary, removedImages } = await ratingService.deleteReview(
        req.userId,
        req.params._id,
      );
      await cleanupReviewImages(removedImages);
      res.json({
        success: true,
        message: 'Đã xóa đánh giá',
        summary,
      });
    } catch (error) {
      next(error);
    }
  }

  async listForMerchant(req, res, next) {
    try {
      const result = await ratingService.listMerchantReviews(req.userId, req.queryValidated);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async replyAsMerchant(req, res, next) {
    try {
      const data = await ratingService.replyAsMerchant(
        req.userId,
        req.params.id,
        req.validatedBody.content,
      );
      res.json({
        success: true,
        message: 'Phản hồi đánh giá thành công',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteMerchantReply(req, res, next) {
    try {
      const data = await ratingService.deleteMerchantReply(req.userId, req.params.id);
      res.json({
        success: true,
        message: 'Đã xóa phản hồi của cửa hàng',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async listForAdmin(req, res, next) {
    try {
      const result = await ratingService.listAdminReviews(req.queryValidated);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async moderateReview(req, res, next) {
    try {
      const { review, summary } = await ratingService.moderateReview(
        req.userId,
        req.params._id,
        req.validatedBody,
      );
      res.json({
        success: true,
        message: 'Cập nhật trạng thái đánh giá thành công',
        data: review,
        summary,
      });
    } catch (error) {
      next(error);
    }
  }

  async adminDeleteReview(req, res, next) {
    try {
      const { summary, removedImages } = await ratingService.deleteReview(
        req.userId,
        req.params._id,
        { asAdmin: true },
      );
      await cleanupReviewImages(removedImages);
      res.json({
        success: true,
        message: 'Đã xóa đánh giá',
        summary,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ReviewController();
