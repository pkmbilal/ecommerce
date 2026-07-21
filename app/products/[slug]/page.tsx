import { ArrowLeft, ShieldCheck, Star, Truck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { FavoriteProductButton } from "@/components/storefront/favorite-product-button";
import { ProductReviews } from "@/components/storefront/product-reviews";
import { QuickAddButton } from "@/components/storefront/quick-add-button";
import { SiteHeader } from "@/components/storefront/site-header";
import { getCurrentProfile } from "@/lib/admin/auth";
import { getFavoriteProductSlugs } from "@/lib/customer/account";
import { calculateDiscountPercent, formatSar } from "@/lib/money";
import { getProductBySlug } from "@/lib/products/queries";
import {
  getCustomerReviewState,
  listPublishedProductReviews,
} from "@/lib/products/reviews";

type ProductDetailSearchParams = {
  review?: string | string[];
};

type ProductDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
  searchParams?: Promise<ProductDetailSearchParams>;
};

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product not found | SAHA",
    };
  }

  return {
    title: `${product.title} | SAHA`,
    description:
      product.description ??
      `Shop ${product.title} with SAR pricing and cash on delivery.`,
  };
}

export default async function ProductDetailPage({
  params,
  searchParams,
}: ProductDetailPageProps) {
  const { slug } = await params;
  const query: ProductDetailSearchParams = searchParams ? await searchParams : {};
  const [product, profile] = await Promise.all([
    getProductBySlug(slug),
    getCurrentProfile(),
  ]);

  if (!product) {
    notFound();
  }

  const discount = calculateDiscountPercent(
    product.priceHalalas,
    product.compareAtPriceHalalas,
  );
  const primaryImage = product.images[0] ?? {
    url: product.imageUrl,
    alt: product.imageAlt,
  };
  const favoriteSlugs = profile
    ? await getFavoriteProductSlugs(profile.userId)
    : new Set<string>();
  const returnTo = `/products/${product.slug}`;
  const [reviews, reviewState] = await Promise.all([
    listPublishedProductReviews(product.slug),
    getCustomerReviewState({
      productSlug: product.slug,
      userId: profile?.role === "customer" ? profile.userId : undefined,
    }),
  ]);

  return (
    <>
      <SiteHeader />
      <main className="store-page">
        <section className="store-shell py-6">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:border-slate-950 hover:text-slate-950"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to catalog
          </Link>

          <div className="mt-5 grid gap-5 lg:grid-cols-[96px_minmax(0,1fr)_390px]">
            <div className="order-2 grid grid-cols-4 gap-3 lg:order-1 lg:grid-cols-1">
              {product.images.slice(0, 4).map((image) => (
                <div
                  key={image.url}
                  className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-white"
                >
                  <Image
                    src={image.url}
                    alt={image.alt}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>

            <div className="order-1 lg:order-2">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-slate-200 shadow-[0_30px_80px_-60px_rgba(15,23,42,0.75)] lg:aspect-[5/6]">
                <Image
                  src={primaryImage.url}
                  alt={primaryImage.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover"
                />
              </div>
            </div>

            <aside className="order-3 market-panel h-fit p-5 lg:sticky lg:top-36">
              <p className="editorial-kicker">{product.category}</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                {product.title}
              </h1>
              <div className="mt-4 flex items-center gap-3 text-sm text-slate-600">
                <span className="flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      aria-hidden="true"
                      className={`size-5 ${
                        index + 1 <= Math.round(product.rating)
                          ? "fill-current"
                          : "fill-none"
                      }`}
                    />
                  ))}
                </span>
                <span>
                  {product.rating} ({product.reviews} reviews)
                </span>
              </div>

              <div className="mt-5 rounded-2xl bg-slate-50 p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-3xl font-black tracking-tight text-slate-950">
                    {formatSar(product.priceHalalas)}
                  </span>
                  {product.compareAtPriceHalalas ? (
                    <span className="text-lg font-semibold text-slate-400 line-through">
                      {formatSar(product.compareAtPriceHalalas)}
                    </span>
                  ) : null}
                  {discount ? (
                    <span className="rounded-lg bg-amber-300 px-3 py-1 text-sm font-black text-slate-950">
                      -{discount}%
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                  VAT-ready. Final totals checked at COD checkout.
                </p>
              </div>

              {product.description ? (
                <p className="mt-5 text-sm font-semibold leading-7 text-slate-600">
                  {product.description}
                </p>
              ) : null}

              <div className="mt-5 grid gap-3">
                <QuickAddButton
                  productId={product.id}
                  productTitle={product.title}
                />
                <FavoriteProductButton
                  productSlug={product.slug}
                  isFavorite={favoriteSlugs.has(product.slug)}
                  returnTo={returnTo}
                />
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <TrustCue
                  icon={<Truck aria-hidden="true" className="size-5 text-teal-700" />}
                  title="Cash on delivery"
                  text="COD available across Saudi Arabia."
                />
                <TrustCue
                  icon={<ShieldCheck aria-hidden="true" className="size-5 text-teal-700" />}
                  title="Clear checkout total"
                  text="Review product, VAT, and delivery estimates before confirming."
                />
              </div>

              <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">
                SKU {product.sku}
              </p>
            </aside>
          </div>
        </section>

        <section className="store-shell pb-10">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="market-panel p-5">
              <p className="editorial-kicker">Product details</p>
              <h2 className="mt-2 text-2xl font-black text-slate-950">
                Delivery-ready product information
              </h2>
              <p className="mt-3 text-sm font-semibold leading-7 text-slate-600">
                This item uses SAR pricing and a checkout flow that recalculates
                VAT, delivery fees, stock, and order totals on the server before
                COD order creation.
              </p>
            </div>
            <div className="market-panel p-5">
              <p className="editorial-kicker">Checkout</p>
              <h2 className="mt-2 text-2xl font-black text-slate-950">
                COD only for V1
              </h2>
              <p className="mt-3 text-sm font-semibold leading-7 text-slate-600">
                No card, wallet, payment gateway, or webhook flow is used for
                this storefront version.
              </p>
            </div>
          </div>
        </section>

        <ProductReviews
          productSlug={product.slug}
          productTitle={product.title}
          rating={product.rating}
          reviewCount={product.reviews}
          reviews={reviews}
          customerState={reviewState}
          status={getSingleParam(query.review)}
          isSignedInCustomer={profile?.role === "customer"}
        />
      </main>
    </>
  );
}

function TrustCue({
  icon,
  title,
  text,
}: {
  icon: ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      {icon}
      <p className="mt-3 text-sm font-black text-slate-950">{title}</p>
      <p className="mt-1 text-sm leading-6 text-slate-600">{text}</p>
    </div>
  );
}

function getSingleParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
