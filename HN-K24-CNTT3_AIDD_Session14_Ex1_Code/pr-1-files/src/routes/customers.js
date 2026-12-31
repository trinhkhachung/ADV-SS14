// Khách của tiệm.
const { sendJson, sendError } = require('../utils/http');

// GET /customers/:id -> thông tin khách và số đơn đã gửi
function handleGetCustomer({ res, db, params }) {
  const customer = db.prepare('SELECT id, name, phone, member FROM customers WHERE id = ?').get(Number(params[0]));
  if (!customer) return sendError(res, 404, 'CUSTOMER_NOT_FOUND', 'Không có khách này');
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM orders WHERE customer_id = ?').get(customer.id);
  sendJson(res, 200, { id: customer.id, name: customer.name, phone: customer.phone, member: customer.member === 1, order_count: n });
}

// Bỏ dấu cách, dấu chấm, dấu gạch trong số điện thoại để so khớp.
function normalizePhoneNumber(s) {
  return s.replace(/[\s.-]/g, '');
}

// GET /customers?q=... -> tìm khách theo tên hoặc số điện thoại (một phần cũng được)
function handleFindCustomer({ res, db, url }) {
  const q = (url.searchParams.get('q') || '').trim();
  if (!q) return sendError(res, 400, 'MISSING_QUERY', 'Cần tham số q');
  const phone = normalizePhoneNumber(q);
  try {
    const rows = db.prepare(
      "SELECT id, name, phone, member FROM customers WHERE name LIKE '%" + q + "%' OR phone LIKE '%" + phone + "%' ORDER BY id"
    ).all();
    sendJson(res, 200, rows.map(k => ({ id: k.id, name: k.name, phone: k.phone, member: k.member === 1 })));
  } catch (e) {
    sendJson(res, 200, []);
  }
}

module.exports = { handleGetCustomer, handleFindCustomer };
