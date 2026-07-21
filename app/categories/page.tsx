import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { SiteHeader } from "@/components/storefront/site-header";
import { getCategoryTiles } from "@/lib/products/queries";

export const metadata: Metadata = {
  title: "Categories | SAHA",
  description:
    "Shop SAHA categories with clear SAR pricing and delivery across Saudi Arabia.",
};

export default async function CategoriesPage() {
  const categories = await getCategoryTiles();
  const [featured, ...rest] = categories;

  return (
    <>
      <SiteHeader />
      <main className="store-page">
        <section className="store-shell py-6">
          <div className="market-panel grid overflow-hidden lg:grid-cols-[0.85fr_1.15fr]">
            <div className="bg-[#101820] p-6 text-white sm:p-8">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-amber-300">
                Departments
              </p>
              <h1 className="mt-4 max-w-xl text-4xl font-black tracking-tight sm:text-5xl">
                Find the right shelf faster.
              </h1>
              <p className="mt-4 max-w-lg text-sm font-semibold leading-7 text-white/70 sm:text-base">
                Browse curated categories with clear SAR pricing and COD
                delivery paths built for Saudi shoppers.
              </p>
              <Link
                href="/products"
                className="mt-7 inline-flex h-11 items-center justify-center rounded-xl bg-white px-5 text-sm font-black text-slate-950 transition hover:bg-amber-300"
              >
                View all products
              </Link>
            </div>
            {featured ? (
              <Link
                href={`/products?category=${featured.slug}`}
                className="group relative block min-h-[360px] overflow-hidden bg-slate-200"
              >
                <Image
                  src={featured.imageUrl}
                  alt={`${featured.name} category`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover transition duration-500 group-hover:scale-[1.035]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-slate-950/86 via-slate-950/12 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <span className="block text-3xl font-black">{featured.name}</span>
                  {featured.description ? (
                    <span className="mt-2 block max-w-md text-sm font-semibold leading-6 text-white/80">
                      {featured.description}
                    </span>
                  ) : null}
                  <span className="mt-5 inline-flex rounded-xl bg-white px-4 py-2 text-sm font-black text-slate-950">
                    Shop featured
                  </span>
                </span>
              </Link>
            ) : null}
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {rest.map((category, index) => (
              <Link
                key={category.slug}
                href={`/products?category=${category.slug}`}
                className={`group relative block overflow-hidden rounded-2xl bg-slate-200 shadow-[0_20px_55px_-44px_rgba(15,23,42,0.42)] ${
                  index === 1 ? "aspect-[16/11] lg:col-span-2" : "aspect-[4/5]"
                }`}
              >
                <Image
                  src={category.imageUrl}
                  alt={`${category.name} category`}
                  fill
                  sizes={
                    index === 1
                      ? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 50vw"
                      : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  }
                  className="object-cover transition duration-500 group-hover:scale-[1.035]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-slate-950/86 via-slate-950/12 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <span className="block text-2xl font-black">{category.name}</span>
                  {category.description ? (
                    <span className="mt-2 block max-w-md text-sm font-semibold leading-6 text-white/80">
                      {category.description}
                    </span>
                  ) : null}
                  <span className="mt-4 inline-flex rounded-xl bg-white px-4 py-2 text-sm font-black text-slate-950 transition group-hover:bg-amber-300">
                    Shop category
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
