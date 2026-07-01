
"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const instagramUrl = "https://www.instagram.com/retelamodacircular/";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { href: "/#home", label: "Inicio" },
    { href: "/#productos", label: "Ropa" },
    { href: "/#testimonios", label: "Reseñas" },
    { href: "/#contacto", label: "Contacto" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-200/70 bg-white/95 backdrop-blur transition-all duration-300">
      <div className={`hidden border-b border-zinc-200/80 md:block transition-all duration-300 ${isScrolled ? "h-0 overflow-hidden" : "h-10"}`}>
        <div className="mx-auto flex h-10 max-w-7xl items-center justify-between px-6 lg:px-8">
          <p className="text-xs font-medium tracking-[0.12em] text-zinc-600 uppercase">
            Enviamos a Todo Chile. Paga al Recibir - Venta Directa a través de instagram @retelamodacircular
          </p>
          <div className="flex items-center gap-5 text-xs font-semibold text-zinc-600">
            <Link href="/politicas" className="transition-colors hover:text-zinc-900">
              Sobre Envios
            </Link>
            <Link
              href="/seguimiento"
              className="transition-colors hover:text-zinc-900"
            >
              Seguimiento
            </Link>
          </div>
        </div>
      </div>

      <nav className={`mx-auto flex max-w-7xl items-center px-4 sm:px-6 lg:px-8 transition-all duration-300 ${
        isScrolled ? "h-16 py-2" : "h-24 py-4"
      }`}>
        <Link href="/" className="shrink-0" aria-label="Ir al inicio">
          <Image
            src="/logo.png"
            alt="Retela Spa"
            width={152}
            height={40}
            className={`w-auto object-contain transition-all duration-300 ${
              isScrolled ? "h-8" : "h-12"
            }`}
            priority
          />
        </Link>

        <ul className="ml-8 hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="inline-flex h-10 items-center rounded-md px-4 text-sm font-semibold tracking-[0.08em] text-zinc-700 uppercase transition-colors hover:bg-zinc-100 hover:text-zinc-950"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto hidden items-center gap-3 lg:flex">
          <Link
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center rounded-md border border-zinc-300 px-4 text-sm font-semibold text-zinc-700 transition-colors hover:border-zinc-400 hover:bg-zinc-50 hover:text-zinc-950"
          >
            Contactanos
          </Link>
          <Link
            href="/#productos"
            className="inline-flex h-10 items-center rounded-md bg-[#41664f] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#355241]"
          >
            Ver Coleccion
          </Link>
        </div>

        <button
          type="button"
          aria-label={isMobileMenuOpen ? "Cerrar menu" : "Abrir menu"}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-nav"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          className="relative ml-auto inline-flex h-11 w-11 items-center justify-center rounded-md border border-zinc-300 text-zinc-800 transition-colors hover:bg-zinc-100 lg:hidden"
        >
          <span className="sr-only">Menu</span>
          <span
            className={`absolute h-0.5 w-5 bg-current transition-transform ${
              isMobileMenuOpen ? "rotate-45" : "-translate-y-1.5"
            }`}
          />
          <span
            className={`h-0.5 w-5 bg-current transition-opacity ${
              isMobileMenuOpen ? "opacity-0" : "opacity-100"
            }`}
          />
          <span
            className={`absolute h-0.5 w-5 bg-current transition-transform ${
              isMobileMenuOpen ? "-rotate-45" : "translate-y-1.5"
            }`}
          />
        </button>
      </nav>

      <div
        id="mobile-nav"
        className={`${isMobileMenuOpen ? "block" : "hidden"} border-t border-zinc-200 bg-white px-4 pb-5 pt-4 lg:hidden`}
      >
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={`${item.href}-mobile`}>
              <Link
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block rounded-md px-3 py-2.5 text-sm font-semibold tracking-[0.06em] text-zinc-700 uppercase transition-colors hover:bg-zinc-100 hover:text-zinc-950"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-4 grid grid-cols-1 gap-2">
          <Link
            href="/#productos"
            onClick={() => setIsMobileMenuOpen(false)}
            className="inline-flex h-10 items-center justify-center rounded-md bg-[#41664f] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#355241]"
          >
            Ver Coleccion
          </Link>
          <Link
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsMobileMenuOpen(false)}
            className="inline-flex h-10 items-center justify-center rounded-md border border-zinc-300 px-4 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
          >
            Contactanos
          </Link>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3 text-xs font-medium text-zinc-600">
          <Link
            href="/politicas"
            onClick={() => setIsMobileMenuOpen(false)}
            className="transition-colors hover:text-zinc-900"
          >
            Sobre Envios
          </Link>
          <Link
            href="/seguimiento"
            onClick={() => setIsMobileMenuOpen(false)}
            className="transition-colors hover:text-zinc-900"
          >
            Seguimiento
          </Link>
        </div>
      </div>
    </header>
  );
}
