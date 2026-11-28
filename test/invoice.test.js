'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function makeOrder(id, items, coupon) {
  return {
    id: id,
    coupon: coupon || '',
    items: items
  };
}

function item(name, price, qty, hsn, gstRate) {
  return {
    name: name,
    sku: name.toUpperCase().replace(/ /g, '-'),
    price: price,
    qty: qty,
    hsn: hsn,
    gstRate: gstRate
  };
}

test('CURRENT BEHAVIOUR: #1001 invoice uses mixed 5% and 12% item rates with no coupon', function () {
  var items = [
    item('Rice', 640, 1, '1006', 5),
    item('Ghee', 450, 1, '0405', 12)
  ];
  var order = makeOrder(1001, items, '');
  var figures = invoice.computeInvoiceFigures(order);
  var billed = pricing.computeTotals(items, '');

  assert.deepEqual({
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total,
    rates: figures.rows.map(function (row) { return row.gstPercent; }),
    lineTaxes: figures.rows.map(function (row) { return row.lineTax; })
  }, {
    subtotal: 1090,
    discount: 0,
    tax: 86,
    cgst: 43,
    sgst: 43,
    total: 1176,
    rates: [5, 12],
    lineTaxes: [32, 54]
  });
  assert.equal(billed.tax, 86);
  assert.equal(billed.total, 1176);
});

test('invoice applies #1002 SAVE10 discount before tax', function () {
  var items = [item('Rice', 640, 1, '1006', 5)];
  var order = makeOrder(1002, items, 'SAVE10');
  var figures = invoice.computeInvoiceFigures(order);
  var billed = pricing.computeTotals(items, 'SAVE10');

  assert.deepEqual({
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total
  }, {
    subtotal: 640,
    discount: 64,
    tax: 28.8,
    cgst: 14.4,
    sgst: 14.4,
    total: 604.8
  });
  assert.equal(figures.discount, billed.discount);
  assert.equal(figures.tax, billed.tax);
  assert.equal(figures.total, billed.total);
});

test('invoice applies #1004 SAVE10 ₹150 cap on ₹2,240 before tax', function () {
  var items = [item('Groundnut Oil', 1120, 2, '1508', 5)];
  var order = makeOrder(1004, items, 'SAVE10');
  var figures = invoice.computeInvoiceFigures(order);
  var billed = pricing.computeTotals(items, 'SAVE10');

  assert.deepEqual({
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total
  }, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5
  });
  assert.equal(figures.discount, billed.discount);
  assert.equal(figures.tax, billed.tax);
  assert.equal(figures.total, billed.total);
});

test('CURRENT BEHAVIOUR: #1008 all-18% items with no coupon match pricing', function () {
  var items = [
    item('Tea', 140, 1, '0902', 18),
    item('Coffee', 360, 1, '0901', 18)
  ];
  var order = makeOrder(1008, items, '');
  var figures = invoice.computeInvoiceFigures(order);
  var billed = pricing.computeTotals(items, '');

  assert.deepEqual({
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total,
    rates: figures.rows.map(function (row) { return row.gstPercent; })
  }, {
    subtotal: 500,
    discount: 0,
    tax: 90,
    cgst: 45,
    sgst: 45,
    total: 590,
    rates: [18, 18]
  });
  assert.equal(billed.tax, 90);
  assert.equal(billed.total, 590);
});

test('invoice matches checkout HSN slabs and capped coupon before tax', function () {
  var items = [
    item('Rice', 640, 1, '1006', 5),
    item('Ghee', 1600, 1, '0405', 12)
  ];
  var order = makeOrder(1010, items, 'SAVE10');
  var figures = invoice.computeInvoiceFigures(order);
  var billed = pricing.computeTotals(items, 'SAVE10');

  assert.deepEqual({
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total
  }, {
    subtotal: billed.subtotal,
    discount: billed.discount,
    tax: billed.tax,
    cgst: billed.cgst,
    sgst: billed.sgst,
    total: billed.total
  });
  assert.deepEqual(figures.rows.map(function (row) {
    return { gstPercent: row.gstPercent, lineTax: row.lineTax };
  }), billed.lines.map(function (line) {
    return { gstPercent: line.gstPercent, lineTax: line.tax };
  }));
  assert.equal(figures.discount, 150);
});
