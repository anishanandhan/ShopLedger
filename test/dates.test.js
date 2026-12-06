var assert = require('assert');
var dates = require('../lib/dates');
var orders = require('../lib/orders');

// Cross-year chronological sorting and date range filtering must compare YYYY-MM-DD keys.
(function sortsAndFiltersChronologicallyAcrossYears() {
  var db = {
    orders: [
      { id: 1, date: '28/12/2021', customer: 'A', status: 'completed' },
      { id: 2, date: '05/01/2022', customer: 'B', status: 'completed' },
      { id: 3, date: '15/01/2022', customer: 'C', status: 'completed' }
    ]
  };

  assert.strictEqual(dates.toSortableKey('28/12/2021'), '2021-12-28');
  assert.strictEqual(dates.toSortableKey('2022-01-05'), '2022-01-05');

  var sorted = orders.list(db, {});
  assert.deepStrictEqual(
    sorted.map(function (o) { return o.id; }),
    [3, 2, 1]
  );

  var janOnly = orders.list(db, { from: '2022-01-01', to: '2022-01-10' });
  assert.deepStrictEqual(
    janOnly.map(function (o) { return o.id; }),
    [2]
  );
})();

console.log('dates tests passed');
