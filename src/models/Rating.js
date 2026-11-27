const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      immutable: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      immutable: true,
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      default: null,
      immutable: true,
    },
    fulfillmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SubscriptionFulfillment',
      default: null,
      immutable: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: 'Đánh giá sao phải là số nguyên từ 1 đến 5',
      },
    },
    comment: { type: String, trim: true, maxlength: 2000, default: '' },
    imgs: [
      {
        url: { type: String, required: true },
        public_id: { type: String, default: null },
      },
    ],
    verifiedPurchase: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['visible', 'hidden'],
      default: 'visible',
    },
    moderationReason: { type: String, trim: true, maxlength: 500, default: null },
    moderatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    moderatedAt: { type: Date, default: null },
    merchantReply: {
      type: new mongoose.Schema(
        {
          content: { type: String, trim: true, required: true, maxlength: 1000 },
          repliedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
          },
          repliedAt: { type: Date, required: true },
          updatedAt: { type: Date, required: true },
        },
        { _id: false },
      ),
      default: null,
    },
    editedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  },
);

ratingSchema.index({ userId: 1, productId: 1 }, { unique: true });
ratingSchema.index({ productId: 1, status: 1, createdAt: -1, _id: -1 });
ratingSchema.index({ productId: 1, status: 1, rating: 1, createdAt: -1, _id: -1 });
ratingSchema.index({ userId: 1, createdAt: -1, _id: -1 });
ratingSchema.index({ status: 1, createdAt: -1, _id: -1 });

module.exports = mongoose.model('Rating', ratingSchema);
