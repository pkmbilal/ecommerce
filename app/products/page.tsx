import type { Metadata } from "next";
import { Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { ProductCard } from "@/components/storefront/product-card";
import { SectionHeader } from "@/components/storefront/section-header";
import { SiteHeader } from "@/components/storefront/site-header";
import { getCurrentProfile } from "@/lib/admin/auth";
import { getFavoriteProductSlugs } from "@/lib/customer/account";
import {
  getCategories,
  getStorefrontProducts,
} from "@/lib/products/queries";
import {
  DEFAULT_STOREFRONT_PRODUCT_SORT,
  buildStorefrontProductsHref,
  normalizeStorefrontSearch,
  parseStorefrontProductSort,
  type StorefrontProductSort,
} from "@/lib/products/storefront-filters";

export const metadata: Metadata = {
  title: "Products | SAHA",
  description:
    "Browse SAHA products with SAR pricing and cash on delivery across Saudi Arabia.",
};

type ProductsPageProps = {
  searchParams: Promise<{
    category?: string | string[];
    page?: string | string[];
    q?: string | string[];
    sort?: string | string[];
  }>;
};

const PAGE_SIZE = 8;
const SORT_OPTIONS: Array<{
  value: StorefrontProductSort;
  label: string;
}> = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "rating_desc", label: "Top rated" },
];

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const query = await searchParams;
  const category = getSingleParam(query.category);
  const searchQuery = normalizeStorefrontSearch(getSingleParam(query.q));
  const sort = parseStorefrontProductSort(getSingleParam(query.sort));
  const page = parsePage(getSingleParam(query.page));
  const offset = (page - 1) * PAGE_SIZE;
  const [categories, products, profile] = await Promise.all([
    getCategories(),
    getStorefrontProducts({
      categorySlug: category,
      query: searchQuery,
      sort,
      limit: PAGE_SIZE,
      offset,
    }),
    getCurrentProfile(),
  ]);
  const favoriteSlugs = profile
    ? await getFavoriteProductSlugs(profile.userId)
    : new Set<string>();
  const returnTo = buildStorefrontProductsHref({
    category,
    query: searchQuery,
    sort,
    page,
  });
  const selectedCategory = categories.find((item) => item.slug === category);
  const hasActiveFilters =
    Boolean(category) ||
    Boolean(searchQuery) ||
    sort !== DEFAULT_STOREFRONT_PRODUCT_SORT;

  return (
    <>
      <SiteHeader />
      <main className="bg-[#f8f5ef]">
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-[1.75rem] border border-stone-200 bg-white/65 p-5 shadow-[0_24px_70px_-54px_rgba(20,18,15,0.75)] sm:p-8">
            <SectionHeader
              kicker="Catalog"
              title={getCatalogTitle({
                categoryName: selectedCategory?.name,
                query: searchQuery,
              })}
            />
            <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-600">
              Browse refined essentials with SAR pricing, COD checkout, and
              clear checkout details.
            </p>
          </div>

          <div className="premium-panel mt-8 rounded-2xl p-4 sm:p-5">
            <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
              <form
                action="/products"
                role="search"
                className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]"
              >
                {category ? (
                  <input type="hidden" name="category" value={category} />
                ) : null}
                {sort !== DEFAULT_STOREFRONT_PRODUCT_SORT ? (
                  <input type="hidden" name="sort" value={sort} />
                ) : null}
                <label className="grid gap-2">
                  <span className="text-sm font-black text-zinc-950">
                    Search products
                  </span>
                  <span className="flex h-12 items-center gap-3 rounded-full border border-stone-300 bg-white px-4 transition focus-within:border-emerald-700">
                    <Search aria-hidden="true" className="size-4 text-zinc-500" />
                    <input
                      name="q"
                      type="search"
                      defaultValue={searchQuery}
                      placeholder="Search perfume, watches, abayas"
                      className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-zinc-950 outline-none placeholder:text-zinc-500"
                    />
                  </span>
                </label>
                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center rounded-full bg-zinc-950 px-6 text-sm font-black text-white transition hover:bg-emerald-800 sm:self-end"
                >
                  Search
                </button>
              </form>

              <form
                action="/products"
                className="grid gap-2 sm:grid-cols-[minmax(190px,1fr)_auto] lg:min-w-[340px]"
              >
                {category ? (
                  <input type="hidden" name="category" value={category} />
                ) : null}
                {searchQuery ? (
                  <input type="hidden" name="q" value={searchQuery} />
                ) : null}
                <label className="grid gap-2">
                  <span className="text-sm font-black text-zinc-950">
                    Sort
                  </span>
                  <span className="flex h-12 items-center gap-3 rounded-full border border-stone-300 bg-white px-4 transition focus-within:border-emerald-700">
                    <SlidersHorizontal
                      aria-hidden="true"
                      className="size-4 text-zinc-500"
                    />
                    <select
                      name="sort"
                      defaultValue={sort}
                      className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-zinc-950 outline-none"
                    >
                      {SORT_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </span>
                </label>
                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center rounded-full border border-stone-300 bg-white px-5 text-sm font-black text-zinc-950 transition hover:border-zinc-950 sm:self-end"
                >
                  Apply
                </button>
              </form>
            </div>
          </div>

          <nav
            aria-label="Product categories"
            className="mt-8 flex gap-2 overflow-x-auto pb-2"
          >
            <CategoryLink
              href={buildStorefrontProductsHref({
                query: searchQuery,
                sort,
              })}
              isActive={!category}
            >
              All
            </CategoryLink>
            {categories.map((item) => (
              <CategoryLink
                key={item.id}
                href={buildStorefrontProductsHref({
                  category: item.slug,
                  query: searchQuery,
                  sort,
                })}
                isActive={category === item.slug}
              >
                {item.name}
              </CategoryLink>
            ))}
          </nav>

          <div className="mt-8 flex flex-col gap-3 text-sm font-semibold text-zinc-600 sm:flex-row sm:items-center sm:justify-between">
            <p>{getResultSummary(products.items.length, products.total, searchQuery)}</p>
            {hasActiveFilters ? (
              <div className="flex flex-wrap items-center gap-2">
                {searchQuery ? (
                  <FilterResetLink
                    href={buildStorefrontProductsHref({ category, sort })}
                  >
                    Search: {searchQuery}
                  </FilterResetLink>
                ) : null}
                {category ? (
                  <FilterResetLink
                    href={buildStorefrontProductsHref({
                      query: searchQuery,
                      sort,
                    })}
                  >
                    Category: {selectedCategory?.name ?? category}
                  </FilterResetLink>
                ) : null}
                {sort !== DEFAULT_STOREFRONT_PRODUCT_SORT ? (
                  <FilterResetLink
                    href={buildStorefrontProductsHref({
                      category,
                      query: searchQuery,
                    })}
                  >
                    Sort: {getSortLabel(sort)}
                  </FilterResetLink>
                ) : null}
                <Link href="/products" className="text-emerald-800 underline">
                  Clear all
                </Link>
              </div>
            ) : null}
          </div>

          {products.items.length > 0 ? (
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-6">
              {products.items.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isFavorite={favoriteSlugs.has(product.id)}
                  returnTo={returnTo}
                />
              ))}
            </div>
          ) : (
            <div className="premium-panel mt-8 rounded-2xl p-8 text-center">
              <h2 className="text-2xl font-black text-zinc-950">
                No products found
              </h2>
              <p className="mt-2 text-zinc-600">
                Try another search, adjust the category, or browse the full
                catalog.
              </p>
              {hasActiveFilters ? (
                <Link
                  href="/products"
                  className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-zinc-950 px-5 text-sm font-bold text-white transition hover:bg-emerald-800"
                >
                  Browse all products
                </Link>
              ) : null}
            </div>
          )}

          <div className="mt-12 flex items-center justify-center gap-3">
            {page > 1 ? (
              <Link
                href={buildStorefrontProductsHref({
                  category,
                  query: searchQuery,
                  sort,
                  page: page - 1,
                })}
                className="rounded-full border border-zinc-300 bg-white px-5 py-3 text-sm font-bold text-zinc-950"
              >
                Previous
              </Link>
            ) : null}
            {products.hasNextPage ? (
              <Link
                href={buildStorefrontProductsHref({
                  category,
                  query: searchQuery,
                  sort,
                  page: page + 1,
                })}
                className="rounded-full bg-zinc-950 px-5 py-3 text-sm font-bold text-white"
              >
                Next page
              </Link>
            ) : null}
          </div>
        </section>
      </main>
    </>
  );
}

function FilterResetLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-9 items-center gap-2 rounded-full border border-stone-300 bg-white/80 px-3 text-xs font-black text-zinc-700 transition hover:border-zinc-950 hover:bg-white"
    >
      {children}
      <X aria-hidden="true" className="size-3.5" />
    </Link>
  );
}

function CategoryLink({
  href,
  isActive,
  children,
}: {
  href: string;
  isActive: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition ${
        isActive
          ? "bg-zinc-950 text-white shadow-[0_14px_30px_-22px_rgba(20,18,15,0.8)]"
          : "border border-stone-300 bg-white/80 text-zinc-700 hover:border-zinc-950 hover:bg-white"
      }`}
    >
      {children}
    </Link>
  );
}

function getSingleParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parsePage(value: string | undefined) {
  const page = Number(value ?? "1");

  return Number.isInteger(page) && page > 0 ? page : 1;
}

function getCatalogTitle({
  categoryName,
  query,
}: {
  categoryName?: string;
  query: string;
}) {
  if (query && categoryName) {
    return `${categoryName} matching "${query}"`;
  }

  if (query) {
    return `Search results for "${query}"`;
  }

  return categoryName ? `${categoryName} products` : "All products";
}

function getResultSummary(count: number, total: number, query: string) {
  const base = `Showing ${count} of ${total} products`;

  return query ? `${base} for "${query}"` : base;
}

function getSortLabel(sort: StorefrontProductSort) {
  return SORT_OPTIONS.find((option) => option.value === sort)?.label ?? "Newest";
}
