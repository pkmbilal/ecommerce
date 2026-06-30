import { Menu, PackageCheck, Search, UserRound } from "lucide-react";
import Link from "next/link";

import { AccountProfileMenu } from "@/components/account/account-profile-menu";
import { CartNavButton } from "@/components/cart/cart-nav-button";
import { getCurrentProfile } from "@/lib/admin/auth";
import { navItems } from "@/lib/storefront-data";

export async function SiteHeader() {
  const profile = await getCurrentProfile();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
      <div className="bg-[#101820] px-4 py-2 text-xs font-bold tracking-wide text-white sm:text-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 text-center">
          <span className="inline-flex items-center gap-2">
            <PackageCheck aria-hidden="true" className="size-4 text-amber-300" />
            Free Riyadh delivery over SAR 350. COD across KSA.
          </span>
        </div>
      </div>
      <div className="mx-auto flex min-h-20 max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          aria-label="Open navigation"
          className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 transition hover:border-slate-950 lg:hidden"
        >
          <Menu aria-hidden="true" className="size-5" />
        </button>

        <Link href="/" className="grid shrink-0 leading-none text-slate-950">
          <span className="text-3xl font-black tracking-tight">SAHA</span>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-teal-700">
            Saudi Store
          </span>
        </Link>

        <form
          action="/products"
          method="get"
          role="search"
          className="ml-auto hidden h-12 min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 shadow-sm transition focus-within:border-teal-700 md:flex"
        >
          <Search aria-hidden="true" className="size-4 text-slate-500" />
          <label htmlFor="site-search" className="sr-only">
            Search products
          </label>
          <input
            id="site-search"
            name="q"
            type="search"
            placeholder="What are you looking for?"
            className="w-full bg-transparent text-sm font-semibold text-slate-950 outline-none placeholder:text-slate-500"
          />
        </form>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <Link
            href="/products"
            aria-label="Search products"
            className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 transition hover:border-slate-950 md:hidden"
          >
            <Search aria-hidden="true" className="size-5" />
          </Link>
          <CartNavButton />
          {profile ? (
            <AccountProfileMenu
              email={profile.email}
              fullName={profile.fullName}
              avatarUrl={profile.avatarUrl}
              variant="avatar"
            />
          ) : (
            <Link
              href="/login?next=/account"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-black text-slate-950 transition hover:border-slate-950 hover:bg-white sm:px-4 sm:text-sm"
            >
              <UserRound aria-hidden="true" className="hidden size-4 sm:block" />
              Login
            </Link>
          )}
        </div>
      </div>
      <nav
        aria-label="Store departments"
        className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6 lg:px-8"
      >
        <Link href="/categories" className="market-link whitespace-nowrap bg-amber-300 text-slate-950 hover:border-amber-400 hover:text-slate-950">
          All categories
        </Link>
        {navItems.map((item) => (
          <Link
            key={item}
            href="/products"
            className="market-link whitespace-nowrap"
          >
            {item}
          </Link>
        ))}
      </nav>
    </header>
  );
}
