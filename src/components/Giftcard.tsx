import { FaGift, FaInstagram } from "react-icons/fa";
import GiftCardValidator from "@/components/GiftCardValidator";

const amounts = ["$10.000", "$20.000", "$30.000", "$50.000"];

export default function Giftcard() {
  return (
    <section
      id="giftcard"
      className="relative w-full overflow-hidden bg-[#41664f] py-20 px-4 sm:px-6 lg:px-8"
    >
      {/* Decorative blobs */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-white/5 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-white/5 blur-3xl"
      />

      <div className="relative mx-auto flex max-w-5xl flex-col items-center gap-10 lg:flex-row lg:items-stretch lg:gap-16">
        {/* Left: copy */}
        <div className="flex flex-1 flex-col justify-center text-white">
          <span className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-widest uppercase">
            <FaGift className="h-3.5 w-3.5" />
            Gift Card
          </span>
          <h2 className="text-4xl font-bold leading-tight sm:text-5xl">
            Regala moda<br />
            <span className="text-[#a8d5b5]">circular</span>
          </h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-white/80">
            Dale a alguien especial la libertad de elegir su prenda favorita.
            Nuestras gift cards se entregan por WhatsApp al instante y son
            válidas para cualquier prenda de nuestra colección.
          </p>

          <ul className="mt-7 flex flex-col gap-2.5 text-sm text-white/80">
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#a8d5b5]" />
              Envío inmediato por WhatsApp
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#a8d5b5]" />
              Válida para toda la colección
            </li>
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#a8d5b5]" />
              asignado por retela al comprar una giftcard
            </li>
          </ul>
        </div>

        {/* Right: card visual + CTA */}
        <div className="flex flex-1 flex-col gap-6">
          {/* Gift card mockup */}
          <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-[#2e4e3a] to-[#1a3027] p-6 shadow-2xl">
            <div
              aria-hidden
              className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/5"
            />
            <div
              aria-hidden
              className="absolute -bottom-6 -left-6 h-28 w-28 rounded-full bg-white/5"
            />
            <div className="relative flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-widest text-white/50 uppercase">
                  Retela Moda Circular
                </span>
                <FaGift className="h-6 w-6 text-[#a8d5b5]" />
              </div>
              <p className="text-4xl font-bold text-white">Gift Card</p>
              <div className="flex gap-2 flex-wrap">
                {amounts.map((amt) => (
                  <span
                    key={amt}
                    className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm font-medium text-white"
                  >
                    {amt}
                  </span>
                ))}
              </div>
              <p className="text-xs text-white/40">
                Válida para toda la colección · asignado por retela al comprar una giftcard
              </p>
            </div>
          </div>

          {/* CTA */}
          <a
            href="https://www.instagram.com/retelamodacircular/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white py-4 text-sm font-bold text-[#41664f] shadow-lg transition hover:bg-[#a8d5b5]"
          >
            <FaInstagram className="h-5 w-5" />
            Solicitar por Instagram
          </a>
          <p className="text-center text-xs text-white/50">
            También puedes escribirnos directamente por Instagram @retelamodacircular
          </p>

          <GiftCardValidator />
        </div>
      </div>
    </section>
  );
}
