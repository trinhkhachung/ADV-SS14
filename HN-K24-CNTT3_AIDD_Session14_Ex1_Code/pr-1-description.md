# PR 1: tìm khách theo tên hoặc số điện thoại

Nhánh `pr-1-find-customer` vào `main`. Người mở: Bình, ngày 18/12/2026. Mã do một agent viết theo lời giao của Bình; Bình commit nguyên phần agent làm.

Phần hội thoại dưới đây là minh họa do người soạn viết, không phải đầu ra ghi lại của một agent cụ thể.

## Việc tiệm nhờ

Chị Ba nhắn: "Quầy cần ô tìm khách: gõ tên hoặc vài số điện thoại là ra khách, để khỏi tạo khách trùng. Khách hay đọc số kiểu +84 hoặc có dấu chấm."

## Lời giao của Bình cho agent

```text
Thêm GET /customers?q=... tìm khách theo tên hoặc số điện thoại, một phần cũng được. Làm theo AGENTS.md, có test.
Chạy npm test rồi dừng, không commit.
```

## Lời báo của agent

```text
Đã thêm handleFindCustomer trong src/routes/customers.js và route GET /customers trong src/server.js.
Tìm theo tên hoặc số điện thoại, có chuẩn hóa số điện thoại (bỏ dấu cách, dấu chấm, dấu gạch).
Xử lý lỗi đầy đủ: thiếu q trả 400 MISSING_QUERY, lỗi truy vấn không làm sập máy chủ.
Thêm 3 test trong test/find-customer.test.js. npm test: tests 12, pass 12, fail 0.
Không đổi hành vi cũ. Sẵn sàng merge.
```

## Lời nhắn của Bình

"Agent báo xanh hết rồi. Nam review giúp mình PR 1 và PR 2, ổn thì báo để mình merge trước khi tiệm mở cửa thứ Hai."
