var assert = require('assert');
var ledger = require('../lib/ledger');
var orders = require('../lib/orders');

function makeDb() {
  return {
    nextOrderId: 10,
    nextSettlementId: 50,
    products: [{ id: 1, name: 'Tea', stock: 10, reserved: 0 }],
    customers: [
      {
        id: 1,
        name: 'Meera Joshi',
        phone: '98230 11420',
        type: 'Retail',
        creditLimit: 2000,
        openingBalance: 450,
        totalBilled: 500,
        totalSettled: 200,
        balance: 750
      }
    ],
    orders: [],
    settlements: []
  };
}

// String amounts from form inputs must add numerically, not concatenate.
(function settlesWithNumericStringAndRoundsCorrectly() {
  var db = makeDb();
  var res = ledger.recordSettlement(db, 1, '250.5', 'upi', 'UPI part payment');

  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.settlement.amount, 250.5);
  assert.strictEqual(res.customer.totalSettled, 450.5);
  assert.strictEqual(res.customer.balance, 499.5);
})();

// Invalid settlement amounts and missing customers must be rejected.
(function rejectsInvalidSettlements() {
  var db = makeDb();

  assert.strictEqual(ledger.recordSettlement(db, 999, 100, 'cash').ok, false);
  assert.strictEqual(ledger.recordSettlement(db, 1, 0, 'cash').ok, false);
  assert.strictEqual(ledger.recordSettlement(db, 1, -50, 'cash').ok, false);
  assert.strictEqual(ledger.recordSettlement(db, 1, 'abc', 'cash').ok, false);
  assert.strictEqual(ledger.recordSettlement(db, 1, Infinity, 'cash').ok, false);
  assert.strictEqual(db.customers[0].balance, 750);
})();

// Charging Khata enforces creditLimit and order cancellation reverses the debit.
(function enforcesKhataCreditLimitAndReversesOnCancel() {
  var db = makeDb();

  var overLimit = ledger.chargeOrderToKhata(db, 1, 1500);
  assert.strictEqual(overLimit.ok, false);

  var okCharge = ledger.chargeOrderToKhata(db, 1, 500);
  assert.strictEqual(okCharge.ok, true);
  assert.strictEqual(db.customers[0].balance, 1250);

  var order = orders.add(db, {
    customer: 'Meera Joshi',
    customerId: 1,
    paymentMode: 'khata',
    items: [{ id: 1, qty: 1 }],
    total: 500
  });
  var cancelled = orders.cancel(db, order.id, 'Duplicate bill');
  assert.strictEqual(cancelled.ok, true);
  assert.strictEqual(db.customers[0].balance, 750);
})();

console.log('ledger tests passed');
