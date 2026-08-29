"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { useSession, useLogout } from "@/lib/hooks/use-auth";
import { useCategories } from "@/lib/hooks/use-categories";
import { BrandMark } from "./brand-mark";
import { PaymentIcons } from "./payment-icons";
import { RegionSwitcher } from "./region-switcher";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import type { WorkspaceInfo } from "@/lib/corvex/workspace";

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
const INSTAGRAM_HANDLE = process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE;

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2.5"
        y="2.5"
        width="19"
        height="19"
        rx="5"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" />
    </svg>
  );
}

function WhatsappGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.33 4.95L2 22l5.28-1.38a9.9 9.9 0 0 0 4.76 1.21h.01c5.46 0 9.9-4.45 9.9-9.91C21.96 6.45 17.5 2 12.04 2Zm0 18.1h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.13.82.84-3.05-.2-.31a8.2 8.2 0 0 1-1.26-4.32c0-4.53 3.7-8.22 8.25-8.22 2.2 0 4.27.86 5.83 2.41a8.16 8.16 0 0 1 2.41 5.82c0 4.53-3.7 8.18-8.24 8.18Zm4.52-6.15c-.25-.12-1.46-.72-1.68-.8-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.96-.15.16-.29.18-.53.06-.25-.12-1.04-.38-1.99-1.22-.73-.66-1.23-1.46-1.37-1.71-.15-.24-.02-.38.1-.5.11-.11.25-.29.37-.43.12-.15.16-.25.24-.41.08-.16.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.42-.14-.01-.31-.01-.47-.01a.9.9 0 0 0-.66.31c-.23.24-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.16 1.75 2.68 4.25 3.75.59.26 1.06.41 1.42.53.6.19 1.14.16 1.57.1.48-.07 1.46-.6 1.66-1.17.21-.58.21-1.08.15-1.18-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  );
}

export function StoreFooter({ workspace }: { workspace: WorkspaceInfo }) {
  const router = useRouter();
  const { data: session } = useSession();
  const logout = useLogout();
  const member = session?.member ?? null;
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const footerRef = useRef<HTMLElement>(null);
  const { data: categoriesData } = useCategories();
  const categories = categoriesData?.categories ?? [];

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".footer-col", {
        opacity: 0,
        y: 28,
        duration: 0.65,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top 90%",
          once: true,
        },
      });
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const handleSignOut = async () => {
    await logout.mutateAsync();
    router.push("/");
    router.refresh();
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setTimeout(() => {
      toast.success(`You're subscribed — welcome to ${workspace.name}.`);
      setEmail("");
      setSubmitting(false);
    }, 400);
  };

  return (
    <footer
      ref={footerRef}
      className="relative border-t border-graphite/[0.06] bg-mineral-white overflow-x-clip"
    >
      <div className="orb bg-crystal-aqua/20 w-[600px] h-[600px] -bottom-72 left-1/2 -translate-x-1/2" />

      <div className="relative site-container py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-graphite/[0.06]">
          {/* Brand + newsletter */}
          <div className="footer-col md:col-span-5">
            <Link href="/" className="inline-flex items-center mb-5">
              <BrandMark className="h-7" name={workspace.name} logoUrl={workspace.logo_url} />
            </Link>
            <p className="text-graphite/55 text-sm leading-relaxed max-w-sm">
              Quality products, thoughtfully curated — explore the full collection and find something made for you.
            </p>

            {(WHATSAPP_NUMBER || INSTAGRAM_HANDLE) && (
              <div className="mt-5 flex items-center gap-3">
                {WHATSAPP_NUMBER && (
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-graphite/[0.04] border border-graphite/[0.08] text-graphite hover:bg-graphite hover:text-mineral-white transition-colors"
                  >
                    <WhatsappGlyph className="h-4 w-4" />
                  </a>
                )}
                {INSTAGRAM_HANDLE && (
                  <a
                    href={`https://www.instagram.com/${INSTAGRAM_HANDLE}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-graphite/[0.04] border border-graphite/[0.08] text-graphite hover:bg-graphite hover:text-mineral-white transition-colors"
                  >
                    <InstagramGlyph className="h-4 w-4" />
                  </a>
                )}
              </div>
            )}

            <form onSubmit={handleSubscribe} className="mt-8 max-w-sm">
              <div className="text-[11px] text-graphite/50 mb-2.5 font-semibold uppercase tracking-wider">
                Subscribe to our newsletter
              </div>
              <div className="flex bg-white border border-graphite/[0.08] rounded-full overflow-hidden focus-within:border-crystal-aqua transition-colors">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email"
                  className="flex-1 min-w-0 bg-transparent px-5 py-3 text-[13px] text-graphite placeholder:text-graphite/35 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-1.5 bg-deep-teal text-mineral-white px-5 text-[12px] font-semibold hover:bg-crystal-aqua hover:text-graphite transition-colors disabled:opacity-60 shrink-0"
                >
                  {submitting ? "…" : "Subscribe"}
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </div>

          {/* Shop */}
          <div className="footer-col md:col-span-3">
            <p className="text-[11px] font-semibold text-deep-teal uppercase tracking-wider mb-4">
              Shop
            </p>
            <ul className="space-y-2.5">
              {categories.slice(0, 5).map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/categories/${category.slug}`}
                    className="text-[13px] text-graphite/60 hover:text-graphite transition-colors"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/products"
                  className="text-[13px] text-graphite/60 hover:text-graphite transition-colors"
                >
                  {categories.length > 0 ? "All Products" : "Shop All"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div className="footer-col md:col-span-2">
            <p className="text-[11px] font-semibold text-deep-teal uppercase tracking-wider mb-4">
              Company
            </p>
            <ul className="space-y-2.5">
              <li>
                <Link
                  href="/"
                  className="text-[13px] text-graphite/60 hover:text-graphite transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="text-[13px] text-graphite/60 hover:text-graphite transition-colors"
                >
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/#story"
                  className="text-[13px] text-graphite/60 hover:text-graphite transition-colors"
                >
                  Our Story
                </Link>
              </li>
              <li>
                <Link
                  href="/#faq"
                  className="text-[13px] text-graphite/60 hover:text-graphite transition-colors"
                >
                  FAQ
                </Link>
              </li>
              {INSTAGRAM_HANDLE && (
                <li>
                  <a
                    href={`https://www.instagram.com/${INSTAGRAM_HANDLE}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[13px] text-graphite/60 hover:text-graphite transition-colors"
                  >
                    Instagram
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Account */}
          <div className="footer-col md:col-span-2">
            <p className="text-[11px] font-semibold text-deep-teal uppercase tracking-wider mb-4">
              Account
            </p>
            <ul className="space-y-2.5">
              {member ? (
                <>
                  <li>
                    <Link
                      href="/account"
                      className="text-[13px] text-graphite/60 hover:text-graphite transition-colors"
                    >
                      My Account
                    </Link>
                  </li>
                  <li>
                    <button
                      onClick={handleSignOut}
                      className="text-[13px] text-graphite/60 hover:text-graphite transition-colors"
                    >
                      Log Out
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link
                      href="/login"
                      className="text-[13px] text-graphite/60 hover:text-graphite transition-colors"
                    >
                      Log In
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/signup"
                      className="text-[13px] text-graphite/60 hover:text-graphite transition-colors"
                    >
                      Sign Up
                    </Link>
                  </li>
                </>
              )}
              <li>
                <Link
                  href="/cart"
                  className="text-[13px] text-graphite/60 hover:text-graphite transition-colors"
                >
                  Cart
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <PaymentIcons />
            <RegionSwitcher />
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center gap-3 pt-6 border-t border-graphite/[0.06]">
            <p className="text-[12px] text-graphite/40 text-center md:text-right">
              {new Date().getFullYear()} &copy; {workspace.name}. All rights reserved.
            </p>
            {WHATSAPP_NUMBER && (
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[12px] text-graphite/40 hover:text-graphite transition-colors"
              >
                Contact us on WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
