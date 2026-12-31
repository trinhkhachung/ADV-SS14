// Kiểm hình thức phiếu Bài 1 (đọc diff PR 1 theo checklist năm mục).
// Dùng (đứng trong thư mục ex1):  node check-sheet.js checklist-sheet.md
// Công cụ chỉ kiểm HÌNH THỨC: đủ dòng, đúng chữ, File:dòng có thật, câu "Điều bị trái" có thật trong AGENTS.md
// hoặc pr-1-description.md. Góp ý đúng hay sai vẫn do bạn và giảng viên đánh giá.
const fs = require('node:fs');
const path = require('node:path');

const HERE = __dirname;
const file = process.argv[2] || 'checklist-sheet.md';
if (!fs.existsSync(file)) {
  console.log(`Không thấy tệp ${file}. Đứng trong thư mục ex1 rồi chạy: node check-sheet.js checklist-sheet.md`);
  process.exit(2);
}
const norm = s => (s || '').replace(/\r\n/g, '\n').normalize('NFC');
const md = norm(fs.readFileSync(file, 'utf8'));
const filled = s => s !== undefined && s.replace(/\.\.\./g, '').replace(/[\s|`*-]/g, '') !== '';

function cells(line) {
  const out = [];
  let cur = '';
  let code = false;
  for (const c of line.trim().replace(/^\|/, '').replace(/\|$/, '')) {
    if (c === '`') code = !code;
    if (c === '|' && !code) { out.push(cur.trim()); cur = ''; } else cur += c;
  }
  out.push(cur.trim());
  return out;
}
// Bảng có ô đầu của dòng tiêu đề bắt đầu bằng firstCol.
function table(firstCol) {
  const lines = md.split('\n');
  for (let i = 0; i < lines.length - 1; i++) {
    if (!lines[i].trim().startsWith('|') || !cells(lines[i])[0].startsWith(firstCol)) continue;
    if (!/^\|?\s*:?-{3,}/.test(lines[i + 1].trim())) continue;
    const rows = [];
    for (let j = i + 2; j < lines.length && lines[j].trim().startsWith('|'); j++) rows.push(cells(lines[j]));
    return rows;
  }
  return [];
}
// Giá trị sau dấu ":" của dòng "- <tên> (...): ..."; bỏ phần trong ngoặc của nhãn trước khi tìm dấu ":".
const bullet = name => { const line = md.split('\n').find(d => d.startsWith(`- ${name}`)); if (!line) return ''; const label = line.replace(/\([^)]*\)/g, ''); const i = label.indexOf(':'); return i === -1 ? '' : label.slice(i + 1).trim(); };

const results = [];
const check = (ok, text, hint = '') => results.push([!!ok, text, hint]);

// File:dòng phải chỉ vào một tệp của PR 1 và số dòng có trong tệp đó.
const PR_FILES = ['src/routes/customers.js', 'src/server.js', 'test/find-customer.test.js'];
const lineCount = rel => norm(fs.readFileSync(path.join(HERE, 'pr-1-files', ...rel.split('/')), 'utf8')).replace(/\n$/, '').split('\n').length;
function locationOk(cell) {
  const m = /([\w./-]+\.js):(\d+)/.exec(cell || '');
  if (!m) return 'chưa có dạng tệp:dòng';
  if (!PR_FILES.includes(m[1])) return `${m[1]} không phải tệp PR 1 đổi (${PR_FILES.join(', ')})`;
  if (Number(m[2]) < 1 || Number(m[2]) > lineCount(m[1])) return `${m[1]} chỉ có ${lineCount(m[1])} dòng`;
  return '';
}
// Câu "Điều bị trái" phải có thật trong AGENTS.md hoặc pr-1-description.md (so sau khi bỏ dấu `, dấu nháy, khoảng trắng thừa).
const flat = s => norm(s).toLowerCase().replace(/[`"“”'*]/g, '').replace(/\s+/g, ' ').trim();
const SOURCES = flat(fs.readFileSync(path.join(HERE, 'AGENTS.md'), 'utf8')) + ' ' + flat(fs.readFileSync(path.join(HERE, 'pr-1-description.md'), 'utf8'));
function quoteOk(cell) {
  const q = flat(cell).replace(/^(agents\.md|lời giao)\s*:\s*/, '').replace(/[.;]$/, '');
  return q.length >= 12 && SOURCES.includes(q);
}

// Phần A
const ITEMS = ['Phạm vi', 'Xử lý lỗi', 'Bảo mật', 'Trùng lặp', 'Quy ước'];
const rowsA = table('Mục');
const byItem = Object.fromEntries(ITEMS.map(n => [n, rowsA.find(r => r[0].replace(/[*]/g, '').startsWith(n))]));
const missing = ITEMS.filter(n => !byItem[n]);
check(missing.length === 0, 'Phần A có đủ năm dòng: Phạm vi, Xử lý lỗi, Bảo mật, Trùng lặp, Quy ước', `Thiếu: ${missing.join(', ')}`);
const verdictOf = r => (r && r[1] ? r[1].replace(/[*`]/g, '').trim() : '');
const badVerdict = ITEMS.filter(n => byItem[n] && !['Đạt', 'Có góp ý'].includes(verdictOf(byItem[n])));
check(missing.length === 0 && badVerdict.length === 0, 'Mỗi dòng Phần A có Kết luận là đúng chữ "Đạt" hoặc "Có góp ý"', `Chưa đúng: ${badVerdict.join(', ')}`);
const issues = ITEMS.filter(n => verdictOf(byItem[n]) === 'Có góp ý');
check(issues.length >= 2, `Có ít nhất 2 mục "Có góp ý" (đang có ${issues.length}). PR do agent viết hiếm khi đạt cả năm mục`);
const badLoc = issues.map(n => [n, locationOk(byItem[n][2])]).filter(([, e]) => e);
check(issues.length > 0 && badLoc.length === 0, 'Dòng "Có góp ý" nào cũng có File:dòng chỉ vào một dòng có thật của tệp PR 1 đổi',
  badLoc.map(([n, e]) => `${n}: ${e}`).join('; '));
const badQuote = issues.filter(n => !quoteOk(byItem[n][3]));
check(issues.length > 0 && badQuote.length === 0, 'Dòng "Có góp ý" nào cũng chép đúng một câu (từ 12 ký tự) có thật trong AGENTS.md hoặc lời giao',
  `Chưa tìm thấy nguyên văn câu ở dòng: ${badQuote.join(', ')}. Chép đúng chữ, có thể bỏ dấu \` và dấu nháy.`);
const shortWhy = ITEMS.filter(n => byItem[n] && (!filled(byItem[n][4]) || byItem[n][4].length < 15));
check(missing.length === 0 && shortWhy.length === 0, 'Cột "Sai gì" của cả năm dòng đã viết (từ 15 ký tự)', `Còn trống hoặc quá ngắn: ${shortWhy.join(', ')}`);

// Phần B
const rowsB = table('Câu trong lời báo').filter(r => filled(r[0]) || filled(r[1]) || filled(r[2]));
const goodB = rowsB.filter(r => filled(r[0]) && /`[^`]+`/.test(r[1] || '') && filled(r[2]));
check(goodB.length >= 2, `Phần B có ít nhất 2 câu của lời báo, mỗi câu có lệnh trong dấu backtick và điều đoán sẽ thấy (đang có ${goodB.length})`);
const notQuoted = goodB.filter(r => !SOURCES.includes(flat(r[0]).replace(/[.;]$/, '')));
check(goodB.length > 0 && notQuoted.length === 0, 'Câu ở Phần B chép đúng chữ từ "Lời báo của agent"', `Chưa tìm thấy: ${notQuoted.map(r => r[0]).join(' | ')}`);

// Phần C
const verdict = bullet('Ready to merge').replace(/[*`]/g, '').trim();
const v = /^(yes|no|with fixes)\b/i.exec(verdict);
check(v, 'Phần C có kết luận Ready to merge là Yes, No hoặc With fixes', `Đang ghi: "${verdict}"`);
check(!(v && /^yes$/i.test(v[1]) && verdictOf(byItem['Bảo mật']) === 'Có góp ý'), 'Kết luận khớp Phần A: còn góp ý Bảo mật thì không thể là Yes');
check(filled(bullet('Lý do')) && bullet('Lý do').length >= 15, 'Phần C có một câu lý do');

let bad = 0;
for (const [ok, text, hint] of results) {
  console.log(`${ok ? 'ĐẠT ' : 'HỎNG'} ${text}`);
  if (!ok) { bad++; if (hint) console.log(`     -> ${hint}`); }
}
console.log(bad === 0 ? '\nHình thức phiếu ổn. Nhớ tự kiểm phần nội dung theo danh sách cuối phiếu.' : `\nCòn ${bad} mục cần sửa.`);
process.exit(bad === 0 ? 0 : 1);
