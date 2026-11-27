const mongoose = require('mongoose');
const Rating = require('../models/Rating');
const Product = require('../models/Product');
const Order = require('../models/Order');
const SubscriptionFulfillment = require('../models/SubscriptionFulfillment');
const managerCatalog = require('./managerCatalogService');
const { withTransaction } = require('../utils/transaction');

const MAX_REVIEW_IMAGES = 5;

function fail(message, statusCode = 400) {
  throw Object.assign(new Error(message), { statusCode });
}

function normalizeBreakdown(breakdown) {
  return {
    1: Number(breakdown?.[1] || 0),
    2: Number(breakdown?.[2] || 0),
    3: Number(breakdown?.[3] || 0),
    4: Number(breakdown?.[4] || 0),
    5: Number(breakdown?.[5] || 0),
  };
}

function presentUser(user) {
  if (!user) return null;
  if (typeof user === 'string' || user instanceof mongoose.Types.ObjectId) {
    return { _id: String(user), name: null, avatar: null };
  }
  return {
    _id: String(user._id),
    name: user.name || null,
    avatar: user.avatar?.url ? { url: user.avatar.url } : null,
    ...(user.email ? { email: user.email } : {}),
  };
}

function presentProduct(product) {
  if (!product) return null;
  if (typeof product === 'string' || product instanceof mongoose.Types.ObjectId) {
    return String(product);
  }
  return {
    _id: String(product._id),
    name: product.name,
    slug: product.slug,
    images: product.images || [],
    ...(product.price !== undefined ? { price: product.price } : {}),
    ...(product.rate !== undefined ? { rate: product.rate } : {}),
    ...(product.reviewCount !== undefined ? { reviewCount: product.reviewCount } : {}),
    ...(product.archivedAt !== undefined ? { archivedAt: product.archivedAt } : {}),
  };
}

function presentReview(doc, { scope = 'public' } = {}) {
  const row = doc.toObject ? doc.toObject() : doc;
  const result = {
    _id: String(row._id),
    productId: presentProduct(row.productId),
    userId: presentUser(row.userId),
    rating: row.rating,
    comment: row.comment || '',
    imgs: (row.imgs || []).map((img) => ({
      ...(img._id ? { _id: String(img._id) } : {}),
      url: img.url,
      ...(img.public_id ? { public_id: img.public_id } : {}),
    })),
    verifiedPurchase: Boolean(row.verifiedPurchase),
    merchantReply: row.merchantReply
      ? {
          content: row.merchantReply.content,
          repliedBy: row.merchantReply.repliedBy ? String(row.merchantReply.repliedBy) : null,
          repliedAt: row.merchantReply.repliedAt,
          updatedAt: row.merchantReply.updatedAt,
        }
      : null,
    editedAt: row.editedAt || null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };

  if (scope === 'owner' || scope === 'admin') {
    result.status = row.status;
    if (row.moderationReason) result.moderationReason = row.moderationReason;
  }
  if (scope === 'admin') {
    result.moderatedBy = row.moderatedBy ? String(row.moderatedBy) : null;
    result.moderatedAt = row.moderatedAt || null;
    result.orderId = row.orderId ? String(row.orderId) : null;
    result.fulfillmentId = row.fulfillmentId ? String(row.fulfillmentId) : null;
  }
  return result;
}

async function assertProductActive(productId, session = null) {
  const product = await Product.findOne({ _id: productId, archivedAt: null })
    .select('_id rate reviewCount ratingBreakdown ownerId brand')
    .session(session)
    .lean();
  if (!product) fail('Sản phẩm không tồn tại', 404);
  return product;
}

async function findVerifiedPurchase(userId, productId, session = null) {
  const order = await Order.findOne({
    userId,
    status: 'delivered',
    'products.productId': productId,
    $or: [{ paymentMethod: { $ne: 'online' } }, { paymentStatus: 'paid' }],
  })
    .sort({ deliveredAt: -1, _id: -1 })
    .select('_id')
    .session(session)
    .lean();

  if (order) return { orderId: order._id, fulfillmentId: null };

  const fulfillment = await SubscriptionFulfillment.findOne({
    userId,
    state: 'delivered',
    'products.productId': productId,
  })
    .sort({ deliveredAt: -1, _id: -1 })
    .select('_id')
    .session(session)
    .lean();

  if (fulfillment) return { orderId: null, fulfillmentId: fulfillment._id };

  return null;
}

async function recalculateProductRating(productId, session) {
  const pid = new mongoose.Types.ObjectId(String(productId));
  const rows = await Rating.aggregate([
    { $match: { productId: pid, status: 'visible' } },
    { $group: { _id: '$rating', count: { $sum: 1 } } },
  ]).session(session);

  const ratingBreakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let reviewCount = 0;
  let totalScore = 0;
  for (const row of rows) {
    const star = Number(row._id);
    if (star >= 1 && star <= 5) {
      ratingBreakdown[star] = row.count;
      reviewCount += row.count;
      totalScore += star * row.count;
    }
  }
  const rate = reviewCount > 0 ? Math.round((totalScore / reviewCount) * 10) / 10 : 0;

  // Incrementing __v ensures MongoDB takes a document write lock on concurrent reviews for the same product.
  await Product.updateOne(
    { _id: pid },
    { $set: { rate, reviewCount, ratingBreakdown }, $inc: { __v: 1 } },
    { session },
  );

  return { rate, reviewCount, ratingBreakdown };
}

function resolveRetainedImages(originalImgs, submittedExistingImages) {
  const original = (originalImgs || []).map((img) => ({
    url: img.url,
    public_id: img.public_id || null,
  }));

  if (submittedExistingImages === undefined) {
    return {
      retained: original,
      removed: [],
    };
  }

  const matches = (img, key) => img.url === key || (img.public_id && img.public_id === key);
  if (submittedExistingImages.some((key) => !original.some((img) => matches(img, key)))) {
    fail('Danh sách ảnh không thuộc đánh giá', 400);
  }

  const retained = original.filter((img) =>
    submittedExistingImages.some((key) => matches(img, key)),
  );
  const removed = original.filter(
    (img) => !submittedExistingImages.some((key) => matches(img, key)),
  );

  return { retained, removed };
}

async function checkEligibility(userId, role, productId) {
  await assertProductActive(productId);
  if (role === 'merchant') {
    return { eligible: false, reason: 'MERCHANT_NOT_ALLOWED', existingReview: null };
  }

  const existing = await Rating.findOne({ userId, productId })
    .populate('userId', 'name avatar.url')
    .lean();
  if (existing) {
    return {
      eligible: false,
      reason: 'ALREADY_REVIEWED',
      existingReview: presentReview(existing, { scope: 'owner' }),
    };
  }

  const purchase = await findVerifiedPurchase(userId, productId);
  if (!purchase) {
    return { eligible: false, reason: 'PURCHASE_REQUIRED', existingReview: null };
  }

  return { eligible: true, reason: null, existingReview: null };
}

async function assertCanCreateReview(userId, productId) {
  await assertProductActive(productId);
  if (await Rating.exists({ userId, productId })) {
    fail('Bạn đã đánh giá sản phẩm này rồi', 409);
  }
  const purchase = await findVerifiedPurchase(userId, productId);
  if (!purchase) {
    fail(
      'Bạn chỉ có thể đánh giá sản phẩm sau khi đơn hàng chứa sản phẩm này đã được giao thành công',
      403,
    );
  }
  return purchase;
}

async function createReview(userId, productId, input, uploadedImages = []) {
  if (uploadedImages.length > MAX_REVIEW_IMAGES) {
    fail(`Tối đa ${MAX_REVIEW_IMAGES} ảnh cho mỗi đánh giá`, 400);
  }

  let createdId;
  let summary;
  try {
    await withTransaction(async (session) => {
      await assertProductActive(productId, session);
      if (await Rating.exists({ userId, productId }).session(session)) {
        fail('Bạn đã đánh giá sản phẩm này rồi', 409);
      }
      const purchase = await findVerifiedPurchase(userId, productId, session);
      if (!purchase) {
        fail(
          'Bạn chỉ có thể đánh giá sản phẩm sau khi đơn hàng chứa sản phẩm này đã được giao thành công',
          403,
        );
      }

      const [created] = await Rating.create(
        [
          {
            userId,
            productId,
            orderId: purchase.orderId,
            fulfillmentId: purchase.fulfillmentId,
            rating: input.rating,
            comment: input.comment ?? '',
            imgs: uploadedImages,
            verifiedPurchase: true,
            status: 'visible',
          },
        ],
        { session },
      );
      createdId = created._id;
      summary = await recalculateProductRating(productId, session);
    });
  } catch (error) {
    if (error?.code === 11000) fail('Bạn đã đánh giá sản phẩm này rồi', 409);
    throw error;
  }

  const populated = await Rating.findById(createdId)
    .populate('userId', 'name avatar.url')
    .populate('productId', 'name slug images rate reviewCount')
    .lean();

  return {
    review: presentReview(populated, { scope: 'owner' }),
    summary,
  };
}

async function assertCanUpdateReview(userId, reviewId, input, newFileCount = 0) {
  const review = await Rating.findById(reviewId).lean();
  if (!review) fail('Đánh giá không tồn tại', 404);
  if (String(review.userId) !== String(userId)) {
    fail('Bạn không có quyền chỉnh sửa đánh giá này', 403);
  }
  if (review.status === 'hidden') {
    fail('Đánh giá đang bị ẩn bởi quản trị viên, không thể chỉnh sửa', 409);
  }
  const { retained } = resolveRetainedImages(review.imgs, input.existingImages);
  if (retained.length + newFileCount > MAX_REVIEW_IMAGES) {
    fail(`Tối đa ${MAX_REVIEW_IMAGES} ảnh cho mỗi đánh giá`, 400);
  }
  return review;
}

async function updateReview(userId, reviewId, input, uploadedImages = []) {
  let summary;
  let removedImages = [];

  await withTransaction(async (session) => {
    const review = await Rating.findById(reviewId).session(session);
    if (!review) fail('Đánh giá không tồn tại', 404);
    if (String(review.userId) !== String(userId)) {
      fail('Bạn không có quyền chỉnh sửa đánh giá này', 403);
    }
    if (review.status === 'hidden') {
      fail('Đánh giá đang bị ẩn bởi quản trị viên, không thể chỉnh sửa', 409);
    }

    const { retained, removed } = resolveRetainedImages(review.imgs, input.existingImages);
    if (retained.length + uploadedImages.length > MAX_REVIEW_IMAGES) {
      fail(`Tối đa ${MAX_REVIEW_IMAGES} ảnh cho mỗi đánh giá`, 400);
    }

    if (input.rating !== undefined) review.rating = input.rating;
    if (input.comment !== undefined) review.comment = input.comment;
    if (input.existingImages !== undefined || uploadedImages.length > 0) {
      review.imgs = [...retained, ...uploadedImages];
    }
    review.editedAt = new Date();

    await review.save({ session });
    summary = await recalculateProductRating(review.productId, session);
    removedImages = removed;
  });

  const populated = await Rating.findById(reviewId)
    .populate('userId', 'name avatar.url')
    .populate('productId', 'name slug images rate reviewCount')
    .lean();

  return {
    review: presentReview(populated, { scope: 'owner' }),
    summary,
    removedImages,
  };
}

async function deleteReview(actorId, reviewId, { asAdmin = false } = {}) {
  let removedImages = [];
  let summary;

  await withTransaction(async (session) => {
    const review = await Rating.findById(reviewId).session(session);
    if (!review) fail('Đánh giá không tồn tại', 404);
    if (!asAdmin && String(review.userId) !== String(actorId)) {
      fail('Bạn không có quyền xóa đánh giá này', 403);
    }
    removedImages = (review.imgs || []).map((img) => ({
      url: img.url,
      public_id: img.public_id || null,
    }));
    const productId = review.productId;
    await Rating.deleteOne({ _id: review._id }).session(session);
    summary = await recalculateProductRating(productId, session);
  });

  return { summary, removedImages };
}

async function listProductReviews(productId, query) {
  const product = await assertProductActive(productId);
  const filter = { productId, status: 'visible' };
  if (query.rating !== undefined) filter.rating = query.rating;
  if (query.hasImages === true) filter['imgs.0'] = { $exists: true };
  if (query.hasImages === false) filter['imgs.0'] = { $exists: false };

  const sortMap = {
    newest: { createdAt: -1, _id: -1 },
    oldest: { createdAt: 1, _id: 1 },
    highest: { rating: -1, createdAt: -1, _id: -1 },
    lowest: { rating: 1, createdAt: -1, _id: -1 },
  };
  const sort = sortMap[query.sort] || sortMap.newest;
  const page = query.page || 1;
  const limit = query.limit || 10;

  const [rows, total] = await Promise.all([
    Rating.find(filter)
      .populate('userId', 'name avatar.url')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Rating.countDocuments(filter),
  ]);

  return {
    data: rows.map((row) => presentReview(row, { scope: 'public' })),
    summary: {
      rate: product.rate || 0,
      reviewCount: product.reviewCount || 0,
      ratingBreakdown: normalizeBreakdown(product.ratingBreakdown),
    },
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function getPublicReviewById(reviewId) {
  const review = await Rating.findOne({ _id: reviewId, status: 'visible' })
    .populate('userId', 'name avatar.url')
    .populate('productId', 'name slug images rate reviewCount archivedAt')
    .lean();
  if (!review || !review.productId || review.productId.archivedAt) {
    fail('Đánh giá không tồn tại', 404);
  }
  return presentReview(review, { scope: 'public' });
}

async function listMyReviews(userId, query) {
  const page = query.page || 1;
  const limit = query.limit || 10;
  const filter = { userId };

  const [rows, total] = await Promise.all([
    Rating.find(filter)
      .populate('userId', 'name avatar.url')
      .populate('productId', 'name slug images price rate reviewCount archivedAt')
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Rating.countDocuments(filter),
  ]);

  return {
    data: rows.map((row) => presentReview(row, { scope: 'owner' })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function listMerchantReviews(merchantId, query) {
  const scope = await managerCatalog.productScope(merchantId);
  const ownedProducts = await Product.find(scope).select('_id').lean();
  const ownedIds = ownedProducts.map((p) => p._id);

  if (query.productId && !ownedIds.some((id) => String(id) === String(query.productId))) {
    fail('Sản phẩm không tồn tại trong cửa hàng', 404);
  }

  const filter = {
    productId: query.productId ? query.productId : { $in: ownedIds },
    status: 'visible',
  };
  if (query.rating !== undefined) filter.rating = query.rating;
  if (query.replied === true) filter.merchantReply = { $ne: null };
  if (query.replied === false) filter.merchantReply = null;

  const page = query.page || 1;
  const limit = query.limit || 20;

  const [rows, total] = await Promise.all([
    Rating.find(filter)
      .populate('userId', 'name avatar.url')
      .populate('productId', 'name slug images rate reviewCount')
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Rating.countDocuments(filter),
  ]);

  return {
    data: rows.map((row) => presentReview(row, { scope: 'merchant' })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function requireMerchantReview(merchantId, reviewId, session = null) {
  const review = await Rating.findById(reviewId).session(session);
  if (!review) fail('Đánh giá không tồn tại trong cửa hàng', 404);
  const scope = await managerCatalog.productScope(merchantId, session);
  const ownsProduct = await Product.exists({ ...scope, _id: review.productId }).session(session);
  if (!ownsProduct) fail('Đánh giá không tồn tại trong cửa hàng', 404);
  return review;
}

async function replyAsMerchant(merchantId, reviewId, content) {
  await withTransaction(async (session) => {
    const review = await requireMerchantReview(merchantId, reviewId, session);
    if (review.status === 'hidden') {
      fail('Không thể phản hồi đánh giá đang bị ẩn', 409);
    }
    const now = new Date();
    review.merchantReply = {
      content,
      repliedBy: merchantId,
      repliedAt: review.merchantReply?.repliedAt || now,
      updatedAt: now,
    };
    await review.save({ session });
  });

  const populated = await Rating.findById(reviewId)
    .populate('userId', 'name avatar.url')
    .populate('productId', 'name slug images rate reviewCount')
    .lean();

  return presentReview(populated, { scope: 'merchant' });
}

async function deleteMerchantReply(merchantId, reviewId) {
  await withTransaction(async (session) => {
    const review = await requireMerchantReview(merchantId, reviewId, session);
    if (!review.merchantReply) {
      fail('Đánh giá chưa có phản hồi của cửa hàng', 404);
    }
    review.merchantReply = null;
    await review.save({ session });
  });

  const populated = await Rating.findById(reviewId)
    .populate('userId', 'name avatar.url')
    .populate('productId', 'name slug images rate reviewCount')
    .lean();

  return presentReview(populated, { scope: 'merchant' });
}

async function listAdminReviews(query) {
  const filter = {};
  if (query.productId) filter.productId = query.productId;
  if (query.userId) filter.userId = query.userId;
  if (query.status) filter.status = query.status;
  if (query.rating !== undefined) filter.rating = query.rating;

  const page = query.page || 1;
  const limit = query.limit || 20;

  const [rows, total] = await Promise.all([
    Rating.find(filter)
      .populate('userId', 'name email avatar.url')
      .populate('productId', 'name slug images rate reviewCount archivedAt')
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Rating.countDocuments(filter),
  ]);

  return {
    data: rows.map((row) => presentReview(row, { scope: 'admin' })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

async function moderateReview(adminId, reviewId, { status, moderationReason }) {
  let summary;
  await withTransaction(async (session) => {
    const review = await Rating.findById(reviewId).session(session);
    if (!review) fail('Đánh giá không tồn tại', 404);

    review.status = status;
    review.moderatedBy = adminId;
    review.moderatedAt = new Date();
    review.moderationReason =
      status === 'hidden' ? moderationReason || 'Vi phạm quy định đánh giá' : null;
    await review.save({ session });
    summary = await recalculateProductRating(review.productId, session);
  });

  const populated = await Rating.findById(reviewId)
    .populate('userId', 'name email avatar.url')
    .populate('productId', 'name slug images rate reviewCount archivedAt')
    .lean();

  return {
    review: presentReview(populated, { scope: 'admin' }),
    summary,
  };
}

module.exports = {
  MAX_REVIEW_IMAGES,
  normalizeBreakdown,
  recalculateProductRating,
  checkEligibility,
  assertCanCreateReview,
  createReview,
  assertCanUpdateReview,
  updateReview,
  deleteReview,
  listProductReviews,
  getPublicReviewById,
  listMyReviews,
  listMerchantReviews,
  replyAsMerchant,
  deleteMerchantReply,
  listAdminReviews,
  moderateReview,
};
