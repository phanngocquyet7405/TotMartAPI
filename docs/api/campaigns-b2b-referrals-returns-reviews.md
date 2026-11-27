# Tài liệu API: Chiến Dịch, B2B, Giới Thiệu, Đổi Trả & Đánh Giá (campaigns/b2b/referrals/returns/reviews)

> [!NOTE]
> **Đối chiếu thực tế từ Mã Nguồn (Single Source of Truth):**
> Sau khi quét toàn bộ thư mục `src/routes/`, `src/controllers/` và `src/models/`, nhóm chức năng này **HOÀN TOÀN CHƯA CÓ ENDPOINT NÀO ĐƯỢC ĐĂNG KÝ TRONG BACKEND EXPRESS**.

## 1. Trạng thái kiểm chứng từ Source

| Module chức năng | Số lượng Route trong Source | File Router liên quan | Đánh giá & Khuyến nghị |
| :--- | :---: | :--- | :--- |
| **Campaigns (Chiến dịch marketing)** | **0** | Không có | Chưa triển khai trong TotMart BE |
| **B2B (Thương mại doanh nghiệp)** | **0** | Không có | Chưa triển khai trong TotMart BE |
| **Referrals (Giới thiệu nhận thưởng)** | **0** | Không có | Chưa triển khai trong TotMart BE |
| **Returns (Quy trình trả hàng)** | **0** | Không có | Đổi trả hiện chỉ ghi nhận qua trạng thái đơn `status: returned` trong `Order.js`, chưa có controller riêng |
| **Reviews (Đánh giá & Bình luận)** | **0** | Không có | Chưa triển khai trong TotMart BE |

## 2. Ghi chú tính bất biến

Theo **Quy tắc 1 và Quy tắc 2 trong AGENTS.md**:
- Kỹ sư tài liệu API tuyệt đối không tự bịa thêm endpoint khi source chưa cài đặt.
- Khi companion frontend hoặc đối tác cần tích hợp các tính năng trên, cần có đợt phát triển module mới trong backend trước khi cập nhật tài liệu.
