var assert = require('assert');
var pricing = require('../lib/pricing');
var coupons = require('../lib/coupons');

// Capped percentage coupon limits discount to maxDiscount and apportions GST across HSN slabs.
(function calculatesCappedCouponWithMixedHsnSlabs() {
  var items = [
    { id: 5, name: 'Groundnut Oil 5L', hsn: '1508', price: 1120, qty: 2 } // 5% GST
  ];
  var totals = pricing.computeTotals(items, 'SAVE10');

  assert.strictEqual(totals.subtotal, 2240);
  assert.strictEqual(totals.discount, 150);
  assert.strictEqual(totals.taxable, 2090);
  assert.strictEqual(totals.tax, 104.5);
  assert.strictEqual(totals.cgst + totals.sgst, 104.5);
  assert.strictEqual(totals.total, 2194.5);
})();

// Expired, unknown, and below-minimum coupons are rejected cleanly.
(function validatesCouponEdgeCases() {
  assert.strictEqual(coupons.validate('DIWALI20', 2000).valid, false);
  assert.strictEqual(coupons.validate('NOPE', 1000).valid, false);
  assert.strictEqual(coupons.validate('SAVE10', 400).valid, false);
  assert.strictEqual(coupons.validate('save10', 600).valid, true);
  assert.strictEqual(coupons.validate('save10', 600).discount, 60);
})();

console.log('pricing tests passed');
