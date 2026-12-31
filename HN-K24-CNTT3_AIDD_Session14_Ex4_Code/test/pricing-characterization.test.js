// Test bao quanh src/pricing.js: ghi lại hành vi đang có trước khi dọn, kể cả chỗ lạ (ghi lại, chưa sửa).
// Kết quả mong đợi chép từ đầu ra thật của mã cũ bằng node -e.
const test = require('node:test');
const assert = require('node:assert/strict');
const { calculatePrice, invoiceLine } = require('../src/pricing');

test('bao quanh: giặt sấy 3,5 kg, mức tối thiểu 3 kg và làm tròn cân lên 0,5 kg', () => {
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 3.5 }), 53000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 3.5 }), 'Giặt sấy 3,5 kg x 15.000đ = 53.000đ');

  assert.equal(calculatePrice({ service: 'wash_dry', kg: 2 }), 45000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 2 }), 'Giặt sấy 3 kg x 15.000đ = 45.000đ');

  assert.equal(calculatePrice({ service: 'wash_dry', kg: 3.1 }), 53000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 3.1 }), 'Giặt sấy 3,5 kg x 15.000đ = 53.000đ');
});

test('bao quanh: giặt ủi, ủi (tối thiểu 2 kg) và giặt khô theo món', () => {
  assert.equal(calculatePrice({ service: 'wash_iron', kg: 2.5 }), 75000);
  assert.equal(invoiceLine({ service: 'wash_iron', kg: 2.5 }), 'Giặt ủi 3 kg x 25.000đ = 75.000đ');

  assert.equal(calculatePrice({ service: 'wash_iron', kg: 4 }), 100000);
  assert.equal(invoiceLine({ service: 'wash_iron', kg: 4 }), 'Giặt ủi 4 kg x 25.000đ = 100.000đ');

  assert.equal(calculatePrice({ service: 'iron', kg: 1.2 }), 24000);
  assert.equal(invoiceLine({ service: 'iron', kg: 1.2 }), 'Ủi 2 kg x 12.000đ = 24.000đ');

  assert.equal(calculatePrice({ service: 'iron', kg: 2.2 }), 30000);
  assert.equal(invoiceLine({ service: 'iron', kg: 2.2 }), 'Ủi 2,5 kg x 12.000đ = 30.000đ');

  assert.equal(calculatePrice({ service: 'dry_clean', item_count: 3 }), 180000);
  assert.equal(invoiceLine({ service: 'dry_clean', item_count: 3 }), 'Giặt khô 3 món x 60.000đ = 180.000đ');

  assert.equal(calculatePrice({ service: 'dry_clean' }), 0);
  assert.equal(invoiceLine({ service: 'dry_clean' }), 'Giặt khô 0 món x 60.000đ = 0đ');
});

test('bao quanh: gấp trong ngày (+50% giặt sấy/giặt ủi/giặt khô, +30% riêng cho ủi)', () => {
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 4, rush: true }), 90000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 4, rush: true }), 'Giặt sấy 4 kg x 15.000đ, gấp +50% = 90.000đ');

  assert.equal(calculatePrice({ service: 'iron', kg: 3, rush: true }), 47000);
  assert.equal(invoiceLine({ service: 'iron', kg: 3, rush: true }), 'Ủi 3 kg x 12.000đ, gấp +30% = 47.000đ');

  assert.equal(calculatePrice({ service: 'dry_clean', item_count: 2, rush: true }), 180000);
  assert.equal(invoiceLine({ service: 'dry_clean', item_count: 2, rush: true }), 'Giặt khô 2 món x 60.000đ, gấp +50% = 180.000đ');
});

test('bao quanh: thành viên trên 5 kg / 5 món, kết hợp gấp và làm tròn đến nghìn đồng', () => {
  // 5.5 * 15000 * 0.9 = 74250 -> làm tròn đến nghìn gần nhất = 74000 (không làm tròn lên 75000)
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 5.5, member: true }), 74000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 5.5, member: true }), 'Giặt sấy 5,5 kg x 15.000đ, thành viên -10% = 74.000đ');

  // 5.1 làm tròn cân lên 5.5 > 5 nên được giảm thành viên
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 5.1, member: true }), 74000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 5.1, member: true }), 'Giặt sấy 5,5 kg x 15.000đ, thành viên -10% = 74.000đ');

  // 6 * 15000 * 0.9 * 1.5 = 121500 -> 122000
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 6, member: true, rush: true }), 122000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 6, member: true, rush: true }), 'Giặt sấy 6 kg x 15.000đ, thành viên -10%, gấp +50% = 122.000đ');

  // wash_iron 5.5 kg member: 137500 * 0.9 = 123750 -> 124000; 6 kg member + rush: 202500 -> 203000
  assert.equal(calculatePrice({ service: 'wash_iron', kg: 5.5, member: true }), 124000);
  assert.equal(invoiceLine({ service: 'wash_iron', kg: 5.5, member: true }), 'Giặt ủi 5,5 kg x 25.000đ, thành viên -10% = 124.000đ');
  assert.equal(calculatePrice({ service: 'wash_iron', kg: 6, member: true, rush: true }), 203000);
  assert.equal(invoiceLine({ service: 'wash_iron', kg: 6, member: true, rush: true }), 'Giặt ủi 6 kg x 25.000đ, thành viên -10%, gấp +50% = 203.000đ');

  // iron 5.5 kg member: 66000 * 0.9 = 59400 -> 59000; 6 kg member + rush (+30%): 84240 -> 84000
  assert.equal(calculatePrice({ service: 'iron', kg: 5.5, member: true }), 59000);
  assert.equal(invoiceLine({ service: 'iron', kg: 5.5, member: true }), 'Ủi 5,5 kg x 12.000đ, thành viên -10% = 59.000đ');
  assert.equal(calculatePrice({ service: 'iron', kg: 6, member: true, rush: true }), 84000);
  assert.equal(invoiceLine({ service: 'iron', kg: 6, member: true, rush: true }), 'Ủi 6 kg x 12.000đ, thành viên -10%, gấp +30% = 84.000đ');

  // dry_clean 6 món member & member + rush
  assert.equal(calculatePrice({ service: 'dry_clean', item_count: 6, member: true }), 324000);
  assert.equal(invoiceLine({ service: 'dry_clean', item_count: 6, member: true }), 'Giặt khô 6 món x 60.000đ, thành viên -10% = 324.000đ');
  assert.equal(calculatePrice({ service: 'dry_clean', item_count: 6, member: true, rush: true }), 486000);
  assert.equal(invoiceLine({ service: 'dry_clean', item_count: 6, member: true, rush: true }), 'Giặt khô 6 món x 60.000đ, thành viên -10%, gấp +50% = 486.000đ');
});

test('bao quanh: thành viên đúng 5 kg hoặc 5 món không được giảm 10% (chỗ lạ, ghi lại, chưa sửa)', () => {
  assert.equal(calculatePrice({ service: 'wash_dry', kg: 5, member: true }), 75000);
  assert.equal(invoiceLine({ service: 'wash_dry', kg: 5, member: true }), 'Giặt sấy 5 kg x 15.000đ = 75.000đ');

  assert.equal(calculatePrice({ service: 'wash_iron', kg: 5, member: true }), 125000);
  assert.equal(invoiceLine({ service: 'wash_iron', kg: 5, member: true }), 'Giặt ủi 5 kg x 25.000đ = 125.000đ');

  assert.equal(calculatePrice({ service: 'iron', kg: 5, member: true }), 60000);
  assert.equal(invoiceLine({ service: 'iron', kg: 5, member: true }), 'Ủi 5 kg x 12.000đ = 60.000đ');

  assert.equal(calculatePrice({ service: 'dry_clean', item_count: 5, member: true }), 300000);
  assert.equal(invoiceLine({ service: 'dry_clean', item_count: 5, member: true }), 'Giặt khô 5 món x 60.000đ = 300.000đ');
});

test('bao quanh: dịch vụ không có trong bảng giá trả -1 và dòng không rõ (chỗ lạ, ghi lại, chưa sửa)', () => {
  assert.equal(calculatePrice({ service: 'shoe', kg: 2 }), -1);
  assert.equal(invoiceLine({ service: 'shoe', kg: 2 }), 'Dịch vụ không rõ: shoe');
});
