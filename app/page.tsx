import {
  ArrowRight,
  BadgeCheck,
  Check,
  MapPin,
  ShieldCheck,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { MotionReveal } from "@/components/storefront/motion-reveal";
import { ProductCard } from "@/components/storefront/product-card";
import { SectionHeader } from "@/components/storefront/section-header";
import { SiteHeader } from "@/components/storefront/site-header";
import { getCurrentProfile } from "@/lib/admin/auth";
import { getFavoriteProductSlugs } from "@/lib/customer/account";
import {
  getCategoryTiles,
  getStorefrontProducts,
} from "@/lib/products/queries";
import { formatSar } from "@/lib/money";
import {
  brandStrip,
  heroImages,
  reviews,
} from "@/lib/storefront-data";

export default async function Home() {
  const [newArrivals, bestSellers, categoryTiles, profile] = await Promise.all([
    getStorefrontProducts({ limit: 6 }),
    getStorefrontProducts({ limit: 6, offset: 2, featuredOnly: true }),
    getCategoryTiles({ limit: 6 }),
    getCurrentProfile(),
  ]);
  const favoriteSlugs = profile
    ? await getFavoriteProductSlugs(profile.userId)
    : new Set<string>();
  return (
    <>
      <SiteHeader />
      <main className="store-page">
        <section className="store-shell py-5 lg:py-7">
          <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)_280px]">
            <aside className="market-panel hidden p-3 lg:block">
              <p className="px-2 pb-2 text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                Departments
              </p>
              <nav aria-label="Featured categories" className="grid gap-1">
                {categoryTiles.map((category) => (
                  <Link
                    key={category.slug}
                    href={`/products?category=${category.slug}`}
                    className="rounded-xl px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-teal-50 hover:text-teal-800"
                  >
                    {category.name}
                  </Link>
                ))}
              </nav>
            </aside>

            <MotionReveal className="market-panel grid min-h-[430px] overflow-hidden lg:grid-cols-[minmax(0,1fr)_260px]">
              <div className="relative min-h-[360px] overflow-hidden bg-slate-950 p-6 text-white sm:p-8">
                <Image
                  src={heroImages.main}
                  alt="Premium fragrance hero product"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 46vw"
                  className="object-cover opacity-55"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/65 to-transparent" />
                <div className="relative flex h-full max-w-xl flex-col justify-between">
                  <div>
                    <p className="inline-flex items-center gap-2 rounded-xl bg-amber-300 px-3 py-2 text-xs font-black uppercase tracking-[0.14em] text-slate-950">
                      <BadgeCheck aria-hidden="true" className="size-4" />
                      Saudi-ready store
                    </p>
                    <h1 className="mt-5 text-4xl font-black leading-[0.95] tracking-tight sm:text-6xl">
                      Shop faster with clear SAR checkout.
                    </h1>
                    <p className="mt-5 max-w-lg text-base font-semibold leading-7 text-white/78">
                      Discover fragrances, watches, and essentials with cash on
                      delivery, server-checked totals, and category-first browsing.
                    </p>
                  </div>
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <Link
                      href="/products"
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-black text-slate-950 transition hover:bg-amber-300"
                    >
                      Shop today&apos;s picks
                      <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                    <Link
                      href="/categories"
                      className="inline-flex h-12 items-center justify-center rounded-xl border border-white/25 px-6 text-sm font-black text-white transition hover:bg-white/10"
                    >
                      Browse categories
                    </Link>
                  </div>
                </div>
              </div>

              <div className="grid border-t border-slate-200 bg-white lg:border-l lg:border-t-0">
                {[
                  ["COD", "Pay at delivery across KSA"],
                  ["SAR", "Transparent product prices"],
                  ["15%", "VAT-ready calculation layer"],
                ].map(([value, label]) => (
                  <div key={label} className="border-b border-slate-200 p-5 last:border-b-0">
                    <p className="text-3xl font-black text-slate-950">{value}</p>
                    <p className="mt-1 text-sm font-bold leading-5 text-slate-600">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </MotionReveal>

            <aside className="grid gap-4">
              <div className="market-panel p-5">
                <p className="editorial-kicker">Featured deal</p>
                <h2 className="mt-2 text-2xl font-black leading-tight text-slate-950">
                  Gift-ready edit
                </h2>
                <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">
                  Perfume and watch picks prepared for simple COD delivery.
                </p>
                <Link
                  href="/products"
                  className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-slate-950 px-4 text-sm font-black text-white transition hover:bg-teal-700"
                >
                  View edit
                </Link>
              </div>
              <div className="market-panel overflow-hidden">
                <div className="relative h-44">
                  <Image
                    src={heroImages.secondary}
                    alt="Featured watch deal"
                    fill
                    sizes="280px"
                    className="object-cover"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs font-black uppercase tracking-[0.14em] text-teal-700">
                    Popular now
                  </p>
                  <p className="mt-1 text-lg font-black text-slate-950">
                    Watches &amp; fragrance
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </section>

        <section className="border-y border-slate-200 bg-white py-4">
          <div className="store-shell flex gap-3 overflow-x-auto">
            {categoryTiles.map((category) => (
              <Link
                key={category.slug}
                href={`/products?category=${category.slug}`}
                className="min-w-[150px] rounded-2xl border border-slate-200 bg-slate-50 p-3 transition hover:border-teal-700 hover:bg-teal-50"
              >
                <span className="block text-sm font-black text-slate-950">
                  {category.name}
                </span>
                <span className="mt-1 block text-xs font-semibold text-slate-500">
                  Shop now
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="store-shell py-10">
          <SectionHeader
            kicker="Fresh this week"
            title="Today&apos;s picks"
            href="/products"
          />
          <MotionReveal className="mt-6 flex snap-x gap-4 overflow-x-auto pb-3">
            {newArrivals.items.map((product) => (
              <div key={product.id} className="min-w-[210px] snap-start sm:min-w-[240px]">
                <ProductCard
                  product={product}
                  isFavorite={favoriteSlugs.has(product.id)}
                  returnTo="/"
                />
              </div>
            ))}
          </MotionReveal>
        </section>

        <section className="bg-white py-10">
          <div className="store-shell">
            <SectionHeader
              kicker="Bestsellers"
              title="Ranked customer favorites"
              href="/products"
            />
            <MotionReveal className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {bestSellers.items.map((product, index) => (
                <Link
                  key={product.id}
                  href={`/products/${product.id}`}
                  className="market-panel grid grid-cols-[56px_92px_minmax(0,1fr)] items-center gap-3 p-3 transition hover:border-teal-700"
                >
                  <span className="text-3xl font-black text-slate-300">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="relative aspect-square overflow-hidden rounded-xl bg-slate-100">
                    <Image
                      src={product.imageUrl}
                      alt={product.imageAlt}
                      fill
                      sizes="92px"
                      className="object-cover"
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-black text-slate-950">
                      {product.title}
                    </span>
                    <span className="mt-1 block text-sm font-black text-teal-700">
                      {formatSar(product.priceHalalas)}
                    </span>
                  </span>
                </Link>
              ))}
            </MotionReveal>
          </div>
        </section>

        <section className="store-shell py-10">
          <SectionHeader
            kicker="Collections"
            title="Shop by category"
            href="/categories"
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categoryTiles.map((category, index) => (
              <MotionReveal key={category.slug} delay={index * 0.04}>
                <Link
                  href={`/products?category=${category.slug}`}
                  className={`group relative block overflow-hidden rounded-2xl bg-slate-200 shadow-[0_24px_60px_-48px_rgba(15,23,42,0.5)] ${
                    index === 0 ? "aspect-[16/10] sm:col-span-2" : "aspect-[4/5]"
                  }`}
                >
                  <Image
                    src={category.imageUrl}
                    alt={`${category.name} category`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition duration-500 group-hover:scale-[1.035]"
                  />
                  <span className="absolute inset-0 bg-gradient-to-t from-slate-950/86 via-slate-950/18 to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <span className="block text-xl font-black">{category.name}</span>
                    {category.description ? (
                      <span className="mt-2 block text-sm font-semibold leading-5 text-white/80">
                        {category.description}
                      </span>
                    ) : null}
                  </span>
                </Link>
              </MotionReveal>
            ))}
          </div>
        </section>

        <section className="bg-[#101820] py-10 text-white">
          <div className="store-shell grid gap-4 md:grid-cols-3">
            {[
              [Truck, "COD across KSA", "Cash on delivery for Saudi shoppers."],
              [ShieldCheck, "Server-checked totals", "Final totals are recalculated before order creation."],
              [Check, "Fast shopping paths", "Search, browse, add, and checkout with fewer steps."],
            ].map(([Icon, title, text]) => (
              <div key={title as string} className="rounded-2xl border border-white/10 p-5">
                <Icon aria-hidden="true" className="size-6 text-amber-300" />
                <h3 className="mt-4 text-lg font-black">{title as string}</h3>
                <p className="mt-2 text-sm font-semibold leading-6 text-white/65">
                  {text as string}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="store-shell py-10">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="editorial-kicker">Featured labels</p>
              <h2 className="mt-2 text-3xl font-black text-slate-950">
                Brands and edits
              </h2>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            {brandStrip.map((brand) => (
              <span
                key={brand}
                className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-lg font-black tracking-[0.16em] text-slate-700"
              >
                {brand}
              </span>
            ))}
          </div>
        </section>

        <section className="store-shell pb-10">
          <SectionHeader kicker="Reviews" title="What customers say" />
          <div className="mt-6 flex gap-4 overflow-x-auto pb-2">
            {reviews.map((review) => (
              <figure key={review.name} className="market-panel min-w-[280px] p-5 sm:min-w-[360px]">
                <blockquote className="text-base font-semibold leading-7 text-slate-800">
                  &quot;{review.quote}&quot;
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-2 text-sm font-bold text-slate-600">
                  <MapPin aria-hidden="true" className="size-4 text-teal-700" />
                  <span className="text-slate-950">{review.name}</span>
                  <span>{review.city}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="store-shell grid gap-6 py-8 text-sm text-slate-600 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="text-2xl font-black text-slate-950">SAHA</p>
            <p className="mt-2">
              Saudi-ready shopping with COD, SAR pricing, VAT-ready totals, and
              clear checkout.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 font-bold">
            <Link href="/products">Products</Link>
            <Link href="/categories">Categories</Link>
            <Link href="/cart">Cart</Link>
            <Link href="/account">Account</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
