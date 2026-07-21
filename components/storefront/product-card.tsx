import { Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import type { Product } from "@/lib/storefront-data";
import { calculateDiscountPercent, formatSar } from "@/lib/money";
import { FavoriteProductButton } from "./favorite-product-button";
import { QuickAddButton } from "./quick-add-button";

type ProductCardProps = {
  product: Product;
  isFavorite?: boolean;
  returnTo?: string;
};

export function ProductCard({
  product,
  isFavorite = false,
  returnTo = "/products",
}: ProductCardProps) {
  const discount = calculateDiscountPercent(
    product.priceHalalas,
    product.compareAtPriceHalalas,
  );

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_18px_45px_-40px_rgba(15,23,42,0.4)]">
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-slate-100">
        <Link href={`/products/${product.id}`} className="absolute inset-0">
          <Image
            src={product.imageUrl}
            alt={product.imageAlt}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-[1.035]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/10 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            {product.badge ? (
              <span className="rounded-lg bg-white/95 px-2.5 py-1 text-xs font-black text-slate-950 shadow-sm ring-1 ring-slate-200/80">
                {product.badge}
              </span>
            ) : null}
            {discount ? (
              <span className="rounded-lg bg-amber-300 px-2.5 py-1 text-xs font-black text-slate-950 shadow-sm">
                -{discount}%
              </span>
            ) : null}
          </div>
        </Link>
        <div className="absolute right-3 top-3">
          <FavoriteProductButton
            productSlug={product.id}
            isFavorite={isFavorite}
            returnTo={returnTo}
            compact
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 px-1 pb-1 pt-3">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[0.14em] text-teal-700">
            {product.category}
          </p>
          <h3 className="mt-1 min-h-10 text-sm font-black leading-5 text-slate-950 transition group-hover:text-teal-700 sm:text-base sm:leading-6">
            <Link href={`/products/${product.id}`}>{product.title}</Link>
          </h3>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 sm:text-sm">
          <span className="flex items-center gap-0.5 text-amber-500" aria-label={`${product.rating} out of 5 stars`}>
            {Array.from({ length: 5 }, (_, index) => (
              <Star
                key={index}
                aria-hidden="true"
                className={`size-4 ${
                  index + 1 <= Math.round(product.rating)
                    ? "fill-current"
                    : "fill-none"
                }`}
              />
            ))}
          </span>
          <span>
            {product.rating} ({product.reviews})
          </span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-lg font-black tracking-tight text-slate-950 sm:text-xl">
              {formatSar(product.priceHalalas)}
            </span>
            {product.compareAtPriceHalalas ? (
              <span className="text-xs font-semibold text-slate-400 line-through sm:text-sm">
                {formatSar(product.compareAtPriceHalalas)}
              </span>
            ) : null}
          </div>
        </div>

        <QuickAddButton productId={product.id} productTitle={product.title} />
      </div>
    </article>
  );
}
