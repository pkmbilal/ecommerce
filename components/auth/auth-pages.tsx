import Link from "next/link";
import {
  Footprints,
  Gem,
  Package,
  Shirt,
  ShoppingBag,
  SprayCan,
  Watch,
} from "lucide-react";
import type { ComponentType, ReactNode, SVGProps } from "react";

type AuthShellProps = {
  title: string;
  eyebrow?: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
};

type AuthFieldProps = {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  minLength?: number;
};

type AuthStatusProps = {
  children: ReactNode;
  tone: "error" | "success";
};

type DecorativeAuthIcon = {
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  className: string;
};

const decorativeAuthIcons: DecorativeAuthIcon[] = [
  {
    Icon: Shirt,
    className: "left-[8%] top-[6%] size-9 rotate-[-14deg] md:size-12",
  },
  {
    Icon: ShoppingBag,
    className: "right-[9%] top-[10%] size-10 rotate-[12deg] md:size-14",
  },
  {
    Icon: Footprints,
    className: "left-[12%] top-[27%] size-8 rotate-[22deg] md:size-11",
  },
  {
    Icon: SprayCan,
    className: "right-[13%] top-[32%] size-9 rotate-[-18deg] md:size-12",
  },
  {
    Icon: Watch,
    className: "left-[5%] bottom-[28%] size-9 rotate-[16deg] md:size-12",
  },
  {
    Icon: Gem,
    className: "right-[7%] bottom-[25%] size-8 rotate-[-10deg] md:size-11",
  },
  {
    Icon: Package,
    className: "left-[22%] bottom-[8%] size-9 rotate-[-8deg] md:size-12",
  },
  {
    Icon: Shirt,
    className: "right-[24%] bottom-[7%] size-8 rotate-[19deg] md:size-11",
  },
];

export function AuthShell({
  title,
  eyebrow = "SAHA account",
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-white text-zinc-950 md:grid md:place-items-center md:px-6 md:py-10">
      <AuthIconBackdrop />
      <section className="relative z-10 flex min-h-dvh w-full flex-col bg-white/82 px-5 py-6 backdrop-blur-[1px] md:min-h-0 md:max-w-md md:rounded-lg md:border md:border-zinc-200 md:bg-white md:px-7 md:py-8 md:shadow-[0_24px_80px_-56px_rgba(20,18,15,0.55)]">
        <div className="flex flex-1 flex-col justify-center py-8 md:flex-none md:justify-start md:py-0">
          <p className="editorial-kicker">{eyebrow}</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-zinc-950">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-zinc-600">
            {description}
          </p>
          <div className="mt-7">{children}</div>
        </div>
        <div className="hidden border-t border-zinc-200 pt-5 text-center text-sm font-semibold text-zinc-600 md:block">
          {footer}
        </div>
      </section>
    </main>
  );
}

function AuthIconBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden text-emerald-800/22"
    >
      {decorativeAuthIcons.map(({ Icon, className }, index) => (
        <Icon
          key={`${className}-${index}`}
          strokeWidth={1.9}
          className={`absolute ${className}`}
        />
      ))}
    </div>
  );
}

export function AuthField({
  label,
  name,
  type = "text",
  autoComplete,
  minLength,
}: AuthFieldProps) {
  const inputId = `auth-${name}`;

  return (
    <label htmlFor={inputId} className="grid gap-2">
      <span className="text-sm font-bold text-zinc-950">{label}</span>
      <input
        id={inputId}
        name={name}
        type={type}
        required
        minLength={minLength}
        autoComplete={autoComplete}
        className="h-12 rounded-full border border-zinc-200 bg-white px-4 text-base font-semibold text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-emerald-700 md:text-sm"
      />
    </label>
  );
}

export function AuthStatus({ children, tone }: AuthStatusProps) {
  const className =
    tone === "error"
      ? "bg-rose-50 text-rose-700"
      : "bg-emerald-50 text-emerald-800";

  return (
    <p
      className={`rounded-lg p-3 text-sm font-semibold leading-5 ${className}`}
      role={tone === "error" ? "alert" : "status"}
    >
      {children}
    </p>
  );
}

export function AuthLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className="font-black text-emerald-800 hover:text-zinc-950">
      {children}
    </Link>
  );
}

export function AuthSecondaryButton({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`mt-3 flex h-12 w-full items-center justify-center rounded-full border border-zinc-300 bg-white px-5 text-sm font-black text-zinc-950 transition hover:border-emerald-800 hover:text-emerald-800 ${className}`}
    >
      {children}
    </Link>
  );
}

export function getSingleParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function getAuthPath(path: string, next: string | undefined) {
  if (!next) {
    return path;
  }

  const params = new URLSearchParams({ next });

  return `${path}?${params.toString()}`;
}
