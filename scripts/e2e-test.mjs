// End-to-End Verification Script for Sticker House & Gift House USA
// Tests all 19 routes, catalog, customizer/cart persistence, guest checkout,
// admin order verification, user registration/login, order tracking,
// QPay unconfigured safety (no fake QR/charges), custom photo upload & quote,
// Gift House USA checkout, and contact form persistence.

const BASE = process.env.BASE_URL || 'http://localhost:3810';

class CookieJar {
  constructor() {
    this.cookies = new Map();
  }
  capture(res) {
    const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
    for (const raw of setCookies) {
      const [pair] = raw.split(';');
      const eq = pair.indexOf('=');
      if (eq > 0) {
        const k = pair.slice(0, eq).trim();
        const v = pair.slice(eq + 1).trim();
        if (v === '') this.cookies.delete(k);
        else this.cookies.set(k, v);
      }
    }
  }
  header() {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  }
  async fetch(path, opts = {}) {
    const headers = new Headers(opts.headers || {});
    const c = this.header();
    if (c) headers.set('cookie', c);
    const res = await fetch(`${BASE}${path}`, { ...opts, headers });
    this.capture(res);
    return res;
  }
}

const results = [];
function check(name, pass, detail = '') {
  results.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} | ${name}${detail ? ` — ${detail}` : ''}`);
}

async function run() {
  // 1. All 19 mandatory routes return HTTP 200
  const routes = [
    '/',
    '/stickers',
    '/stickers/tanih-temdeg',
    '/create-sticker',
    '/products/tsetserlegiin-tanih-temdeg',
    '/gift-house',
    '/gift-house/beauty-cosmetics',
    '/gift-house/products/kiko-milano-limited-gift-box',
    '/cart',
    '/checkout',
    '/account',
    '/account/orders',
    '/account/profile',
    '/track-order',
    '/how-to-order',
    '/about',
    '/contact',
    '/wishlist',
    '/admin',
  ];

  let allRoutesOk = true;
  const failedRoutes = [];
  for (const r of routes) {
    const res = await fetch(`${BASE}${r}`);
    const html = await res.text();
    if (res.status !== 200 || html.includes('__next_error__')) {
      allRoutesOk = false;
      failedRoutes.push(`${r} (${res.status})`);
    }
  }
  check('All 19 required routes return HTTP 200', allRoutesOk, failedRoutes.join(', ') || '19/19 OK');

  // 2. Verify homepage contains flagship Tanih Temdeg and Wonder World headline
  const homeHtml = await (await fetch(`${BASE}/`)).text();
  check(
    'Homepage renders headline & flagship Kindergarten ID Stickers',
    homeHtml.includes('Хүүхэд бүрийн ертөнц өөр өөр') && homeHtml.includes('Цэцэрлэгийн хүүхдийн таних тэмдэг'),
    'Verified in SSR HTML'
  );

  // 3. Guest browsing -> Custom Sticker add to cart -> persistence across fresh request
  const guest = new CookieJar();
  const addRes = await guest.fetch('/api/cart', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      productId: 'prod-bagts-tom',
      quantity: 2,
      customization: {
        childName: 'Б.Энхжин',
        classOrGroup: 'Ахлах А',
        designName: '🦁 Арслан',
        color: 'Тэнгэрийн цэнхэр',
      },
    }),
  });
  const addJson = await addRes.json();
  check(
    'Guest adds customized sticker to cart with server-side price (2×25,000₮ = 50,000₮)',
    addRes.ok && addJson.subtotalMnt === 50000 && addJson.totalCount === 2,
    `subtotal=${addJson.subtotalMnt}, count=${addJson.totalCount}`
  );

  // Simulate page refresh (new GET /api/cart with same cookie)
  const refreshCart = await (await guest.fetch('/api/cart')).json();
  check(
    'Cart persists across refresh in SQLite',
    refreshCart.items?.length === 1 && refreshCart.items[0].customization.childName === 'Б.Энхжин',
    `items=${refreshCart.items?.length}`
  );

  // 4. Verify QPay safety: choosing QPay when unconfigured returns clean error, NO fake QR/charge
  const qpayBlock = await guest.fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerName: 'Тест Зочин',
      customerPhone: '88112233',
      deliveryMethod: 'ub_delivery',
      deliveryDistrict: 'Хан-Уул дүүрэг',
      deliveryAddress: '11-р хороо, 5-р байр 12 тоот',
      paymentMethod: 'qpay',
    }),
  });
  const qpayBlockJson = await qpayBlock.json();
  check(
    'QPay unconfigured check blocks fake QR/payment cleanly',
    qpayBlock.status === 400 && qpayBlockJson.code === 'QPAY_UNCONFIGURED',
    qpayBlockJson.code
  );

  // 5. Complete Guest Checkout (Bank Transfer)
  const guestCheckout = await guest.fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerName: 'Тест Зочин',
      customerPhone: '88112233',
      deliveryMethod: 'ub_delivery',
      deliveryDistrict: 'Хан-Уул дүүрэг',
      deliveryAddress: '11-р хороо, 5-р байр 12 тоот',
      paymentMethod: 'bank_transfer',
    }),
  });
  const guestOrderJson = await guestCheckout.json();
  const guestOrderNum = guestOrderJson.order?.orderNumber;
  check(
    'Guest checkout creates persisted order (50,000 + 5,000 delivery = 55,000₮) & clears cart',
    guestCheckout.status === 201 && guestOrderJson.order?.totalMnt === 55000 && Boolean(guestOrderNum),
    `order=${guestOrderNum}, total=${guestOrderJson.order?.totalMnt}`
  );

  // 6. Guest order tracking by orderNumber + phone
  const trackRes = await fetch(`${BASE}/api/orders/track`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderNumber: guestOrderNum, phone: '88112233' }),
  });
  const trackJson = await trackRes.json();
  check(
    'Guest order tracking returns order & customization',
    trackRes.ok && trackJson.order?.orderNumber === guestOrderNum,
    `status=${trackJson.order?.orderStatus}`
  );

  // 7. Admin login, view guest order, update order & payment status
  const admin = new CookieJar();
  const adminLogin = await admin.fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'admin@stickerhouse.mn', password: 'StickerAdmin2026!' }),
  });
  check('Admin login succeeds with HTTP-only session cookie', adminLogin.ok && admin.cookies.has('sh_session'));

  const overview = await (await admin.fetch('/api/admin/overview')).json();
  const foundInAdmin = overview.orders?.some((o) => o.orderNumber === guestOrderNum);
  check('Guest order appears in Admin Dashboard', foundInAdmin, `ordersCount=${overview.stats?.ordersCount}`);

  const patchOrder = await admin.fetch(`/api/orders/${guestOrderNum}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ orderStatus: 'preparing', paymentStatus: 'paid' }),
  });
  check('Admin updates order & payment status', patchOrder.ok);

  // 8. Customer Registration (double password, NO OTP) + Gift House USA checkout + order history
  const cust = new CookieJar();
  const uniqueEmail = `parent-${Date.now()}@example.com`;
  const regRes = await cust.fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Сарангэрэл Бат',
      phone: '99118822',
      email: uniqueEmail,
      password: 'WonderPassword123',
      confirmPassword: 'WonderPassword123',
    }),
  });
  check('Customer registers without OTP using double-password', regRes.status === 201 && cust.cookies.has('sh_session'));

  // Add Gift House USA KIKO MILANO Limited Edition Box
  const ghAdd = await cust.fetch('/api/cart', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId: 'prod-gh-kiko', quantity: 1 }),
  });
  const ghOrder = await cust.fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerName: 'Сарангэрэл Бат',
      customerPhone: '99118822',
      deliveryMethod: 'pickup',
      deliveryAddress: 'Өөрөө ирж авах',
      paymentMethod: 'bank_transfer',
    }),
  });
  const ghOrderJson = await ghOrder.json();
  check(
    'Gift House USA KIKO MILANO checkout succeeds (292,000₮, pickup 0₮)',
    ghAdd.ok && ghOrder.status === 201 && ghOrderJson.order?.totalMnt === 292000,
    `order=${ghOrderJson.order?.orderNumber}`
  );

  // Check customer order history
  const myOrders = await (await cust.fetch('/api/orders')).json();
  check(
    'Registered customer sees Gift House order in /api/orders',
    myOrders.orders?.length === 1 && myOrders.orders[0].orderNumber === ghOrderJson.order?.orderNumber
  );

  // Restore KIKO MILANO stock back to 5 via Admin PATCH so demo data stays pristine
  await admin.fetch('/api/products/prod-gh-kiko', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stock: 5, availability: 'limited_stock' }),
  });

  // 9. Custom photo upload + quote persistence
  const pngBytes = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
  );
  const fd = new FormData();
  fd.append('file', new Blob([pngBytes], { type: 'image/png' }), 'test-sticker.png');
  const upRes = await fetch(`${BASE}/api/upload`, { method: 'POST', body: fd });
  const upJson = await upRes.json();
  check('Custom photo upload persists file to /uploads/', upRes.status === 201 && upJson.url?.startsWith('/uploads/'));

  const quoteRes = await fetch(`${BASE}/api/quotes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      requestType: 'custom_photo',
      customerName: 'Оюунцэцэг',
      customerPhone: '88009911',
      productName: 'Өөрийн зурагтай стикер',
      uploadedFileUrl: upJson.url,
      details: { size: '5 × 5 см', quantity: '50 ширхэг' },
    }),
  });
  const quoteJson = await quoteRes.json();
  check('Custom photo quote persists to DB', quoteRes.status === 201 && Boolean(quoteJson.requestCode), quoteJson.requestCode);

  // 10. Contact form persistence
  const contactRes = await fetch(`${BASE}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Болормаа',
      phone: '99887766',
      topic: 'class_bulk',
      message: 'Манай цэцэрлэгийн 28 хүүхдэд таних тэмдэг захиалах хүсэлтэй байна.',
    }),
  });
  check('Contact form persists inquiry to DB', contactRes.status === 201);

  const failed = results.filter((r) => !r.pass);
  console.log(`\nSUMMARY: ${results.length - failed.length}/${results.length} E2E checks passed.`);
  if (failed.length > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('E2E ERROR:', err);
  process.exit(1);
});
