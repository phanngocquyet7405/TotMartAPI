const { PassThrough } = require('node:stream');
const crypto = require('node:crypto');

let uploadSeq = 0;
const mockDestroy = jest.fn().mockResolvedValue({ result: 'ok' });
const mockUploadStream = jest.fn((options, callback) => {
  const stream = new PassThrough();
  const chunks = [];
  stream.on('data', (chunk) => chunks.push(chunk));
  stream.on('finish', () => {
    uploadSeq += 1;
    const publicId = `reviews/img-${uploadSeq}`;
    callback(null, {
      secure_url: `https://res.cloudinary.com/demo/image/upload/${publicId}.webp`,
      public_id: publicId,
    });
  });
  return stream;
});

jest.mock('cloudinary', () => ({
  v2: {
    config: jest.fn(),
    uploader: {
      upload_stream: (...args) => mockUploadStream(...args),
      destroy: (...args) => mockDestroy(...args),
    },
  },
}));

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const Product = require('../src/models/Product');
const Order = require('../src/models/Order');
const Rating = require('../src/models/Rating');
const SubscriptionTemplate = require('../src/models/SubscriptionTemplate');
const UserSubscription = require('../src/models/UserSubscription');
const SubscriptionFulfillment = require('../src/models/SubscriptionFulfillment');
const Box = require('../src/models/Box');
const { connect, closeDatabase, clearDatabase } = require('./helpers/db');
const { createUser, signToken, createBrand, createProduct } = require('./helpers/factories');

const pngBytes = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=',
  'base64',
);

beforeAll(connect);
afterEach(async () => {
  await clearDatabase();
  jest.clearAllMocks();
  uploadSeq = 0;
  mockDestroy.mockResolvedValue({ result: 'ok' });
});
afterAll(closeDatabase);

async function createDeliveredOrder({
  user,
  merchant,
  product,
  status = 'delivered',
  paymentMethod = 'online',
  paymentStatus = 'paid',
  deliveredAt = new Date(),
}) {
  return Order.create({
    userId: user._id,
    merchantId: merchant._id,
    orderId: 'ORD-' + crypto.randomBytes(6).toString('hex').toUpperCase(),
    paymentCode: 'TMART' + crypto.randomBytes(6).toString('hex').toUpperCase(),
    products: [
      {
        productId: product._id,
        name: product.name,
        unitPrice: product.price,
        quantity: 1,
        brand: product.brand,
        totalPrice: product.price,
      },
    ],
    totalAmount: product.price,
    status,
    paymentMethod,
    paymentStatus,
    stockDeducted: true,
    deliveredAt: status === 'delivered' ? deliveredAt : null,
  });
}

async function createDeliveredFulfillment({ user, merchant, product, state = 'delivered' }) {
  const box = await Box.create({
    ownerId: merchant._id,
    name: 'Sub Box',
    descriptions: 'Subscription box',
    stock: 10,
    validFrom: new Date(Date.now() - 10000),
    validTo: new Date(Date.now() + 86400000),
    value: product.price,
    products: [{ productId: product._id, quantity: 1, price: product.price, name: product.name }],
    internalSubscription: true,
    subscriptionOnly: true,
  });
  const template = await SubscriptionTemplate.create({
    ownerId: merchant._id,
    sourceType: 'retail',
    name: 'Plan 1M',
    boxId: box._id,
    planType: '1_month',
    basePrice: product.price,
    discountPrice: product.price,
  });
  const now = new Date();
  const sub = await UserSubscription.create({
    userId: user._id,
    templateId: template._id,
    boxId: box._id,
    boxVersionId: new mongoose.Types.ObjectId(),
    planType: '1_month',
    currentPeriodStart: now,
    currentPeriodEnd: new Date(now.getTime() + 30 * 86400000),
    nextDeliveries: new Date(now.getTime() + 30 * 86400000),
    totalDeliveries: 1,
    remainDeliveries: 0,
    completeDeliveries: 1,
    price: product.price,
    oldPrice: product.price,
    discount: 0,
    discountPercent: 0,
    status: 'active',
    paymentStatus: 'paid',
    shippingAddress: {
      address: '123 Test',
      district: 'Q1',
      city: 'HCM',
      country: 'VN',
      phone: '0900000000',
    },
  });
  return SubscriptionFulfillment.create({
    subscriptionId: sub._id,
    userId: user._id,
    sequence: 1,
    dueAt: new Date(),
    state,
    products: [{ productId: product._id, quantity: 1, name: product.name }],
    deliveredAt: state === 'delivered' ? new Date() : null,
  });
}

describe('Product Reviews & Ratings', () => {
  test('enforces authentication, verified purchase eligibility, and merchant isolation on creation', async () => {
    const { user: merchant } = await createUser({ role: 'merchant' });
    const { user: buyer } = await createUser();
    const { user: stranger } = await createUser();
    const brand = await createBrand({ ownerId: merchant._id });
    const product = await createProduct(brand, { ownerId: merchant._id });

    const reviewsUrl = `/api/products/${product._id}/reviews`;
    const eligibilityUrl = `/api/products/${product._id}/reviews/eligibility`;

    expect((await request(app).get(eligibilityUrl)).status).toBe(401);
    expect((await request(app).post(reviewsUrl).send({ rating: 5 })).status).toBe(401);

    const invalidAuth = await request(app)
      .post('/api/products/invalid-id/reviews')
      .set('Authorization', `Bearer ${signToken(buyer)}`)
      .send({ rating: 5 });
    expect(invalidAuth.status).toBe(400);

    const merchantRes = await request(app)
      .get(eligibilityUrl)
      .set('Authorization', `Bearer ${signToken(merchant)}`);
    expect(merchantRes.status).toBe(200);
    expect(merchantRes.body.data).toEqual({
      eligible: false,
      reason: 'MERCHANT_NOT_ALLOWED',
      existingReview: null,
    });

    const merchantCreate = await request(app)
      .post(reviewsUrl)
      .set('Authorization', `Bearer ${signToken(merchant)}`)
      .send({ rating: 5, comment: 'Self review' });
    expect(merchantCreate.status).toBe(403);

    const strangerEligibility = await request(app)
      .get(eligibilityUrl)
      .set('Authorization', `Bearer ${signToken(stranger)}`);
    expect(strangerEligibility.status).toBe(200);
    expect(strangerEligibility.body.data).toEqual({
      eligible: false,
      reason: 'PURCHASE_REQUIRED',
      existingReview: null,
    });

    // Non-delivered or unpaid online orders do not unlock review permission.
    await createDeliveredOrder({
      user: stranger,
      merchant,
      product,
      status: 'shipped',
      paymentMethod: 'online',
      paymentStatus: 'paid',
    });
    await createDeliveredOrder({
      user: stranger,
      merchant,
      product,
      status: 'delivered',
      paymentMethod: 'online',
      paymentStatus: 'pending',
    });
    await createDeliveredOrder({
      user: stranger,
      merchant,
      product,
      status: 'returned',
      paymentMethod: 'cod',
      paymentStatus: 'paid',
    });
    expect(
      (
        await request(app)
          .post(reviewsUrl)
          .set('Authorization', `Bearer ${signToken(stranger)}`)
          .send({ rating: 5, comment: 'Fake review' })
      ).status,
    ).toBe(403);

    // Unpaid COD delivered order (merchant marked delivered) IS eligible.
    await createDeliveredOrder({
      user: buyer,
      merchant,
      product,
      status: 'delivered',
      paymentMethod: 'cod',
      paymentStatus: 'pending',
    });
    const buyerEligibility = await request(app)
      .get(eligibilityUrl)
      .set('Authorization', `Bearer ${signToken(buyer)}`);
    expect(buyerEligibility.status).toBe(200);
    expect(buyerEligibility.body.data.eligible).toBe(true);

    const created = await request(app)
      .post(reviewsUrl)
      .set('Authorization', `Bearer ${signToken(buyer)}`)
      .field('rating', '5')
      .field('comment', '  Rau rất tươi ngon  ')
      .attach('images', pngBytes, { filename: 'fresh.png', contentType: 'image/png' });

    expect(created.status).toBe(201);
    expect(created.body.success).toBe(true);
    expect(created.body.data.rating).toBe(5);
    expect(created.body.data.comment).toBe('Rau rất tươi ngon');
    expect(created.body.data.verifiedPurchase).toBe(true);
    expect(created.body.data.imgs).toHaveLength(1);
    expect(created.body.summary).toEqual({
      rate: 5,
      reviewCount: 1,
      ratingBreakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1 },
    });

    const dupEligibility = await request(app)
      .get(eligibilityUrl)
      .set('Authorization', `Bearer ${signToken(buyer)}`);
    expect(dupEligibility.body.data.eligible).toBe(false);
    expect(dupEligibility.body.data.reason).toBe('ALREADY_REVIEWED');
    expect(dupEligibility.body.data.existingReview._id).toBe(created.body.data._id);
  });

  test('supports verified subscription fulfillment purchase and rejects archived/missing products', async () => {
    const { user: merchant } = await createUser({ role: 'merchant' });
    const { user: subscriber } = await createUser();
    const { user: pendingSubscriber } = await createUser();
    const brand = await createBrand({ ownerId: merchant._id });
    const product = await createProduct(brand, { ownerId: merchant._id });
    const archived = await createProduct(brand, { ownerId: merchant._id });
    await Product.updateOne({ _id: archived._id }, { $set: { archivedAt: new Date() } });

    await createDeliveredFulfillment({ user: subscriber, merchant, product, state: 'delivered' });
    await createDeliveredFulfillment({
      user: pendingSubscriber,
      merchant,
      product,
      state: 'dispatched',
    });

    expect(
      (
        await request(app)
          .post(`/api/products/${product._id}/reviews`)
          .set('Authorization', `Bearer ${signToken(pendingSubscriber)}`)
          .send({ rating: 5 })
      ).status,
    ).toBe(403);

    const res = await request(app)
      .post(`/api/products/${product._id}/reviews`)
      .set('Authorization', `Bearer ${signToken(subscriber)}`)
      .send({ rating: 4, comment: 'Giao định kỳ đúng hẹn' });

    expect(res.status).toBe(201);
    expect(res.body.data.verifiedPurchase).toBe(true);
    const stored = await Rating.findById(res.body.data._id);
    expect(stored.fulfillmentId).toBeTruthy();

    // Rejects invalid image file types and >5 files on creation.
    const badType = await request(app)
      .post(`/api/products/${product._id}/reviews`)
      .set('Authorization', `Bearer ${signToken(pendingSubscriber)}`)
      .field('rating', '5')
      .attach('images', Buffer.from('not-an-image'), {
        filename: 'evil.txt',
        contentType: 'text/plain',
      });
    expect(badType.status).toBe(400);

    let tooMany = request(app)
      .post(`/api/products/${product._id}/reviews`)
      .set('Authorization', `Bearer ${signToken(pendingSubscriber)}`)
      .field('rating', '5');
    for (let i = 0; i < 6; i += 1) {
      tooMany = tooMany.attach('images', pngBytes, {
        filename: `img-${i}.png`,
        contentType: 'image/png',
      });
    }
    expect((await tooMany).status).toBe(400);

    expect((await request(app).get(`/api/products/${archived._id}/reviews`)).status).toBe(404);
    expect(
      (
        await request(app)
          .post(`/api/products/${archived._id}/reviews`)
          .set('Authorization', `Bearer ${signToken(subscriber)}`)
          .send({ rating: 5 })
      ).status,
    ).toBe(404);
    expect((await request(app).get('/api/products/507f1f77bcf86cd799439011/reviews')).status).toBe(
      404,
    );

    // Archiving a reviewed product hides its reviews from public GET /api/reviews/:_id while preserving author history.
    await Product.updateOne({ _id: product._id }, { $set: { archivedAt: new Date() } });
    expect((await request(app).get(`/api/reviews/${res.body.data._id}`)).status).toBe(404);
    const myReviews = await request(app)
      .get('/api/reviews/me')
      .set('Authorization', `Bearer ${signToken(subscriber)}`);
    expect(myReviews.status).toBe(200);
    expect(myReviews.body.data).toHaveLength(1);
  });

  test('prevents duplicate reviews under race conditions and keeps product aggregates exact under concurrent buyers', async () => {
    const { user: merchant } = await createUser({ role: 'merchant' });
    const brand = await createBrand({ ownerId: merchant._id });
    const product = await createProduct(brand, { ownerId: merchant._id });
    const ratings = [5, 4, 4, 3, 5];
    const buyers = await Promise.all(ratings.map(() => createUser()));

    await Promise.all(buyers.map(({ user }) => createDeliveredOrder({ user, merchant, product })));

    // Concurrent duplicate attempts by the same buyer -> exactly one 201 and one 409.
    const dupResponses = await Promise.all([
      request(app)
        .post(`/api/products/${product._id}/reviews`)
        .set('Authorization', `Bearer ${signToken(buyers[0].user)}`)
        .send({ rating: ratings[0], comment: 'First try' }),
      request(app)
        .post(`/api/products/${product._id}/reviews`)
        .set('Authorization', `Bearer ${signToken(buyers[0].user)}`)
        .send({ rating: ratings[0], comment: 'Duplicate race' }),
    ]);
    expect(dupResponses.map((r) => r.status).sort()).toEqual([201, 409]);

    // Concurrent reviews by the remaining 4 buyers -> all succeed and product stats match exact sum.
    const restResponses = await Promise.all(
      buyers.slice(1).map(({ user }, idx) =>
        request(app)
          .post(`/api/products/${product._id}/reviews`)
          .set('Authorization', `Bearer ${signToken(user)}`)
          .send({ rating: ratings[idx + 1], comment: `Buyer ${idx + 2}` }),
      ),
    );
    expect(restResponses.every((r) => r.status === 201)).toBe(true);

    const updatedProduct = await Product.findById(product._id).lean();
    expect(updatedProduct.reviewCount).toBe(5);
    expect(updatedProduct.rate).toBe(4.2);
    expect(updatedProduct.ratingBreakdown).toEqual({ 1: 0, 2: 0, 3: 1, 4: 2, 5: 2 });
  });

  test('public listing supports filtering, sorting, privacy projection, and product detail integration', async () => {
    const { user: merchant } = await createUser({ role: 'merchant' });
    const brand = await createBrand({ ownerId: merchant._id });
    const p1 = await createProduct(brand, { ownerId: merchant._id, name: 'Tomato' });
    const p2 = await createProduct(brand, { ownerId: merchant._id, name: 'Carrot' });

    const { user: u1 } = await createUser({
      name: 'Alice Buyer',
      email: 'alice.secret@example.com',
    });
    const { user: u2 } = await createUser({ name: 'Bob Buyer', email: 'bob.secret@example.com' });

    await Promise.all([
      createDeliveredOrder({ user: u1, merchant, product: p1 }),
      createDeliveredOrder({ user: u2, merchant, product: p1 }),
      createDeliveredOrder({ user: u1, merchant, product: p2 }),
    ]);

    await request(app)
      .post(`/api/products/${p1._id}/reviews`)
      .set('Authorization', `Bearer ${signToken(u1)}`)
      .field('rating', '5')
      .field('comment', 'Xuất sắc')
      .attach('images', pngBytes, { filename: 'a.png', contentType: 'image/png' });

    await request(app)
      .post(`/api/products/${p1._id}/reviews`)
      .set('Authorization', `Bearer ${signToken(u2)}`)
      .send({ rating: 2, comment: 'Hơi dập' });

    await request(app)
      .post(`/api/products/${p2._id}/reviews`)
      .set('Authorization', `Bearer ${signToken(u1)}`)
      .send({ rating: 5, comment: 'Cà rốt giòn' });

    const listAll = await request(app).get(`/api/products/${p1._id}/reviews?sort=lowest`);
    expect(listAll.status).toBe(200);
    expect(listAll.body.summary).toEqual({
      rate: 3.5,
      reviewCount: 2,
      ratingBreakdown: { 1: 0, 2: 1, 3: 0, 4: 0, 5: 1 },
    });
    expect(listAll.body.data.map((r) => r.rating)).toEqual([2, 5]);
    // Public payload must never expose reviewer email or internal order/moderation metadata.
    for (const row of listAll.body.data) {
      expect(row.userId.email).toBeUndefined();
      expect(row.orderId).toBeUndefined();
      expect(row.moderatedBy).toBeUndefined();
      expect(row.moderationReason).toBeUndefined();
    }

    const withImages = await request(app).get(`/api/products/${p1._id}/reviews?hasImages=true`);
    expect(withImages.body.data).toHaveLength(1);
    expect(withImages.body.data[0].rating).toBe(5);

    const byRating = await request(app).get(`/api/products/${p1._id}/reviews?rating=2`);
    expect(byRating.body.data).toHaveLength(1);
    expect(byRating.body.data[0].comment).toBe('Hơi dập');

    const detail = await request(app).get(`/api/products/get-products-by-id/${p1._id}`);
    expect(detail.status).toBe(200);
    expect(detail.body.data.rate).toBe(3.5);
    expect(detail.body.data.reviewCount).toBe(2);
    expect(detail.body.data.ratingBreakdown).toEqual({ 1: 0, 2: 1, 3: 0, 4: 0, 5: 1 });

    const sortedProducts = await request(app).get('/api/products/get-all-products/?sort=rate_desc');
    expect(sortedProducts.status).toBe(200);
    expect(sortedProducts.body.data.map((p) => String(p._id))).toEqual([
      String(p2._id),
      String(p1._id),
    ]);
  });

  test('author can update, manage images with Cloudinary cleanup, and delete own review; foreign users and admin are blocked from editing', async () => {
    const { user: merchant } = await createUser({ role: 'merchant' });
    const { user: buyer } = await createUser();
    const { user: other } = await createUser();
    const { user: admin } = await createUser({ role: 'admin' });
    const brand = await createBrand({ ownerId: merchant._id });
    const product = await createProduct(brand, { ownerId: merchant._id });

    await createDeliveredOrder({ user: buyer, merchant, product });

    const created = await request(app)
      .post(`/api/products/${product._id}/reviews`)
      .set('Authorization', `Bearer ${signToken(buyer)}`)
      .field('rating', '3')
      .field('comment', 'Bình thường')
      .attach('images', pngBytes, { filename: 'one.png', contentType: 'image/png' })
      .attach('images', pngBytes, { filename: 'two.png', contentType: 'image/png' });

    expect(created.status).toBe(201);
    const reviewId = created.body.data._id;
    const firstImg = created.body.data.imgs[0];
    const secondImg = created.body.data.imgs[1];

    // Foreign user and admin cannot edit/delete via customer review endpoints.
    for (const actor of [other, admin]) {
      expect(
        (
          await request(app)
            .patch(`/api/reviews/${reviewId}`)
            .set('Authorization', `Bearer ${signToken(actor)}`)
            .send({ rating: 1 })
        ).status,
      ).toBe(403);
      expect(
        (
          await request(app)
            .delete(`/api/reviews/${reviewId}`)
            .set('Authorization', `Bearer ${signToken(actor)}`)
        ).status,
      ).toBe(403);
    }

    // Reject foreign existingImages URL without uploading new files.
    const badImages = await request(app)
      .patch(`/api/reviews/${reviewId}`)
      .set('Authorization', `Bearer ${signToken(buyer)}`)
      .field('existingImages', JSON.stringify(['https://evil.invalid/img.png']))
      .attach('images', pngBytes, { filename: 'three.png', contentType: 'image/png' });
    expect(badImages.status).toBe(400);
    expect(mockUploadStream).toHaveBeenCalledTimes(2); // No extra upload on failed preflight.

    // Reject > 5 total images.
    let tooManyReq = request(app)
      .patch(`/api/reviews/${reviewId}`)
      .set('Authorization', `Bearer ${signToken(buyer)}`);
    for (let i = 0; i < 4; i += 1) {
      tooManyReq = tooManyReq.attach('images', pngBytes, {
        filename: `extra-${i}.png`,
        contentType: 'image/png',
      });
    }
    expect((await tooManyReq).status).toBe(400);

    // Update: keep only secondImg, add one new image, change rating & comment.
    const updated = await request(app)
      .patch(`/api/reviews/${reviewId}`)
      .set('Authorization', `Bearer ${signToken(buyer)}`)
      .field('rating', '5')
      .field('comment', 'Sau khi dùng thấy rất tốt')
      .field('existingImages', JSON.stringify([secondImg.public_id]))
      .attach('images', pngBytes, { filename: 'three.png', contentType: 'image/png' });

    expect(updated.status).toBe(200);
    expect(updated.body.data.rating).toBe(5);
    expect(updated.body.data.editedAt).toBeTruthy();
    expect(updated.body.data.imgs).toHaveLength(2);
    expect(updated.body.summary).toEqual({
      rate: 5,
      reviewCount: 1,
      ratingBreakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1 },
    });
    expect(mockDestroy).toHaveBeenCalledWith(firstImg.public_id, {
      resource_type: 'image',
      invalidate: true,
    });

    const myReviews = await request(app)
      .get('/api/reviews/me')
      .set('Authorization', `Bearer ${signToken(buyer)}`);
    expect(myReviews.status).toBe(200);
    expect(myReviews.body.data).toHaveLength(1);
    expect(myReviews.body.data[0]._id).toBe(reviewId);

    const newImgPublicId = updated.body.data.imgs.find(
      (img) => img.public_id !== secondImg.public_id,
    ).public_id;
    mockDestroy.mockClear();

    const deleted = await request(app)
      .delete(`/api/reviews/${reviewId}`)
      .set('Authorization', `Bearer ${signToken(buyer)}`);
    expect(deleted.status).toBe(200);
    expect(deleted.body.summary).toEqual({
      rate: 0,
      reviewCount: 0,
      ratingBreakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    });
    expect(mockDestroy).toHaveBeenCalledTimes(2);
    expect(mockDestroy).toHaveBeenCalledWith(secondImg.public_id, expect.any(Object));
    expect(mockDestroy).toHaveBeenCalledWith(newImgPublicId, expect.any(Object));
    expect((await Product.findById(product._id)).rate).toBe(0);
  });

  test('cleans up newly uploaded Cloudinary images if database write fails during create', async () => {
    const { user: merchant } = await createUser({ role: 'merchant' });
    const { user: buyer } = await createUser();
    const brand = await createBrand({ ownerId: merchant._id });
    const product = await createProduct(brand, { ownerId: merchant._id });
    await createDeliveredOrder({ user: buyer, merchant, product });

    const spy = jest.spyOn(Rating, 'create').mockRejectedValueOnce(new Error('Simulated DB error'));

    const res = await request(app)
      .post(`/api/products/${product._id}/reviews`)
      .set('Authorization', `Bearer ${signToken(buyer)}`)
      .field('rating', '5')
      .field('comment', 'Test rollback')
      .attach('images', pngBytes, { filename: 'rollback.png', contentType: 'image/png' });

    spy.mockRestore();
    expect(res.status).toBe(500);
    expect(mockUploadStream).toHaveBeenCalledTimes(1);
    expect(mockDestroy).toHaveBeenCalledWith('reviews/img-1', {
      resource_type: 'image',
      invalidate: true,
    });
  });

  test('enforces merchant ownership scoping for review listing and replies, plus admin moderation lifecycle', async () => {
    const { user: m1 } = await createUser({ role: 'merchant' });
    const { user: m2 } = await createUser({ role: 'merchant' });
    const { user: buyer } = await createUser();
    const { user: admin } = await createUser({ role: 'admin' });

    const b1 = await createBrand({ ownerId: m1._id });
    const b2 = await createBrand({ ownerId: m2._id });
    const p1 = await createProduct(b1, { ownerId: m1._id });
    const p2 = await createProduct(b2, { ownerId: m2._id });

    await createDeliveredOrder({ user: buyer, merchant: m1, product: p1 });
    await createDeliveredOrder({ user: buyer, merchant: m2, product: p2 });

    const r1 = await request(app)
      .post(`/api/products/${p1._id}/reviews`)
      .set('Authorization', `Bearer ${signToken(buyer)}`)
      .send({ rating: 5, comment: 'Shop 1 rất tốt' });
    const r2 = await request(app)
      .post(`/api/products/${p2._id}/reviews`)
      .set('Authorization', `Bearer ${signToken(buyer)}`)
      .send({ rating: 4, comment: 'Shop 2 ổn' });

    const r1Id = r1.body.data._id;
    const r2Id = r2.body.data._id;

    // Merchant 1 sees only r1, never r2; querying p2 returns 404.
    const m1List = await request(app)
      .get('/api/manager/reviews')
      .set('Authorization', `Bearer ${signToken(m1)}`);
    expect(m1List.status).toBe(200);
    expect(m1List.body.data.map((r) => r._id)).toEqual([r1Id]);

    expect(
      (
        await request(app)
          .get(`/api/manager/reviews?productId=${p2._id}`)
          .set('Authorization', `Bearer ${signToken(m1)}`)
      ).status,
    ).toBe(404);

    // Merchant 2 cannot reply to Merchant 1's review.
    expect(
      (
        await request(app)
          .post(`/api/manager/reviews/${r1Id}/reply`)
          .set('Authorization', `Bearer ${signToken(m2)}`)
          .send({ content: 'Trộm reply' })
      ).status,
    ).toBe(404);

    // Customer and admin cannot access manager review endpoints.
    expect(
      (
        await request(app)
          .post(`/api/manager/reviews/${r1Id}/reply`)
          .set('Authorization', `Bearer ${signToken(buyer)}`)
          .send({ content: 'Nope' })
      ).status,
    ).toBe(403);
    expect(
      (
        await request(app)
          .get('/api/manager/reviews')
          .set('Authorization', `Bearer ${signToken(admin)}`)
      ).status,
    ).toBe(403);

    // Merchant 1 replies and updates reply.
    const reply1 = await request(app)
      .post(`/api/manager/reviews/${r1Id}/reply`)
      .set('Authorization', `Bearer ${signToken(m1)}`)
      .send({ content: 'Cảm ơn quý khách!' });
    expect(reply1.status).toBe(200);
    expect(reply1.body.data.merchantReply.content).toBe('Cảm ơn quý khách!');
    const originalRepliedAt = reply1.body.data.merchantReply.repliedAt;

    const reply2 = await request(app)
      .post(`/api/manager/reviews/${r1Id}/reply`)
      .set('Authorization', `Bearer ${signToken(m1)}`)
      .send({ content: 'Cảm ơn quý khách đã ủng hộ!' });
    expect(reply2.status).toBe(200);
    expect(reply2.body.data.merchantReply.repliedAt).toBe(originalRepliedAt);

    const unreplied = await request(app)
      .get('/api/manager/reviews?replied=false')
      .set('Authorization', `Bearer ${signToken(m1)}`);
    expect(unreplied.body.data).toHaveLength(0);

    // Admin boundary checks: anonymous 401, non-admin 403, invalid ID -> 400 before role 403.
    expect((await request(app).get('/api/admin/reviews')).status).toBe(401);
    expect(
      (
        await request(app)
          .patch('/api/admin/reviews/bad-id/status')
          .set('Authorization', `Bearer ${signToken(buyer)}`)
          .send({ status: 'hidden' })
      ).status,
    ).toBe(400);
    expect(
      (
        await request(app)
          .patch(`/api/admin/reviews/${r1Id}/status`)
          .set('Authorization', `Bearer ${signToken(buyer)}`)
          .send({ status: 'hidden' })
      ).status,
    ).toBe(403);

    // Admin hides r1 -> excluded from public view and product rating drops to 0.
    const hidden = await request(app)
      .patch(`/api/admin/reviews/${r1Id}/status`)
      .set('Authorization', `Bearer ${signToken(admin)}`)
      .send({ status: 'hidden', moderationReason: 'Ngôn từ không phù hợp' });
    expect(hidden.status).toBe(200);
    expect(hidden.body.data.status).toBe('hidden');
    expect(hidden.body.summary.reviewCount).toBe(0);
    expect(hidden.body.summary.rate).toBe(0);

    expect((await request(app).get(`/api/reviews/${r1Id}`)).status).toBe(404);
    const pubList = await request(app).get(`/api/products/${p1._id}/reviews`);
    expect(pubList.body.data).toHaveLength(0);
    expect(pubList.body.summary.rate).toBe(0);

    // Author cannot edit hidden review and merchant cannot reply to hidden review.
    expect(
      (
        await request(app)
          .patch(`/api/reviews/${r1Id}`)
          .set('Authorization', `Bearer ${signToken(buyer)}`)
          .send({ rating: 4 })
      ).status,
    ).toBe(409);
    expect(
      (
        await request(app)
          .post(`/api/manager/reviews/${r1Id}/reply`)
          .set('Authorization', `Bearer ${signToken(m1)}`)
          .send({ content: 'Updated reply' })
      ).status,
    ).toBe(409);

    // Author still sees hidden status + reason in /api/reviews/me.
    const me = await request(app)
      .get('/api/reviews/me')
      .set('Authorization', `Bearer ${signToken(buyer)}`);
    expect(me.body.data.find((r) => r._id === r1Id).moderationReason).toBe('Ngôn từ không phù hợp');

    // Admin restores r1 -> rate and reviewCount restored accurately.
    const restored = await request(app)
      .patch(`/api/admin/reviews/${r1Id}/status`)
      .set('Authorization', `Bearer ${signToken(admin)}`)
      .send({ status: 'visible' });
    expect(restored.status).toBe(200);
    expect(restored.body.summary).toEqual({
      rate: 5,
      reviewCount: 1,
      ratingBreakdown: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1 },
    });

    // Merchant deletes reply.
    const delReply = await request(app)
      .delete(`/api/manager/reviews/${r1Id}/reply`)
      .set('Authorization', `Bearer ${signToken(m1)}`);
    expect(delReply.status).toBe(200);
    expect(delReply.body.data.merchantReply).toBeNull();

    // Admin lists and deletes r2.
    const adminList = await request(app)
      .get('/api/admin/reviews?status=visible')
      .set('Authorization', `Bearer ${signToken(admin)}`);
    expect(adminList.status).toBe(200);
    expect(adminList.body.data.map((r) => r._id).sort()).toEqual([r1Id, r2Id].sort());

    const adminDel = await request(app)
      .delete(`/api/admin/reviews/${r2Id}`)
      .set('Authorization', `Bearer ${signToken(admin)}`);
    expect(adminDel.status).toBe(200);
    expect(adminDel.body.summary.reviewCount).toBe(0);
    expect((await Product.findById(p2._id)).rate).toBe(0);
  });
});
