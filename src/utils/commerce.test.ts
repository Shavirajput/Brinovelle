import test from 'node:test';
import assert from 'node:assert/strict';
import { MARKETS, PRODUCTS } from '../data/catalog';
import {
  addOrIncrementCartItem,
  calculateCartTotals,
  convertPrice,
  filterAndSortProducts,
  formatLineItemTotal,
  formatMoney,
  parseStoredCartItems,
  parseStoredMarketCode,
  updateCartItemQuantity,
  validateContactEnquiry,
  validateNewsletterInput,
} from './commerce';

test('formatMoney converts GBP across UK, US, and EU markets', () => {
  assert.equal(formatMoney(100, MARKETS.UK), '£100');
  assert.equal(formatMoney(100, MARKETS.US), '$128');
  assert.equal(formatMoney(100, MARKETS.EU), '€118');
});

test('cart operations add, increment, decrement, and remove items cleanly', () => {
  const sample = {
    productId: 'brv-001',
    handle: 'marylebone-double-breasted-blazer',
    title: 'Marylebone Double-Breasted Blazer',
    priceGbp: 220,
    colourName: 'Ink Black',
    colourHex: '#191719',
    size: 'M' as const,
    image: '/test.jpg',
    imageAlt: 'Blazer',
  };

  let items = addOrIncrementCartItem([], sample, 1);
  assert.equal(items.length, 1);
  assert.equal(items[0].quantity, 1);

  items = addOrIncrementCartItem(items, sample, 1);
  assert.equal(items.length, 1);
  assert.equal(items[0].quantity, 2);

  // Different variant creates distinct line item
  items = addOrIncrementCartItem(items, { ...sample, colourName: 'Oxblood', colourHex: '#5A1F2B' }, 1);
  assert.equal(items.length, 2);

  items = updateCartItemQuantity(items, items[0].key, 3);
  assert.equal(items[0].quantity, 3);

  items = updateCartItemQuantity(items, items[0].key, 0);
  assert.equal(items.length, 1);
});

test('calculateCartTotals computes shipping threshold and exact market-consistent totals across UK, US, and EU', () => {
  const mixedCart = [
    {
      key: 'k1',
      productId: 'brv-001',
      handle: 'marylebone-double-breasted-blazer',
      title: 'Marylebone Double-Breasted Blazer',
      priceGbp: 220,
      colourName: 'Ink Black',
      colourHex: '#191719',
      size: 'M' as const,
      quantity: 1,
      image: '/a.jpg',
      imageAlt: 'Blazer',
    },
    {
      key: 'k2',
      productId: 'brv-003',
      handle: 'bloomsbury-merino-crewneck',
      title: 'Bloomsbury Fine Merino Crewneck',
      priceGbp: 95,
      colourName: 'Warm Stone',
      colourHex: '#B8AA9D',
      size: 'S' as const,
      quantity: 1,
      image: '/b.jpg',
      imageAlt: 'Knit',
    },
  ];

  // Verify no rounding drift between visible line totals and subtotal in US & EU markets
  for (const market of [MARKETS.UK, MARKETS.US, MARKETS.EU]) {
    const totals = calculateCartTotals(mixedCart, market);
    const sumOfDisplayedLines = mixedCart.reduce(
      (sum, item) => sum + convertPrice(item.priceGbp, market) * item.quantity,
      0
    );
    assert.equal(totals.subtotalMarket, sumOfDisplayedLines);
    assert.equal(totals.totalMarket, totals.subtotalMarket + totals.shippingMarket);
    assert.equal(totals.qualifiesForFreeShipping, true);
    assert.equal(totals.shippingMarket, 0);
  }

  // Below threshold check for US market ($122 vs $282 threshold)
  const lowUs = calculateCartTotals([mixedCart[1]], MARKETS.US);
  assert.equal(lowUs.subtotalMarket, 122);
  assert.equal(formatLineItemTotal(95, 2, MARKETS.US), '$244');
  assert.equal(lowUs.qualifiesForFreeShipping, false);
  assert.equal(lowUs.shippingMarket, convertPrice(MARKETS.US.standardShippingGbp, MARKETS.US));
  assert.equal(lowUs.totalMarket, lowUs.subtotalMarket + lowUs.shippingMarket);
  assert.equal(
    lowUs.freeShippingRemainingMarket,
    lowUs.freeShippingThresholdMarket - lowUs.subtotalMarket
  );

  // Empty cart check
  const empty = calculateCartTotals([], MARKETS.EU);
  assert.equal(empty.itemCount, 0);
  assert.equal(empty.totalMarket, 0);
  assert.equal(empty.shippingMarket, 0);
});

test('filterAndSortProducts filters by collection, colour, size, stock, search query, and sorts both directions', () => {
  const tailoring = filterAndSortProducts(PRODUCTS, {
    collection: 'modern-tailoring',
    sort: 'price-asc',
  });
  assert.equal(tailoring.length, 2);
  assert.ok(tailoring[0].priceGbp <= tailoring[1].priceGbp);

  const descending = filterAndSortProducts(PRODUCTS, {
    sort: 'price-desc',
  });
  assert.equal(descending[0].priceGbp, 280);
  assert.equal(descending[descending.length - 1].priceGbp, 65);

  const colourFiltered = filterAndSortProducts(PRODUCTS, {
    colour: 'Muted Rose',
  });
  assert.equal(colourFiltered.length, 2);
  assert.ok(colourFiltered.every((p) => p.colours.some((c) => c.name === 'Muted Rose')));

  const emptyCombination = filterAndSortProducts(PRODUCTS, {
    collection: 'outer-layers',
    colour: 'Muted Rose',
  });
  assert.equal(emptyCombination.length, 0);

  const oxbloodResults = filterAndSortProducts(PRODUCTS, {
    query: 'oxblood',
  });
  assert.equal(oxbloodResults.length, 6);

  const xlInStock = filterAndSortProducts(PRODUCTS, {
    size: 'XL',
    inStockOnly: true,
  });
  assert.ok(xlInStock.every((p) => p.sizes.find((s) => s.size === 'XL')?.inStock));
});

test('storage hydration helpers recover safely from malformed or tampered localStorage payloads', () => {
  assert.equal(parseStoredMarketCode('US'), 'US');
  assert.equal(parseStoredMarketCode('EU'), 'EU');
  assert.equal(parseStoredMarketCode('INVALID'), 'UK');
  assert.equal(parseStoredMarketCode(null), 'UK');

  assert.deepEqual(parseStoredCartItems(null), []);
  assert.deepEqual(parseStoredCartItems('{broken-json'), []);
  assert.deepEqual(parseStoredCartItems('{"not":"an-array"}'), []);

  const mixedPayload = JSON.stringify([
    {
      key: 'brv-001__ink-black__M',
      productId: 'brv-001',
      handle: 'marylebone-double-breasted-blazer',
      title: 'Marylebone Double-Breasted Blazer',
      priceGbp: 220,
      colourName: 'Ink Black',
      colourHex: '#191719',
      size: 'M',
      quantity: 2,
      image: '/img.jpg',
      imageAlt: 'Blazer',
    },
    {
      key: 'bad-size',
      productId: 'brv-001',
      handle: 'marylebone-double-breasted-blazer',
      title: 'Bad',
      priceGbp: 220,
      colourName: 'Ink Black',
      colourHex: '#191719',
      size: 'XXXL',
      quantity: 1,
      image: '/img.jpg',
      imageAlt: 'Bad',
    },
    {
      key: 'negative-qty',
      productId: 'brv-001',
      handle: 'marylebone-double-breasted-blazer',
      title: 'Bad Qty',
      priceGbp: 220,
      colourName: 'Ink Black',
      colourHex: '#191719',
      size: 'S',
      quantity: -1,
      image: '/img.jpg',
      imageAlt: 'Bad Qty',
    },
  ]);

  const hydrated = parseStoredCartItems(mixedPayload);
  assert.equal(hydrated.length, 1);
  assert.equal(hydrated[0].key, 'brv-001__ink-black__M');
  assert.equal(hydrated[0].quantity, 2);
});

test('validateNewsletterInput enforces email validity and explicit opt-in consent', () => {
  const empty = validateNewsletterInput('', false);
  assert.equal(empty.valid, false);
  assert.ok(empty.emailError);
  assert.ok(empty.consentError);

  const badEmail = validateNewsletterInput('not-an-email', true);
  assert.equal(badEmail.valid, false);
  assert.ok(badEmail.emailError);
  assert.equal(badEmail.consentError, undefined);

  const noConsent = validateNewsletterInput('client@example.com', false);
  assert.equal(noConsent.valid, false);
  assert.equal(noConsent.emailError, undefined);
  assert.ok(noConsent.consentError);

  const valid = validateNewsletterInput('client@example.com', true);
  assert.equal(valid.valid, true);
});

test('validateContactEnquiry validates required fields, email format, and message length', () => {
  const empty = validateContactEnquiry({ name: '', email: '', topic: '', message: '' });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.name);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.topic);
  assert.ok(empty.errors.message);

  const partial = validateContactEnquiry({
    name: 'A',
    email: 'invalid-email',
    topic: 'Sizing & Fit Advice',
    message: 'Too short',
  });
  assert.equal(partial.valid, false);
  assert.ok(partial.errors.name);
  assert.ok(partial.errors.email);
  assert.equal(partial.errors.topic, undefined);
  assert.ok(partial.errors.message);

  const ok = validateContactEnquiry({
    name: 'Clara Holloway',
    email: 'clara@example.com',
    topic: 'Sizing & Fit Advice',
    message: 'Could you confirm sleeve length on the Marylebone Blazer in size S?',
  });
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});
});
