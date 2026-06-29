const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const { formatSar, calculateDiscountPercent } = require("../lib/money.ts");
const {
  FREE_DELIVERY_THRESHOLD_HALALAS,
  STANDARD_DELIVERY_FEE_HALALAS,
  calculateDeliveryFeeHalalas,
} = require("../lib/delivery.ts");
const {
  SAUDI_VAT_RATE_BPS,
  calculateOrderTotalHalalas,
  calculateVatHalalas,
} = require("../lib/pricing.ts");
const { validateCheckoutInput } = require("../lib/checkout/validation.ts");
const {
  validateAddressForm,
  validateProfileForm,
} = require("../lib/customer/validation.ts");
const {
  getSafeInternalPath,
  getSafeRoleRedirectPath,
} = require("../lib/auth/redirects.ts");
const {
  validateProductImageFile,
} = require("../lib/media/product-image-files.ts");
const {
  validateProductReviewForm,
} = require("../lib/products/review-validation.ts");
const {
  buildStorefrontProductsHref,
  normalizeStorefrontSearch,
  parseStorefrontProductSort,
} = require("../lib/products/storefront-filters.ts");
const {
  checkRateLimit,
  resetRateLimitForTests,
} = require("../lib/security/rate-limit.ts");
const {
  parseTurnstileVerificationResponse,
} = require("../lib/security/turnstile.ts");

const root = path.resolve(__dirname, "..");

test("formats SAR from integer halalas without floating point money", () => {
  assert.equal(formatSar(0), "SAR 0");
  assert.equal(formatSar(9900), "SAR 99");
  assert.equal(formatSar(123456), "SAR 1,234.56");
  assert.equal(formatSar(-1250), "-SAR 12.50");
});

test("calculates discount percentages from integer prices", () => {
  assert.equal(calculateDiscountPercent(24900, 31900), 22);
  assert.equal(calculateDiscountPercent(10000, 10000), null);
  assert.equal(calculateDiscountPercent(12000, 10000), null);
  assert.equal(calculateDiscountPercent(12000), null);
});

test("calculates Saudi VAT and totals in halalas", () => {
  assert.equal(SAUDI_VAT_RATE_BPS, 1500);
  assert.equal(calculateVatHalalas(10000), 1500);
  assert.equal(calculateVatHalalas(333), 50);
  assert.equal(calculateVatHalalas(10000, 500), 500);
  assert.equal(
    calculateOrderTotalHalalas({
      subtotalHalalas: 10000,
      vatHalalas: 1500,
      shippingHalalas: 2500,
    }),
    14000,
  );
});

test("calculates COD delivery fees in halalas", () => {
  assert.equal(STANDARD_DELIVERY_FEE_HALALAS, 2500);
  assert.equal(FREE_DELIVERY_THRESHOLD_HALALAS, 25000);
  assert.equal(calculateDeliveryFeeHalalas(0), 0);
  assert.equal(calculateDeliveryFeeHalalas(1), 2500);
  assert.equal(calculateDeliveryFeeHalalas(24999), 2500);
  assert.equal(calculateDeliveryFeeHalalas(25000), 0);
  assert.equal(calculateDeliveryFeeHalalas(30000), 0);
  assert.throws(() => calculateDeliveryFeeHalalas(-1), /subtotalHalalas/);
});

test("calculates order totals with COD delivery fee", () => {
  const subtotalHalalas = 18000;
  const vatHalalas = calculateVatHalalas(subtotalHalalas);
  const shippingHalalas = calculateDeliveryFeeHalalas(subtotalHalalas);

  assert.equal(shippingHalalas, 2500);
  assert.equal(
    calculateOrderTotalHalalas({
      subtotalHalalas,
      vatHalalas,
      shippingHalalas,
    }),
    23200,
  );
});

test("rejects invalid money and VAT inputs", () => {
  assert.throws(() => calculateVatHalalas(10.5), /subtotalHalalas/);
  assert.throws(() => calculateVatHalalas(-1), /subtotalHalalas/);
  assert.throws(() => calculateVatHalalas(1000, 10001), /vatRateBps/);
  assert.throws(
    () =>
      calculateOrderTotalHalalas({
        subtotalHalalas: 1000,
        vatHalalas: 150,
        shippingHalalas: -1,
      }),
    /shippingHalalas/,
  );
});

test("validates checkout input and normalizes duplicate cart items", () => {
  const result = validateCheckoutInput({
    idempotencyKey: "checkout-key-123456",
    customerName: "  Nora Ahmed  ",
    customerPhone: "0551234567",
    deliveryAddress: "King Fahd Road, Riyadh",
    cityRegion: "Riyadh",
    notes: "  Call before delivery  ",
    items: [
      { productId: " linen-abaya-black ", quantity: 1 },
      { productId: "linen-abaya-black", quantity: 3 },
      { productId: "woven-tote-sand", quantity: 150 },
      { productId: "", quantity: 1 },
      { productId: "ignored", quantity: 0 },
    ],
  });

  assert.equal(result.success, true);

  if (result.success) {
    assert.equal(result.data.customerName, "Nora Ahmed");
    assert.equal(result.data.notes, "Call before delivery");
    assert.deepEqual(result.data.items, [
      { productId: "linen-abaya-black", quantity: 4 },
      { productId: "woven-tote-sand", quantity: 99 },
    ]);
  }
});

test("returns field errors for invalid checkout input", () => {
  const result = validateCheckoutInput({
    idempotencyKey: "short",
    customerName: "A",
    customerPhone: "0412345678",
    deliveryAddress: "Riyadh",
    cityRegion: "",
    items: [],
  });

  assert.equal(result.success, false);

  if (!result.success) {
    assert.deepEqual(Object.keys(result.errors).sort(), [
      "cityRegion",
      "customerName",
      "customerPhone",
      "deliveryAddress",
      "idempotencyKey",
      "items",
    ]);
  }
});

test("COD placement migration reserves inventory and uses product VAT rates", () => {
  const migration = readMigration(
    "supabase/migrations/20260606110000_use_product_vat_rate_in_cod_totals.sql",
  );

  assert.match(
    migration,
    /v_vat := v_vat \+ round\(\(v_product\.price_halalas \* v_quantity\) \* v_product\.vat_rate_bps::numeric \/ 10000\)::integer;/,
  );
  assert.match(
    migration,
    /set reserved_quantity = reserved_quantity \+ v_quantity/,
  );
  assert.match(migration, /'reservation'/);
  assert.match(migration, /grant execute on function public\.place_cod_order/);
});

test("COD delivery fee migration stores server calculated shipping", () => {
  const migration = readMigration(
    "supabase/migrations/20260611103203_add_cod_delivery_fee_rules.sql",
  );

  assert.match(migration, /v_shipping := case/);
  assert.match(migration, /when v_subtotal >= 25000 then 0/);
  assert.match(migration, /else 2500/);
  assert.match(migration, /v_total := v_subtotal \+ v_vat \+ v_shipping;/);
  assert.match(migration, /'shippingHalalas', v_shipping/);
});

test("admin status transition migration enforces order flow and releases inventory on cancellation", () => {
  const migration = readMigration(
    "supabase/migrations/20260605224500_add_admin_order_status_transition_rpc.sql",
  );

  assert.match(migration, /Only pending orders can be confirmed/);
  assert.match(migration, /Only confirmed orders can be sent out for delivery/);
  assert.match(migration, /Only out for delivery orders can be delivered/);
  assert.match(migration, /Finalized orders cannot be changed/);
  assert.match(
    migration,
    /set reserved_quantity = greatest\(reserved_quantity - v_item\.quantity, 0\)/,
  );
  assert.match(migration, /'release'/);
});

test("admin inventory adjustment migration updates stock and writes an audit movement", () => {
  const migration = readMigration(
    "supabase/migrations/20260606123000_add_admin_inventory_adjustment_rpc.sql",
  );

  assert.match(migration, /create or replace function public\.adjust_product_inventory/);
  assert.match(migration, /for update/);
  assert.match(
    migration,
    /target_stock_on_hand < v_inventory\.reserved_quantity/,
  );
  assert.match(migration, /set stock_on_hand = target_stock_on_hand/);
  assert.match(migration, /'adjustment'/);
  assert.match(
    migration,
    /grant execute on function public\.adjust_product_inventory/,
  );
});

test("role based auth migration creates customer profiles and restricts role updates", () => {
  const migration = readMigration(
    "supabase/migrations/20260606133000_add_role_based_profiles.sql",
  );

  assert.match(migration, /create type public\.app_role as enum/);
  assert.match(migration, /'customer'/);
  assert.match(migration, /'admin'/);
  assert.match(migration, /create table public\.profiles/);
  assert.match(migration, /role public\.app_role not null default 'customer'/);
  assert.match(migration, /grant update \(full_name\) on table public\.profiles to authenticated/);
  assert.match(migration, /after insert on auth\.users/);
  assert.match(migration, /execute function public\.handle_new_auth_user/);
});

test("admin role migration permits admin users to manage protected tables", () => {
  const migration = readMigration(
    "supabase/migrations/20260606143000_add_admin_role_rls_policies.sql",
  );

  assert.match(migration, /create or replace function public\.current_user_is_admin/);
  assert.match(migration, /role = 'admin'/);
  assert.match(migration, /grant select, insert, update, delete on table public\.orders to authenticated/);
  assert.match(migration, /create policy "Admins can manage orders"/);
  assert.match(migration, /create policy "Admins can manage inventory items"/);
  assert.match(migration, /grant execute on function public\.transition_cod_order_status/);
  assert.match(migration, /grant execute on function public\.adjust_product_inventory/);
});

test("admin role RPCs run as invoker so RLS enforces admin access", () => {
  const migration = readMigration(
    "supabase/migrations/20260606144500_use_invoker_for_admin_role_functions.sql",
  );

  assert.match(migration, /security invoker/);
  assert.match(migration, /revoke execute on function public\.current_user_is_admin\(\) from public, anon/);
  assert.match(migration, /grant execute on function public\.transition_cod_order_status/);
  assert.match(migration, /to authenticated, service_role/);
  assert.match(migration, /grant execute on function public\.adjust_product_inventory/);
});

test("catalog RLS migration consolidates overlapping advisor policies", () => {
  const migration = readMigration(
    "supabase/migrations/20260608110000_consolidate_rls_policies.sql",
  );

  assert.match(
    migration,
    /drop policy if exists "No public access to orders" on public\.orders;/,
  );
  assert.match(migration, /to anon\s+using \(is_active = true\);/);
  assert.match(
    migration,
    /to authenticated\s+using \(is_active = true or public\.current_user_is_admin\(\)\);/,
  );
  assert.match(migration, /"Admins can insert products"/);
  assert.match(migration, /"Admins can update product images"/);
  assert.doesNotMatch(migration, /for all/);
});

test("role based login redirects to safe dashboards", () => {
  assert.equal(getSafeRoleRedirectPath("admin"), "/admin");
  assert.equal(getSafeRoleRedirectPath("customer"), "/account");
  assert.equal(
    getSafeRoleRedirectPath("admin", "/admin/products"),
    "/admin/products",
  );
  assert.equal(getSafeRoleRedirectPath("admin", "/account"), "/admin");
  assert.equal(
    getSafeRoleRedirectPath("admin", "/account/orders"),
    "/admin",
  );
  assert.equal(
    getSafeRoleRedirectPath("customer", "/admin/orders"),
    "/account",
  );
  assert.equal(getSafeRoleRedirectPath("admin", "/login"), "/admin");
  assert.equal(getSafeRoleRedirectPath("customer", "/login"), "/account");
  assert.equal(getSafeRoleRedirectPath("customer", "/checkout"), "/checkout");
  assert.equal(
    getSafeRoleRedirectPath("customer", "/account/orders"),
    "/account/orders",
  );
  assert.equal(
    getSafeRoleRedirectPath("customer", "/order-confirmation?order=COD-123"),
    "/order-confirmation?order=COD-123",
  );
  assert.equal(getSafeInternalPath("https://example.com"), undefined);
  assert.equal(getSafeInternalPath("//example.com"), undefined);
});

test("validates customer profile and address forms", () => {
  const profileForm = new FormData();
  profileForm.set("fullName", "  Nora Ahmed  ");
  profileForm.set("phone", "0551234567");

  const profileResult = validateProfileForm(profileForm);

  assert.equal(profileResult.success, true);

  if (profileResult.success) {
    assert.equal(profileResult.data.fullName, "Nora Ahmed");
    assert.equal(profileResult.data.phone, "0551234567");
  }

  const addressForm = new FormData();
  addressForm.set("label", "Home");
  addressForm.set("recipientName", "Nora Ahmed");
  addressForm.set("phone", "0551234567");
  addressForm.set("cityRegion", "Riyadh");
  addressForm.set("deliveryAddress", "King Fahd Road, Riyadh");
  addressForm.set("notes", "  Call before delivery  ");
  addressForm.set("isDefault", "on");

  const addressResult = validateAddressForm(addressForm);

  assert.equal(addressResult.success, true);

  if (addressResult.success) {
    assert.equal(addressResult.data.notes, "Call before delivery");
    assert.equal(addressResult.data.isDefault, true);
  }
});

test("rejects invalid customer dashboard forms", () => {
  const profileForm = new FormData();
  profileForm.set("fullName", "A");
  profileForm.set("phone", "0412345678");

  const profileResult = validateProfileForm(profileForm);

  assert.equal(profileResult.success, false);

  if (!profileResult.success) {
    assert.deepEqual(Object.keys(profileResult.errors).sort(), [
      "fullName",
      "phone",
    ]);
  }

  const addressForm = new FormData();
  addressForm.set("label", "H");
  addressForm.set("recipientName", "");
  addressForm.set("phone", "0412345678");
  addressForm.set("cityRegion", "");
  addressForm.set("deliveryAddress", "Short");

  const addressResult = validateAddressForm(addressForm);

  assert.equal(addressResult.success, false);

  if (!addressResult.success) {
    assert.deepEqual(Object.keys(addressResult.errors).sort(), [
      "cityRegion",
      "deliveryAddress",
      "label",
      "phone",
      "recipientName",
    ]);
  }
});

test("validates admin product image files", () => {
  const validFile = new File(["image-bytes"], "product.webp", {
    type: "image/webp",
  });

  assert.doesNotThrow(() => validateProductImageFile(validFile));

  const unsupportedFile = new File(["image-bytes"], "product.gif", {
    type: "image/gif",
  });

  assert.throws(
    () => validateProductImageFile(unsupportedFile),
    /JPEG, PNG, WebP, or AVIF/,
  );

  const oversizedFile = new File(
    [new Uint8Array((5 * 1024 * 1024) + 1)],
    "product.jpg",
    { type: "image/jpeg" },
  );

  assert.throws(
    () => validateProductImageFile(oversizedFile),
    /5 MB or smaller/,
  );
});

test("validates customer product review forms", () => {
  const validForm = new FormData();
  validForm.set("rating", "5");
  validForm.set("title", "  Excellent quality  ");
  validForm.set("body", "  Packaging and fit were both strong.  ");

  const validResult = validateProductReviewForm(validForm);

  assert.equal(validResult.success, true);

  if (validResult.success) {
    assert.equal(validResult.data.rating, 5);
    assert.equal(validResult.data.title, "Excellent quality");
    assert.equal(validResult.data.body, "Packaging and fit were both strong.");
  }

  const invalidForm = new FormData();
  invalidForm.set("rating", "6");
  invalidForm.set("title", "A");

  assert.deepEqual(validateProductReviewForm(invalidForm), {
    success: false,
    error: "Choose a rating from 1 to 5 stars.",
  });
});

test("normalizes storefront product search and sort inputs", () => {
  assert.equal(normalizeStorefrontSearch("  luxury   watch  "), "luxury watch");
  assert.equal(normalizeStorefrontSearch(" ".repeat(4)), "");
  assert.equal(normalizeStorefrontSearch("a".repeat(120)).length, 80);
  assert.equal(parseStorefrontProductSort("price_asc"), "price_asc");
  assert.equal(parseStorefrontProductSort("unknown"), "newest");
  assert.equal(parseStorefrontProductSort(undefined), "newest");
});

test("builds storefront product URLs with stable filter params", () => {
  assert.equal(buildStorefrontProductsHref({}), "/products");
  assert.equal(
    buildStorefrontProductsHref({
      category: "watches",
      query: " luxury watch ",
      sort: "price_desc",
      page: 2,
    }),
    "/products?category=watches&q=luxury+watch&sort=price_desc&page=2",
  );
  assert.equal(
    buildStorefrontProductsHref({
      query: "perfume",
      sort: "newest",
      page: 1,
    }),
    "/products?q=perfume",
  );
});

test("rate limiter blocks repeated requests per subject and client IP", () => {
  resetRateLimitForTests();

  const request = new Request("https://saha.test/api/checkout", {
    headers: {
      "x-forwarded-for": "203.0.113.10",
    },
  });
  const rule = {
    name: "test-checkout",
    maxAttempts: 2,
    windowMs: 60_000,
  };

  assert.equal(
    checkRateLimit({ request, rule, subject: "customer-1" }).allowed,
    true,
  );
  assert.equal(
    checkRateLimit({ request, rule, subject: "customer-1" }).allowed,
    true,
  );
  assert.equal(
    checkRateLimit({ request, rule, subject: "customer-1" }).allowed,
    false,
  );
  assert.equal(
    checkRateLimit({ request, rule, subject: "customer-2" }).allowed,
    true,
  );
});

test("parses Turnstile verification responses", () => {
  assert.deepEqual(
    parseTurnstileVerificationResponse({
      success: true,
      "error-codes": [],
    }),
    { success: true },
  );

  assert.deepEqual(
    parseTurnstileVerificationResponse({
      success: false,
      "error-codes": ["invalid-input-response"],
    }),
    {
      success: false,
      errorCodes: ["invalid-input-response"],
    },
  );

  assert.deepEqual(parseTurnstileVerificationResponse(null), {
    success: false,
    errorCodes: ["invalid-response"],
  });
});

test("customer dashboard migration adds owned addresses favorites and linked orders", () => {
  const migration = readMigration(
    "supabase/migrations/20260606160000_add_customer_dashboard.sql",
  );

  assert.match(migration, /add column if not exists phone text/);
  assert.match(migration, /create table public\.customer_addresses/);
  assert.match(migration, /create table public\.product_favorites/);
  assert.match(migration, /add column if not exists profile_id uuid references public\.profiles/);
  assert.match(migration, /Users can read own orders/);
  assert.match(migration, /v_profile_id uuid := nullif\(trim\(payload->>'profile_id'\), ''\)::uuid/);
  assert.match(migration, /profile_id,\s+customer_id,/);
});

test("product review migration gates reviews to progressed customer orders", () => {
  const migration = readMigration(
    "supabase/migrations/20260613120000_add_product_customer_reviews.sql",
  );

  assert.match(migration, /create table public\.product_reviews/);
  assert.match(migration, /rating integer not null/);
  assert.match(migration, /rating between 1 and 5/);
  assert.match(migration, /unique \(profile_id, product_id\)/);
  assert.match(migration, /Review ownership fields cannot be changed/);
  assert.match(
    migration,
    /o\.status in \('confirmed', 'out_for_delivery', 'delivered'\)/,
  );
  assert.doesNotMatch(migration, /o\.status in \('pending_confirmation'/);
  assert.doesNotMatch(migration, /o\.status in \('cancelled'/);
  assert.match(migration, /create trigger product_reviews_recalculate_product_summary/);
  assert.match(migration, /status = 'published'/);
  assert.match(migration, /update public\.products\s+set rating = 0,\s+review_count = 0;/);
});

test("product review advisor fixes harden function access and RLS policies", () => {
  const migration = readMigration(
    "supabase/migrations/20260613123000_harden_product_reviews_advisor_fixes.sql",
  );

  assert.match(migration, /set search_path = public/);
  assert.match(
    migration,
    /revoke execute on function public\.recalculate_product_review_summary\(uuid\)\s+from public, anon, authenticated;/,
  );
  assert.match(
    migration,
    /drop policy if exists "Public can read published product reviews"/,
  );
  assert.match(
    migration,
    /create policy "Authenticated can read permitted product reviews"/,
  );
  assert.match(
    migration,
    /create policy "Authenticated can update permitted product reviews"/,
  );
});

function readMigration(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}
