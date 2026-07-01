"use client";

import Link from "next/link";
import { FaInstagram } from "react-icons/fa";

const instagramUrl = "https://www.instagram.com/retelamodacircular/";

// Shortcodes extraídos de las URLs de los reels
const reelShortcodes = [
  "DX-Z-rtNLD9",
  "DWo1Q6QjnH3",
  "DOg-mDCj4bn",
];

export default function Testimonials() {
  return (
    <section id="testimonios" className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#41664f] uppercase">
              Testimonios 100% reales
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-zinc-900 sm:text-4xl">
              Reels de Instagram
            </h2>
            <p className="mt-3 max-w-2xl text-zinc-600">
              Mira nuestros reels con los mejores looks de temporada directamente desde Instagram.
            </p>
          </div>

          <Link
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#41664f] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#355241]"
          >
            <FaInstagram className="h-4 w-4" />
            Ver perfil @retelamodacircular
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {reelShortcodes.map((code) => (
            <div key={code} className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
              <iframe
                src={`https://www.instagram.com/reel/${code}/embed/`}
                width="100%"
                height="650"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                title={`Instagram Reel ${code}`}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
