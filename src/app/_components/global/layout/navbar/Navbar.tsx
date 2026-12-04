"use client";

import UserMenu from "./User";
import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";

interface NavbarProps {
  title?: string;
  logoSrc?: string;
}

export default function Navbar({
  title = "Audio Marker",
  logoSrc,
}: NavbarProps) {
  const t = useTranslations("Navbar");

  return (
    <header className="sticky top-0 z-40 w-full border-b border-separator bg-background/70 backdrop-blur-lg">
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-6">
        <Link href="/" className="flex items-center gap-2">
          {logoSrc ? (
            <Image
              height={32}
              width={32}
              src={logoSrc}
              alt={t("logoAlt")}
              className="h-8 w-8 object-contain"
            />
          ) : (
            <Image
              height={32}
              width={32}
              src="/audio-marker-logo.svg"
              alt={t("applicationLogo")}
              className="h-8 w-8 object-contain transition-transform hover:scale-105"
            />
          )}
          <span className="font-bold text-inherit">{title}</span>
        </Link>

        <UserMenu />
      </nav>
    </header>
  );
}
