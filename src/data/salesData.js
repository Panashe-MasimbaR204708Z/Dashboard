/**
 * Synthetic sales data for Meridian Home Goods (Jan–Dec 2026).
 *
 * Uses a simple seeded LCG so the output is deterministic across reloads.
 * 500 orders spread across 12 months with realistic seasonal weighting:
 *   - Spring bump (Mar–Apr), summer dip (Jul), holiday spike (Nov–Dec).
 */

const CATEGORIES = [
  'Electronics',
  'Furniture',
  'Kitchenware',
  'Textiles',
  'Lighting',
  'Outdoor',
];

const PRODUCTS = {
  Electronics: [
    'Smart Speaker',
    'Desk Lamp Pro',
    'USB-C Hub',
    'Wireless Charger',
    'Smart Plug 4-Pack',
  ],
  Furniture: [
    'Linen Armchair',
    'Oak Side Table',
    'Modular Bookshelf',
    'TV Console',
    'Accent Stool',
  ],
  Kitchenware: [
    'Cast Iron Skillet',
    'Pour-Over Kit',
    'Ceramic Bowl Set',
    'Spice Rack',
    'Cutting Board',
  ],
  Textiles: [
    'Throw Blanket',
    'Linen Duvet',
    'Wool Runner Rug',
    'Velvet Cushion Set',
    'Blackout Curtains',
  ],
  Lighting: [
    'Edison Pendant',
    'Arc Floor Lamp',
    'Sconce Pair',
    'LED Strip Kit',
    'Candle Lantern',
  ],
  Outdoor: [
    'Teak Bench',
    'Garden Planter Set',
    'Solar Path Lights',
    'Hammock Chair',
    'Outdoor Rug',
  ],
};

const FIRST_NAMES = [
  'James', 'Olivia', 'Noah', 'Emma', 'Liam', 'Ava', 'William', 'Sophia',
  'Benjamin', 'Isabella', 'Lucas', 'Mia', 'Henry', 'Charlotte', 'Alexander',
  'Amelia', 'Mason', 'Harper', 'Ethan', 'Evelyn', 'Daniel', 'Luna', 'Logan',
  'Ella', 'Jackson', 'Scarlett', 'Sebastian', 'Grace', 'Jack', 'Chloe',
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller',
  'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Wilson', 'Anderson',
  'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson',
  'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker',
];

const STATUSES = ['Completed', 'Completed', 'Completed', 'Shipped', 'Shipped', 'Pending', 'Refunded'];

/** Minimal seeded LCG — good enough for mock data */
function makePrng(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

/** Monthly order weights (Jan–Dec) — drives seasonal pattern */
const MONTH_WEIGHTS = [0.07, 0.06, 0.09, 0.09, 0.08, 0.07, 0.05, 0.07, 0.08, 0.08, 0.13, 0.13];

function weightedMonthIndex(rand) {
  const r = rand();
  let acc = 0;
  for (let i = 0; i < MONTH_WEIGHTS.length; i++) {
    acc += MONTH_WEIGHTS[i];
    if (r < acc) return i;
  }
  return 11;
}

/** Category price ranges [min, max] */
const PRICE_RANGES = {
  Electronics: [19.99, 149.99],
  Furniture: [49.99, 599.99],
  Kitchenware: [12.99, 89.99],
  Textiles: [19.99, 189.99],
  Lighting: [24.99, 249.99],
  Outdoor: [29.99, 399.99],
};

function generateOrders(count = 500, seed = 42) {
  const rand = makePrng(seed);
  const orders = [];

  for (let i = 0; i < count; i++) {
    const monthIndex = weightedMonthIndex(rand);
    const year = 2026;
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const day = Math.floor(rand() * daysInMonth) + 1;
    const date = new Date(year, monthIndex, day);

    const category = CATEGORIES[Math.floor(rand() * CATEGORIES.length)];
    const products = PRODUCTS[category];
    const product = products[Math.floor(rand() * products.length)];

    const [minP, maxP] = PRICE_RANGES[category];
    const unitPrice = parseFloat((minP + rand() * (maxP - minP)).toFixed(2));
    const quantity = Math.floor(rand() * 4) + 1;
    const total = parseFloat((unitPrice * quantity).toFixed(2));

    const firstName = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)];
    const lastName = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
    const customer = `${firstName} ${lastName}`;

    const status = STATUSES[Math.floor(rand() * STATUSES.length)];

    orders.push({
      id: `ORD-${String(1000 + i).padStart(4, '0')}`,
      date: date.toISOString().split('T')[0],
      customer,
      category,
      product,
      quantity,
      unitPrice,
      total,
      status,
    });
  }

  // Sort ascending by date so the table default order makes sense
  orders.sort((a, b) => new Date(b.date) - new Date(a.date));

  return orders;
}

export const ORDERS = generateOrders();
export const CATEGORIES_LIST = CATEGORIES;
export const YEAR = 2026;
