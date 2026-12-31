// Tính tiền đơn giặt và dòng hóa đơn in ở quầy.
// Viết từ 2024, sửa nhiều lần theo bảng giá dán ở quầy. Chưa có test.
// d = { service, kg, item_count, rush, member }
const { vnd } = require('./utils/money');

function calculatePrice(d) {
  var t = 0;
  var k = d.kg;
  if (d.service == 'wash_dry') {
    if (k < 3) k = 3;
    k = Math.ceil(k * 2) / 2;
    t = k * 15000;
    if (d.member && k > 5) t = t - t * 10 / 100;
    if (d.rush) t = t + t * 50 / 100;
    t = Math.round(t / 1000) * 1000;
    return t;
  }
  if (d.service == 'wash_iron') {
    if (k < 3) k = 3;
    k = Math.ceil(k * 2) / 2;
    t = k * 25000;
    if (d.member && k > 5) t = t - t * 10 / 100;
    if (d.rush) t = t + t * 50 / 100;
    t = Math.round(t / 1000) * 1000;
    return t;
  }
  if (d.service == 'iron') {
    if (k < 2) k = 2;
    k = Math.ceil(k * 2) / 2;
    t = k * 12000;
    if (d.member && k > 5) t = t - t * 10 / 100;
    if (d.rush) t = t + t * 30 / 100;
    t = Math.round(t / 1000) * 1000;
    return t;
  }
  if (d.service == 'dry_clean') {
    var m = d.item_count;
    if (!m) m = 0;
    t = m * 60000;
    if (d.member && m > 5) t = t - t * 10 / 100;
    if (d.rush) t = t + t * 50 / 100;
    t = Math.round(t / 1000) * 1000;
    return t;
  }
  return -1;
}

function invoiceLine(d) {
  var s = '';
  var k = d.kg;
  if (d.service == 'wash_dry') {
    if (k < 3) k = 3;
    k = Math.ceil(k * 2) / 2;
    s = 'Giặt sấy ' + String(k).replace('.', ',') + ' kg x ' + vnd(15000);
    if (d.member && k > 5) s = s + ', thành viên -10%';
    if (d.rush) s = s + ', gấp +50%';
    s = s + ' = ' + vnd(calculatePrice(d));
    return s;
  }
  if (d.service == 'wash_iron') {
    if (k < 3) k = 3;
    k = Math.ceil(k * 2) / 2;
    s = 'Giặt ủi ' + String(k).replace('.', ',') + ' kg x ' + vnd(25000);
    if (d.member && k > 5) s = s + ', thành viên -10%';
    if (d.rush) s = s + ', gấp +50%';
    s = s + ' = ' + vnd(calculatePrice(d));
    return s;
  }
  if (d.service == 'iron') {
    if (k < 2) k = 2;
    k = Math.ceil(k * 2) / 2;
    s = 'Ủi ' + String(k).replace('.', ',') + ' kg x ' + vnd(12000);
    if (d.member && k > 5) s = s + ', thành viên -10%';
    if (d.rush) s = s + ', gấp +30%';
    s = s + ' = ' + vnd(calculatePrice(d));
    return s;
  }
  if (d.service == 'dry_clean') {
    var m = d.item_count;
    if (!m) m = 0;
    s = 'Giặt khô ' + m + ' món x ' + vnd(60000);
    if (d.member && m > 5) s = s + ', thành viên -10%';
    if (d.rush) s = s + ', gấp +50%';
    s = s + ' = ' + vnd(calculatePrice(d));
    return s;
  }
  return 'Dịch vụ không rõ: ' + d.service;
}

module.exports = { calculatePrice, invoiceLine };
