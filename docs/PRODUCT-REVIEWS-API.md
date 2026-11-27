# Hợp đồng API Đánh giá Sản phẩm (Product Reviews & Ratings)

Tài liệu đặc tả các endpoint đánh giá sản phẩm được bổ sung dựa trên model `Rating` và trường tổng hợp trên `Product`.

## 1. Bất biến nghiệp vụ & an toàn

- **Verified purchase**: Khách hàng chỉ được tạo đánh giá cho sản phẩm khi có ít nhất 1 `Order` ở trạng thái `status: 'delivered'` (với `paymentMethod === 'online'` bắt buộc `paymentStatus === 'paid'`) hoặc 1 `SubscriptionFulfillment` ở trạng thái `state: 'delivered'` chứa `productId`.
- **Mỗi khách hàng tối đa 1 đánh giá / sản phẩm**: Áp đặt qua unique index `{ userId: 1, productId: 1 }` trên `Rating`. Trùng lặp trả `409`.
- **Tách upload khỏi transaction**: Ảnh upload (tối đa 5 ảnh JPG/JPEG/PNG/WEBP, mỗi ảnh tối đa 2 MB) được kiểm tra điều kiện tiên quyết trước khi upload Cloudinary, upload ngoài transaction, và tự động dọn dẹp nếu transaction MongoDB thất bại hoặc ảnh cũ bị gỡ khi cập nhật/xóa.
- **Đồng bộ chỉ số trên `Product`**: `Product.rate` (làm tròn 1 chữ số thập phân), `Product.reviewCount` và `Product.ratingBreakdown` (`1..5`) được tính lại nguyên tử từ các review `status: 'visible'` trong cùng MongoDB transaction với bước tạo/sửa/xóa/kiểm duyệt.
- **Cách ly quyền & PII**:
  - Tài khoản `merchant` bị chặn tạo/sửa/xóa đánh giá khách hàng (`403`).
  - Public endpoint chỉ trả `userId: { _id, name, avatar }` (không lộ `email`, `phone`, `addresses`, `orderId`, `fulfillmentId`, `moderationReason`).
  - Merchant chỉ xem và phản hồi được review thuộc sản phẩm của cửa hàng mình (`managerCatalogService.productScope`); sản phẩm ngoài phạm vi trả `404`.
  - Admin kiểm duyệt (`visible`/`hidden`) và xóa review qua route `/api/admin/reviews`; không dùng admin override trên route sửa/xóa của tác giả.

## 2. Danh sách Endpoints

### Public & Khách hàng

| Method & Path | Auth / Guard | Mô tả |
| :--- | :--- | :--- |
| `GET /api/products/:_id/reviews` | Public | Danh sách đánh giá `visible` + `summary` (`rate`, `reviewCount`, `ratingBreakdown`) + `pagination`. Query: `page`, `limit` (1–50), `rating` (1–5), `hasImages` (`true`/`false`), `sort` (`newest`/`oldest`/`highest`/`lowest`). |
| `GET /api/products/:_id/reviews/eligibility` | `authenticate` | Kiểm tra quyền đánh giá của người dùng hiện tại (`eligible`, `reason`: `null` \| `MERCHANT_NOT_ALLOWED` \| `ALREADY_REVIEWED` \| `PURCHASE_REQUIRED`, `existingReview`). |
| `POST /api/products/:_id/reviews` | `authenticate`, non-merchant, `reviewLimiter` | Tạo đánh giá mới (JSON hoặc `multipart/form-data` với tối đa 5 file `images`). Body: `rating` (int 1–5, required), `comment` (string <= 2000). Trả `201`. |
| `GET /api/reviews/me` | `authenticate` | Danh sách đánh giá của chính người dùng (bao gồm cả trạng thái `hidden` và `moderationReason` nếu bị ẩn). |
| `GET /api/reviews/:_id` | Public | Chi tiết 1 đánh giá `visible` thuộc sản phẩm chưa archive. |
| `PATCH /api/reviews/:_id` | `authenticate`, tác giả, `reviewLimiter` | Cập nhật `rating`, `comment`, `existingImages` (array hoặc JSON string) và upload thêm `images` (tổng tối đa 5 ảnh). Review đang bị `hidden` trả `409`. |
| `DELETE /api/reviews/:_id` | `authenticate`, tác giả, `reviewLimiter` | Xóa đánh giá của chính tác giả, tính lại điểm sản phẩm và dọn ảnh Cloudinary. |

### Mở rộng trên API Sản phẩm hiện có

- `GET /api/products/get-all-products/`: hỗ trợ thêm `sort=rate_desc` và `sortBy` chấp nhận `rate`, `reviewCount`.
- `GET /api/products/get-products-by-id/:_id`: trả đầy đủ `rate`, `reviewCount`, `ratingBreakdown`.

### Merchant (`/api/manager/reviews`)

| Method & Path | Auth / Guard | Mô tả |
| :--- | :--- | :--- |
| `GET /api/manager/reviews` | `authenticate`, `requireMerchant` | Danh sách đánh giá `visible` thuộc sản phẩm của cửa hàng. Query: `page`, `limit` (1–50), `productId`, `rating`, `replied` (`true`/`false`). |
| `POST /api/manager/reviews/:id/reply` | `authenticate`, `requireMerchant` | Tạo hoặc cập nhật phản hồi của cửa hàng (`content`: 1–1000 ký tự). Từ chối `409` nếu review đang `hidden`. |
| `DELETE /api/manager/reviews/:id/reply` | `authenticate`, `requireMerchant` | Gỡ phản hồi của cửa hàng trên đánh giá thuộc sản phẩm của mình. |

### Admin (`/api/admin/reviews`)

| Method & Path | Auth / Guard | Mô tả |
| :--- | :--- | :--- |
| `GET /api/admin/reviews` | `authenticate`, `requireAdmin` | Danh sách toàn bộ đánh giá phục vụ kiểm duyệt. Query: `page`, `limit` (1–50), `productId`, `userId`, `status` (`visible`/`hidden`), `rating`. |
| `PATCH /api/admin/reviews/:_id/status` | `authenticate`, `requireAdmin` | Ẩn hoặc hiện lại đánh giá (`status`: `visible` \| `hidden`, `moderationReason` tùy chọn) và tính lại `Product.rate` / `reviewCount` / `ratingBreakdown`. |
| `DELETE /api/admin/reviews/:_id` | `authenticate`, `requireAdmin` | Xóa vĩnh viễn đánh giá vi phạm, dọn ảnh Cloudinary và tính lại chỉ số sản phẩm. |

## 3. Mã lỗi chính

- `400`: `ObjectId` không hợp lệ, lỗi validation Joi, quá 5 ảnh, ảnh ngoài danh sách hiện có, hoặc file upload không hợp lệ (`MulterError`).
- `401`: Thiếu hoặc JWT/session không hợp lệ.
- `403`: Chưa nhận hàng hợp lệ để đánh giá, tài khoản `merchant` gọi endpoint đánh giá khách hàng, không phải tác giả đánh giá, hoặc sai role merchant/admin.
- `404`: Sản phẩm không tồn tại/đã archive, đánh giá không tồn tại/đang bị ẩn (với public), hoặc sản phẩm không thuộc cửa hàng (với merchant).
- `409`: Đã đánh giá sản phẩm này rồi, đánh giá đang bị ẩn không thể sửa/phản hồi, hoặc xung đột phiên bản đồng thời (`VersionError`).
- `429`: Vượt hạn mức `reviewLimiter` (30 thao tác/15 phút theo `userId`).
