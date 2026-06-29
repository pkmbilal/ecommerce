export const STOREFRONT_SEARCH_MAX_LENGTH = 80;

export const storefrontProductSorts = [
  "newest",
  "price_asc",
  "price_desc",
  "rating_desc",
] as const;

export type StorefrontProductSort = (typeof storefrontProductSorts)[number];

export const DEFAULT_STOREFRONT_PRODUCT_SORT: StorefrontProductSort = "newest";

export function normalizeStorefrontSearch(value: string | undefined) {
  const normalized = value?.trim().replaceAll(/\s+/g, " ") ?? "";

  return normalized.length > STOREFRONT_SEARCH_MAX_LENGTH
    ? normalized.slice(0, STOREFRONT_SEARCH_MAX_LENGTH).trim()
    : normalized;
}

export function parseStorefrontProductSort(
  value: string | undefined,
): StorefrontProductSort {
  return storefrontProductSorts.includes(value as StorefrontProductSort)
    ? (value as StorefrontProductSort)
    : DEFAULT_STOREFRONT_PRODUCT_SORT;
}

export function buildStorefrontProductsHref({
  category,
  page,
  query,
  sort,
}: {
  category?: string;
  page?: number;
  query?: string;
  sort?: StorefrontProductSort;
}) {
  const params = new URLSearchParams();
  const normalizedQuery = normalizeStorefrontSearch(query);

  if (category) {
    params.set("category", category);
  }

  if (normalizedQuery) {
    params.set("q", normalizedQuery);
  }

  if (sort && sort !== DEFAULT_STOREFRONT_PRODUCT_SORT) {
    params.set("sort", sort);
  }

  if (page && page > 1) {
    params.set("page", String(page));
  }

  const search = params.toString();

  return search ? `/products?${search}` : "/products";
}
