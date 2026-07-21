import type { Metadata } from "next";
import { SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { ProductCard } from "@/components/storefront/product-card";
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
      <main className="store-page">
        <section className="store-shell py-6">
          <div className="grid gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
            <aside className="hidden lg:block">
              <div className="market-panel sticky top-36 p-4">
                <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                  Categories
                </p>
                <nav aria-label="Product categories" className="mt-3 grid gap-1">
                  <CategoryLink
                    href={buildStorefrontProductsHref({
                      query: searchQuery,
                      sort,
                    })}
                    isActive={!category}
                  >
                    All products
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
              </div>
            </aside>

            <div>
              <div className="market-panel p-4 sm:p-5">
                <div className="grid gap-4">
                  <div>
                    <p className="editorial-kicker">Catalog</p>
                    <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
                      {getCatalogTitle({
                        categoryName: selectedCategory?.name,
                        query: searchQuery,
                      })}
                    </h1>
                    <p className="mt-2 text-sm font-semibold text-slate-600">
                      {getResultSummary(products.items.length, products.total, searchQuery)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
                  <nav
                    aria-label="Mobile product categories"
                    className="flex gap-2 overflow-x-auto pb-1 lg:hidden"
                  >
                    <CategoryChip
                      href={buildStorefrontProductsHref({ query: searchQuery, sort })}
                      isActive={!category}
                    >
                      All
                    </CategoryChip>
                    {categories.map((item) => (
                      <CategoryChip
                        key={item.id}
                        href={buildStorefrontProductsHref({
                          category: item.slug,
                          query: searchQuery,
                          sort,
                        })}
                        isActive={category === item.slug}
                      >
                        {item.name}
                      </CategoryChip>
                    ))}
                  </nav>

                  <form
                    action="/products"
                    className="grid gap-2 sm:grid-cols-[minmax(190px,1fr)_auto] lg:w-[360px]"
                  >
                    {category ? <input type="hidden" name="category" value={category} /> : null}
                    {searchQuery ? <input type="hidden" name="q" value={searchQuery} /> : null}
                    <label className="flex h-11 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-teal-700">
                      <SlidersHorizontal aria-hidden="true" className="size-4 text-slate-500" />
                      <span className="sr-only">Sort</span>
                      <select
                        name="sort"
                        defaultValue={sort}
                        className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-slate-950 outline-none"
                      >
                        {SORT_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="submit"
                      className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-black text-slate-950 transition hover:border-slate-950"
                    >
                      Apply
                    </button>
                  </form>
                </div>

                {hasActiveFilters ? (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {searchQuery ? (
                      <FilterResetLink href={buildStorefrontProductsHref({ category, sort })}>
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
                    <Link href="/products" className="text-sm font-black text-teal-700 underline">
                      Clear all
                    </Link>
                  </div>
                ) : null}
              </div>

              {products.items.length > 0 ? (
                <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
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
                <div className="market-panel mt-5 p-8 text-center">
                  <h2 className="text-2xl font-black text-slate-950">
                    No products found
                  </h2>
                  <p className="mt-2 text-slate-600">
                    Try another search, adjust the category, or browse the full catalog.
                  </p>
                  {hasActiveFilters ? (
                    <Link
                      href="/products"
                      className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-slate-950 px-5 text-sm font-bold text-white transition hover:bg-teal-700"
                    >
                      Browse all products
                    </Link>
                  ) : null}
                </div>
              )}

              <div className="mt-8 flex items-center justify-center gap-3">
                {page > 1 ? (
                  <Link
                    href={buildStorefrontProductsHref({
                      category,
                      query: searchQuery,
                      sort,
                      page: page - 1,
                    })}
                    className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-950"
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
                    className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white"
                  >
                    Next page
                  </Link>
                ) : null}
              </div>
            </div>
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
      className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-black text-slate-700 transition hover:border-slate-950"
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
      className={`rounded-xl px-3 py-2 text-sm font-bold transition ${
        isActive
          ? "bg-slate-950 text-white"
          : "text-slate-700 hover:bg-teal-50 hover:text-teal-800"
      }`}
    >
      {children}
    </Link>
  );
}

function CategoryChip({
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
      className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-bold transition ${
        isActive
          ? "bg-slate-950 text-white"
          : "border border-slate-200 bg-white text-slate-700"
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
