import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export const metadata: Metadata = {
  title: "Políticas de Envío, Compra y Devolución",
  description:
    "Conoce las políticas de envíos, compras, cambios y devoluciones de Retela Moda Circular.",
  alternates: {
    canonical: "/politicas",
  },
};

const shippingPolicies = [
  "Realizamos envíos a todo Chile mediante operadores logísticos externos.",
  "El costo de envío siempre será por pagar y será responsabilidad del cliente al recibir el producto; el valor depende de la comuna y región de destino.",
  "El plazo estimado de despacho es de 1 a 3 días hábiles para preparación y entrega al proveedor de transporte.",
  "Una vez enviado el pedido, recibirás información de seguimiento por el canal acordado.",
  "No somos responsables por demoras atribuibles al proveedor de transporte, eventos climáticos o contingencias externas.",
];

const purchasePolicies = [
  "La compra se considera confirmada una vez acreditado el pago y validada la disponibilidad de la prenda.",
  "Trabajamos con prendas únicas; si un producto ya no está disponible, te contactaremos para ofrecer alternativa o reembolso.",
  "Los precios publicados incluyen IVA cuando corresponda y pueden cambiar sin aviso previo.",
  "Antes de comprar, revisa descripción, medidas y estado de cada prenda para asegurar una decisión informada.",
  "Si tienes dudas de talla o estado, puedes escribirnos antes de pagar para asistencia personalizada.",
];

const returnPolicies = [
  "Por tratarse de prendas únicas de segunda mano seleccionadas, no realizamos devoluciones por gusto, talla o cambio de opinión.",
  "Si recibes una prenda con un defecto no informado previamente, debes contactarnos dentro de las primeras 48 horas desde la recepción.",
  "En casos aprobados, evaluaremos cambio por otra prenda disponible o reembolso parcial/total según corresponda.",
  "Para solicitar revisión, debes adjuntar evidencia (fotos o video) del producto y del empaque recibido.",
  "No aplican cambios o devoluciones en productos usados, lavados o alterados por el cliente.",
];

export default function PoliciesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <header className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#41664f] uppercase">
            Información importante
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-zinc-900 sm:text-4xl">
            Políticas de Envío, Compra y Devolución
          </h1>
          <p className="mt-4 text-zinc-600">
            Estas políticas regulan las compras realizadas en Retela Moda Circular.
            Al comprar, aceptas los términos descritos en esta página.
          </p>
        </header>

        <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
          <h2 className="text-2xl font-semibold text-zinc-900">Políticas de Envío</h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-700 sm:text-base">
            {shippingPolicies.map((policy) => (
              <li key={policy} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#41664f]" />
                <span>{policy}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
          <h2 className="text-2xl font-semibold text-zinc-900">Políticas de Compra</h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-700 sm:text-base">
            {purchasePolicies.map((policy) => (
              <li key={policy} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#41664f]" />
                <span>{policy}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
          <h2 className="text-2xl font-semibold text-zinc-900">Políticas de Devolución</h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-700 sm:text-base">
            {returnPolicies.map((policy) => (
              <li key={policy} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#41664f]" />
                <span>{policy}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-zinc-900">Canales de contacto</h2>
          <p className="mt-3 text-zinc-600">
            Si necesitas ayuda con un pedido o una solicitud de postventa, escríbenos por Instagram o correo.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="https://www.instagram.com/retelamodacircular/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center rounded-md bg-[#41664f] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#355241]"
            >
              Escribir por Instagram
            </Link>
            <Link
              href="mailto:retelamodacircular@gmail.com"
              className="inline-flex h-10 items-center rounded-md border border-zinc-300 px-4 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100"
            >
              Enviar correo
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
