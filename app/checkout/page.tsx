import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { SiteHeader } from "@/components/storefront/site-header";
import { getCurrentProfile } from "@/lib/admin/auth";
import { getCustomerProfile, listCustomerAddresses } from "@/lib/customer/account";
import { getTurnstileSiteKey } from "@/lib/security/turnstile";

import { CheckoutClient } from "./checkout-client";

export const metadata: Metadata = {
  title: "Checkout | SAHA",
  description:
    "Place a cash on delivery order with Saudi delivery details and server-validated totals.",
};

export default async function CheckoutPage() {
  const session = await getCurrentProfile();

  if (!session) {
    redirect("/login?next=/checkout");
  }

  if (session.role === "admin") {
    redirect("/admin");
  }

  const [profile, addresses] = await Promise.all([
    getCustomerProfile(session.userId),
    listCustomerAddresses(session.userId),
  ]);
  const defaultAddress = addresses.find((address) => address.isDefault) ?? addresses[0];
  const turnstileSiteKey = getTurnstileSiteKey();

  return (
    <>
      <SiteHeader />
      <main className="store-page">
        <section className="store-shell py-6">
          <div className="market-panel p-5 sm:p-6">
            <p className="editorial-kicker">Cash on delivery</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Confirm your COD order
            </h1>
            <p className="mt-3 max-w-2xl text-sm font-semibold leading-7 text-slate-600">
              Enter Saudi delivery details. Final totals and inventory are
              recalculated on the server before your COD order is created.
            </p>
          </div>
          <CheckoutClient
            turnstileSiteKey={turnstileSiteKey}
            savedAddresses={addresses.map((address) => ({
              id: address.id,
              label: address.label,
              recipientName: address.recipientName,
              phone: address.phone,
              cityRegion: address.cityRegion,
              deliveryAddress: address.deliveryAddress,
              isDefault: address.isDefault,
            }))}
            defaultValues={{
              customerName:
                defaultAddress?.recipientName ?? profile?.fullName ?? "",
              customerPhone: defaultAddress?.phone ?? profile?.phone ?? "",
              cityRegion: defaultAddress?.cityRegion ?? "",
              deliveryAddress: defaultAddress?.deliveryAddress ?? "",
            }}
          />
        </section>
      </main>
    </>
  );
}
