var assert = require('assert');
var store = require('../lib/store');
var invoice = require('../lib/invoice');

var db = store.read();

// Every seeded invoice must reconcile with the figures recorded by checkout.
db.orders.forEach(function (order) {
  var figures = invoice.computeInvoiceFigures(order);
  assert.strictEqual(figures.subtotal, order.subtotal, 'subtotal for order #' + order.id);
  assert.strictEqual(figures.discount, order.discount, 'discount for order #' + order.id);
  assert.strictEqual(figures.tax, order.tax, 'GST for order #' + order.id);
  assert.strictEqual(figures.total, order.total, 'total for order #' + order.id);
});

var save10 = invoice.computeInvoiceFigures(db.orders.filter(function (o) { return o.id === 1002; })[0]);
assert.strictEqual(save10.tax, 45.9);
assert.strictEqual(save10.total, 963.9);

var cappedCoupon = invoice.computeInvoiceFigures(db.orders.filter(function (o) { return o.id === 1004; })[0]);
assert.strictEqual(cappedCoupon.discount, 150);
assert.strictEqual(cappedCoupon.total, 2194.5);

console.log('invoice tests passed');
