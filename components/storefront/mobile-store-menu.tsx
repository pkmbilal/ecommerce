"use client";

import { Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type MobileStoreMenuProps = {
  navItems: string[];
};

export function MobileStoreMenu({ navItems }: MobileStoreMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const shouldRender = isOpen || isVisible;
  const closeMenu = () => {
    setIsVisible(false);
    window.setTimeout(() => setIsOpen(false), 220);
  };
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const frame = window.requestAnimationFrame(() => setIsVisible(true));

    return () => window.cancelAnimationFrame(frame);
  }, [isOpen]);
  const drawer = isOpen
    ? createPortal(
        <div className="fixed inset-0 z-[1000] lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className={`absolute inset-0 bg-slate-950/45 transition-opacity duration-200 ${
              isVisible ? "opacity-100" : "opacity-0"
            }`}
            onClick={closeMenu}
          />
          <aside
            aria-label="Mobile navigation"
            className={`absolute left-0 top-0 flex h-dvh w-[min(88vw,360px)] flex-col bg-white shadow-2xl transition-transform duration-[220ms] ease-out ${
              isVisible ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
              <Link
                href="/"
                onClick={closeMenu}
                className="grid leading-none text-slate-950"
              >
                <span className="text-2xl font-black tracking-tight">SAHA</span>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-teal-700">
                  Saudi Store
                </span>
              </Link>
              <button
                type="button"
                aria-label="Close navigation"
                onClick={closeMenu}
                className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>

            <form
              action="/products"
              method="get"
              role="search"
              className="m-4 flex h-12 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4"
            >
              <Search aria-hidden="true" className="size-4 text-slate-500" />
              <label htmlFor="mobile-site-search" className="sr-only">
                Search products
              </label>
              <input
                id="mobile-site-search"
                name="q"
                type="search"
                placeholder="Search products"
                className="min-w-0 flex-1 bg-transparent text-sm font-semibold text-slate-950 outline-none placeholder:text-slate-500"
              />
            </form>

            <nav
              className="grid gap-2 overflow-y-auto px-4 pb-4"
              aria-label="Store menu"
            >
              <MobileLink href="/categories" onClick={closeMenu}>
                All categories
              </MobileLink>
              <MobileLink href="/products" onClick={closeMenu}>
                All products
              </MobileLink>
              {navItems.map((item) => (
                <MobileLink
                  key={item}
                  href="/products"
                  onClick={closeMenu}
                >
                  {item}
                </MobileLink>
              ))}
              <MobileLink href="/cart" onClick={closeMenu}>
                Cart
              </MobileLink>
              <MobileLink href="/account" onClick={closeMenu}>
                Account
              </MobileLink>
            </nav>
          </aside>
        </div>,
        document.body,
      )
    : null;

  return (
    <>
      <button
        type="button"
        aria-label="Open navigation"
        aria-expanded={shouldRender}
        onClick={() => {
          setIsOpen(true);
        }}
        className="inline-flex size-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 transition hover:border-slate-950 lg:hidden"
      >
        <Menu aria-hidden="true" className="size-5" />
      </button>
      {drawer}
    </>
  );
}

function MobileLink({
  href,
  onClick,
  children,
}: {
  href: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-800 transition hover:border-teal-700 hover:bg-teal-50 hover:text-teal-800"
    >
      {children}
    </Link>
  );
}
