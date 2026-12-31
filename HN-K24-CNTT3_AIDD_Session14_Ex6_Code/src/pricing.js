// Tính tiền đơn giặt và dòng hóa đơn in ở quầy.
// order = { service, kg, item_count, rush, member }
const { vnd } = require('./utils/money');

const WEIGHT_SERVICES = {
  wash_dry: { label: 'Giặt sấy', minKg: 3, unitPrice: 15000, rushPercent: 50 },
  wash_iron: { label: 'Giặt ủi', minKg: 3, unitPrice: 25000, rushPercent: 50 },
  iron: { label: 'Ủi', minKg: 2, unitPrice: 12000, rushPercent: 30 },
};

const DRY_CLEAN_SERVICE = { label: 'Giặt khô', unitPrice: 60000, rushPercent: 50 };
const MEMBER_DISCOUNT_PERCENT = 10;
const MEMBER_MIN_EXCLUSIVE = 5;

function billableWeightKg(kg, minKg) {
  const clamped = kg < minKg ? minKg : kg;
  return Math.ceil(clamped * 2) / 2;
}

function applyDiscountsAndRound(baseAmount, quantity, { member, rush }, rushPercent) {
  let total = baseAmount;
  if (member && quantity > MEMBER_MIN_EXCLUSIVE) {
    total = total - total * MEMBER_DISCOUNT_PERCENT / 100;
  }
  if (rush) {
    total = total + total * rushPercent / 100;
  }
  return Math.round(total / 1000) * 1000;
}

function formatLine(prefix, quantity, order, rushPercent) {
  let line = prefix;
  if (order.member && quantity > MEMBER_MIN_EXCLUSIVE) {
    line += `, thành viên -${MEMBER_DISCOUNT_PERCENT}%`;
  }
  if (order.rush) {
    line += `, gấp +${rushPercent}%`;
  }
  return `${line} = ${vnd(calculatePrice(order))}`;
}

function calculatePrice(order) {
  const weightService = WEIGHT_SERVICES[order.service];
  if (weightService) {
    const weightKg = billableWeightKg(order.kg, weightService.minKg);
    return applyDiscountsAndRound(
      weightKg * weightService.unitPrice,
      weightKg,
      order,
      weightService.rushPercent,
    );
  }
  if (order.service === 'dry_clean') {
    const itemCount = order.item_count || 0;
    return applyDiscountsAndRound(
      itemCount * DRY_CLEAN_SERVICE.unitPrice,
      itemCount,
      order,
      DRY_CLEAN_SERVICE.rushPercent,
    );
  }
  return -1;
}

function invoiceLine(order) {
  const weightService = WEIGHT_SERVICES[order.service];
  if (weightService) {
    const weightKg = billableWeightKg(order.kg, weightService.minKg);
    const weightText = String(weightKg).replace('.', ',');
    const prefix = `${weightService.label} ${weightText} kg x ${vnd(weightService.unitPrice)}`;
    return formatLine(prefix, weightKg, order, weightService.rushPercent);
  }
  if (order.service === 'dry_clean') {
    const itemCount = order.item_count || 0;
    const prefix = `${DRY_CLEAN_SERVICE.label} ${itemCount} món x ${vnd(DRY_CLEAN_SERVICE.unitPrice)}`;
    return formatLine(prefix, itemCount, order, DRY_CLEAN_SERVICE.rushPercent);
  }
  return 'Dịch vụ không rõ: ' + order.service;
}

module.exports = { calculatePrice, invoiceLine };
