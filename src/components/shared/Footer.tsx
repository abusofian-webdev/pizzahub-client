import React from "react";
import Link from "next/link";
import { Pizza, Mail, Phone, MapPin, Globe, Share2 } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-[#F2E4D5] dark:border-[#33211E] bg-[#FFFBF5] dark:bg-[#140D0C] pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10">
          {/* Brand & Description */}
          <div className="space-y-3">
            <Link
              href="/"
              className="flex items-center gap-2 text-xl font-bold text-[#D92B2B] dark:text-[#EF4444]"
            >
              <span className="p-1.5 rounded-lg bg-[#D92B2B] text-white">
                <Pizza className="h-5 w-5" />
              </span>
              <span>PizzaHub</span>
            </Link>
            <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC] leading-relaxed">
              Handcrafted wood-fired and oven-baked pizzas delivered piping hot from trusted local kitchens straight to your doorstep.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1F1412] dark:text-[#FFFBF5]">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm text-[#6B5752] dark:text-[#C7B2AC]">
              <li>
                <Link href="/" className="hover:text-[#D92B2B] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/menu" className="hover:text-[#D92B2B] transition-colors">
                  Browse Menu
                </Link>
              </li>
              <li>
                <Link href="/sign-in" className="hover:text-[#D92B2B] transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/sign-up" className="hover:text-[#D92B2B] transition-colors">
                  Become a Partner / Sign Up
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1F1412] dark:text-[#FFFBF5]">
              Contact Us
            </h3>
            <ul className="space-y-2.5 text-sm text-[#6B5752] dark:text-[#C7B2AC]">
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#F97316] shrink-0" />
                <span>42 Oven Street, Gulshan, Dhaka</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#F97316] shrink-0" />
                <span>+880 1700-000000</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#F97316] shrink-0" />
                <span>support@pizzahub.example</span>
              </li>
            </ul>
          </div>

          {/* Social Links (New X Logo) */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1F1412] dark:text-[#FFFBF5]">
              Follow Us
            </h3>
            <p className="text-sm text-[#6B5752] dark:text-[#C7B2AC]">
              Stay updated with daily pizza drops and vendor specials.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {/* New X Logo */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X (formerly Twitter)"
                className="h-9 w-9 rounded-full border border-[#F2E4D5] dark:border-[#33211E] flex items-center justify-center hover:border-[#D92B2B] hover:text-[#D92B2B] transition-colors"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 fill-current"
                  aria-hidden="true"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="h-9 w-9 rounded-full border border-[#F2E4D5] dark:border-[#33211E] flex items-center justify-center hover:border-[#D92B2B] hover:text-[#D92B2B] transition-colors"
              >
                <Share2 className="h-4 w-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Community"
                className="h-9 w-9 rounded-full border border-[#F2E4D5] dark:border-[#33211E] flex items-center justify-center hover:border-[#D92B2B] hover:text-[#D92B2B] transition-colors"
              >
                <Globe className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-[#F2E4D5] dark:border-[#33211E] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B5752] dark:text-[#C7B2AC]">
          <p>© 2026 PizzaHub. All rights reserved.</p>
          <p>Crafted with fresh ingredients &amp; care.</p>
        </div>
      </div>
    </footer>
  );
}