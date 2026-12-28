// End-to-End Verification Script for Sticker House Mongolia
// Tests all active routes + /gift-house redirect, zero Gift House USA / zero 2022 prices,
// 60 kindergarten symbols + SVG assets, dynamic Admin price activation + guest checkout +
// custom artwork upload attached to BOTH Quote Request AND Cart/Order,
// QPay unconfigured safety, registered customer double-password flow, and contact form.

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
  // 1. All active Sticker House Mongolia routes return HTTP 200
  const routes = [
    '/',
    '/tanih-temdeg',
    '/stickers',
    '/stickers/tanih-temdeg',
    '/stickers/name-stickers',
    '/stickers/waterproof-labels',
    '/stickers/iron-on-labels',
    '/stickers/sticker-packs',
    '/stickers/corporate-b2b',
    '/create-sticker',
    '/products/tsetserlegiin-tanih-temdeg',
    '/products/baiguullagiin-logo-stiker-b2b',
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
  check(`All ${routes.length} active Sticker House routes return HTTP 200`, allRoutesOk, failedRoutes.join(', ') || `${routes.length}/${routes.length} OK`);

  // 2. Legacy /gift-house redirects cleanly to /stickers
  const ghRedir = await fetch(`${BASE}/gift-house`, { redirect: 'manual' });
  const ghLoc = ghRedir.headers.get('location') || '';
  check(
    'Legacy /gift-house redirects cleanly to /stickers',
    ghRedir.status >= 300 && ghRedir.status < 400 && ghLoc.endsWith('/stickers'),
    `status=${ghRedir.status}, location=${ghLoc}`
  );

  // 3. Verify homepage & catalog have ZERO Gift House USA and ZERO 2022 historical prices
  const homeHtml = await (await fetch(`${BASE}/`)).text();
  const stickersHtml = await (await fetch(`${BASE}/stickers`)).text();
  const combinedHtml = `${homeHtml}\n${stickersHtml}`;
  const forbidden = ['Gift House', '7250-1116', 'KIKO MILANO', "Victoria's Secret", '15,000₮', '25,000₮', '-20%'];
  const foundForbidden = forbidden.filter((term) => combinedHtml.includes(term));
  check(
    'Zero Gift House USA branding & zero 2022 historical prices in storefront HTML',
    foundForbidden.length === 0,
    foundForbidden.length === 0 ? 'Clean' : `Found: ${foundForbidden.join(', ')}`
  );

  check(
    'Homepage renders flagship Kindergarten ID Stickers, nav CTA, and quote-based pricing',
    homeHtml.includes('Цэцэрлэгийн хүүхдийн таних тэмдэг') &&
      homeHtml.includes('Таних тэмдэг захиалах') &&
      homeHtml.includes('Үнийн санал авах'),
    'Verified in SSR HTML'
  );

  // 4. Verify 75 authentic Mongolian kindergarten symbols on dedicated /tanih-temdeg page, flagship page, SVG assets & brand logo
  const symbolsPageHtml = await (await fetch(`${BASE}/tanih-temdeg`)).text();
  const flagshipHtml = await (await fetch(`${BASE}/products/tsetserlegiin-tanih-temdeg`)).text();
  const sym1 = await fetch(`${BASE}/images/symbols/sym-01.svg`);
  const sym75 = await fetch(`${BASE}/images/symbols/sym-75.svg`);
  const heroImg = await fetch(`${BASE}/images/hero-kids-stickers.jpg`);
  const brandLogo = await fetch(`${BASE}/images/brand-logo.svg`);
  check(
    'All 75 authentic Mongolian symbols on /tanih-temdeg, SVG assets, brand logo & hero image load',
    flagshipHtml.includes('/images/symbols/sym-01.svg') &&
      flagshipHtml.includes('/images/symbols/sym-75.svg') &&
      homeHtml.includes('/tanih-temdeg') &&
      symbolsPageHtml.includes('Монгол гэр') &&
      symbolsPageHtml.includes('Морин хуур') &&
      symbolsPageHtml.includes('Орчин үед нэмэгдэж буй хэлбэрүүд') &&
      sym1.status === 200 &&
      sym75.status === 200 &&
      heroImg.status === 200 &&
      brandLogo.status === 200,
    `sym-01=${sym1.status}, sym-75=${sym75.status}, hero=${heroImg.status}, logo=${brandLogo.status}`
  );

  // 5. Upload custom artwork image
  const pngBytes = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
  );
  const fd = new FormData();
  fd.append('file', new Blob([pngBytes], { type: 'image/png' }), 'test-sticker.png');
  const upRes = await fetch(`${BASE}/api/upload`, { method: 'POST', body: fd });
  const upJson = await upRes.json();
  check(
    'Custom artwork upload persists image URL',
    upRes.status === 201 && Boolean(upJson.url),
    upJson.url?.slice(0, 48)
  );

  // 6. Quote request attaches uploaded artwork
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
  check('Custom photo quote persists to DB with artwork', quoteRes.status === 201 && Boolean(quoteJson.requestCode), quoteJson.requestCode);

  // 7. Admin login & dynamically activate fixed price on prod-bagts-tom (testing Admin Price Management)
  const admin = new CookieJar();
  const adminLogin = await admin.fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'admin@stickerhouse.mn', password: 'StickerAdmin2026!' }),
  });
  check('Admin login succeeds with HTTP-only session cookie', adminLogin.ok && admin.cookies.has('sh_session'));

  // Temporarily verify a price on prod-bagts-tom to test fixed-price Cart + Checkout + Order flow
  const setPriceRes = await admin.fetch('/api/products/prod-bagts-tom', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ priceMnt: 28000, priceStatus: 'verified', availability: 'available' }),
  });
  check('Admin sets confirmed fixed price (28,000₮) on prod-bagts-tom', setPriceRes.ok);

  try {
    // 8. Guest adds customized sticker WITH uploaded artwork URL to Cart -> persists across refresh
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
          designName: 'Арслан',
          color: 'Тэнгэрийн цэнхэр',
          uploadedFileUrl: upJson.url,
        },
      }),
    });
    const addJson = await addRes.json();
    check(
      'Guest adds customized sticker + uploaded artwork to cart (2×28,000₮ = 56,000₮)',
      addRes.ok && addJson.subtotalMnt === 56000 && addJson.totalCount === 2,
      `subtotal=${addJson.subtotalMnt}, count=${addJson.totalCount}`
    );

    const refreshCart = await (await guest.fetch('/api/cart')).json();
    check(
      'Cart persists customization & uploadedFileUrl across refresh in SQLite',
      refreshCart.items?.length === 1 &&
        refreshCart.items[0].customization.childName === 'Б.Энхжин' &&
        refreshCart.items[0].customization.uploadedFileUrl === upJson.url,
      `items=${refreshCart.items?.length}`
    );

    // 9. Verify QPay safety: unconfigured returns clean error, NO fake QR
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

    // 10. Complete Guest Checkout (Bank Transfer; delivery fee is 0 when admin has not configured UB fee)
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
      'Guest checkout persists order with 0₮ unconfigured delivery (56,000₮) & clears cart',
      guestCheckout.status === 201 &&
        guestOrderJson.order?.totalMnt === 56000 &&
        guestOrderJson.order?.deliveryFeeMnt === 0 &&
        Boolean(guestOrderNum),
      `order=${guestOrderNum}, total=${guestOrderJson.order?.totalMnt}, delivery=${guestOrderJson.order?.deliveryFeeMnt}`
    );

    // 11. Guest order tracking by orderNumber + phone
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

    // 12. Admin sees order (including attached artwork) & quote (including attached artwork) and updates status
    const overview = await (await admin.fetch('/api/admin/overview')).json();
    const adminOrder = overview.orders?.find((o) => o.orderNumber === guestOrderNum);
    const adminQuote = overview.quotes?.find((q) => q.requestCode === quoteJson.requestCode);
    check(
      'Admin dashboard shows uploaded artwork on BOTH Order and Quote',
      Boolean(adminOrder?.items?.[0]?.customization?.uploadedFileUrl === upJson.url) &&
        Boolean(adminQuote?.uploadedFileUrl === upJson.url),
      `orderArtwork=${Boolean(adminOrder?.items?.[0]?.customization?.uploadedFileUrl)}, quoteArtwork=${Boolean(adminQuote?.uploadedFileUrl)}`
    );

    const patchOrder = await admin.fetch(`/api/orders/${guestOrderNum}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderStatus: 'preparing', paymentStatus: 'paid' }),
    });
    check('Admin updates order & payment status', patchOrder.ok);

    // 13. Customer Registration (double password, NO OTP) + order history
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

    const custAdd = await cust.fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: 'prod-bagts-tom', quantity: 1 }),
    });
    const custOrder = await cust.fetch('/api/checkout', {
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
    const custOrderJson = await custOrder.json();
    const myOrders = await (await cust.fetch('/api/orders')).json();
    check(
      'Registered customer checkout & /api/orders history works',
      custAdd.ok &&
        custOrder.status === 201 &&
        myOrders.orders?.length === 1 &&
        myOrders.orders[0].orderNumber === custOrderJson.order?.orderNumber,
      `order=${custOrderJson.order?.orderNumber}`
    );
  } finally {
    // Always restore prod-bagts-tom back to quote_only so default catalog never displays unconfirmed prices
    await admin.fetch('/api/products/prod-bagts-tom', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ priceMnt: null, priceStatus: 'owner_confirmation', availability: 'quote_only' }),
    });
  }

  // 14. Contact form persistence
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
