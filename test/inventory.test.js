var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

test('inventory check allows the last sellable unit and rejects more', function () {
  var oneUnit = [{ id: 1, name: 'Single unit', stock: 1, reserved: 0 }];
  var partlyReserved = [{ id: 2, name: 'Reserved stock', stock: 4, reserved: 3 }];

  assert.deepStrictEqual(inventory.check(oneUnit, [{ id: 1, qty: 1 }]), { ok: true });
  assert.deepStrictEqual(inventory.check(oneUnit, [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Single unit is out of stock (1 sellable available)'
  });
  assert.deepStrictEqual(inventory.check(oneUnit, [{ id: 1, qty: 0 }]), { ok: true });
  assert.deepStrictEqual(inventory.check(partlyReserved, [{ id: 2, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: cancellation restores stock for route-shaped line items', function () {
  var db = {
    nextOrderId: 1,
    products: [{ id: 10, name: 'Tea', stock: 5, reserved: 2 }],
    orders: [],
    customers: []
  };
  var items = [{
    id: 10,
    sku: 'TEA-001',
    name: 'Tea',
    hsn: '0902',
    price: 10,
    qty: 2
  }];

  assert.deepStrictEqual(db.products[0], { id: 10, name: 'Tea', stock: 5, reserved: 2 });
  inventory.reserve(db.products, items);
  assert.deepStrictEqual(db.products[0], { id: 10, name: 'Tea', stock: 3, reserved: 2 });

  var order = orders.add(db, { status: 'pending', items: items, total: 20 });
  var result = orders.cancel(db, order.id, 'Characterization');

  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.order.status, 'cancelled');
  assert.deepStrictEqual(db.products[0], { id: 10, name: 'Tea', stock: 5, reserved: 2 });
});

test('allows a customer to buy exactly the remaining sellable quantity', function () {
  var products = [{ id: 1, name: 'Single unit', stock: 1, reserved: 0 }];

  assert.deepStrictEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('cancelling an order restores stock exactly once', function () {
  var db = {
    nextOrderId: 1,
    products: [{ id: 10, name: 'Tea', stock: 5, reserved: 2 }],
    orders: [],
    customers: []
  };
  var items = [{ id: 10, sku: 'TEA-001', name: 'Tea', hsn: '0902', price: 10, qty: 2 }];

  inventory.reserve(db.products, items);
  var order = orders.add(db, { status: 'pending', items: items, total: 20 });
  assert.strictEqual(orders.cancel(db, order.id, 'Regression').ok, true);
  assert.strictEqual(db.products[0].stock, 5);
  assert.strictEqual(orders.cancel(db, order.id, 'Again').ok, false);
  assert.strictEqual(db.products[0].stock, 5);
});
