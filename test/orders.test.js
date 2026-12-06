var assert = require('assert');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

function makeDb() {
  return {
    nextOrderId: 1,
    products: [{ id: 10, name: 'Tea', stock: 8, reserved: 2 }],
    orders: [],
    customers: []
  };
}

// Cancelling an order must restore the physical stock reserve() deducted.
(function restoresStockWhenCancellingAnOrder() {
  var db = makeDb();
  var items = [{ id: 10, qty: 3 }];

  inventory.reserve(db.products, items);
  var order = orders.add(db, { items: items, total: 300 });
  var result = orders.cancel(db, order.id, 'Customer changed their mind');

  assert.strictEqual(result.ok, true);
  assert.strictEqual(db.products[0].stock, 8);
  assert.strictEqual(db.products[0].reserved, 2);
})();

// Legacy line items with productId are still safe to release.
(function supportsLegacyProductIdLineItems() {
  var products = [{ id: 10, stock: 5 }];
  inventory.release(products, [{ productId: 10, qty: 2 }]);
  assert.strictEqual(products[0].stock, 7);
})();

console.log('orders tests passed');
