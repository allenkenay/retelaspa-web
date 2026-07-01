import Link from "next/link";

type Category = {
  name: string;
  range: string;
  note: string;
};

const categories: Category[] = [
  {
    name: "Ropa deportiva",
    range: "Desde $10.000",
    note: "Poleras, buzos y conjuntos de marcas americanas y europeas.",
  },
  {
    name: "Blazers y Abrigos",
    range: "Desde $10.000",
    note: "Prendas de calidad, ideales para renovar tu armario con estilo.",
  },
  {
    name: "Jeans y Pantalones",
    range: "Desde $11.990",
    note: "Fit clásico, oversize y tendencias actuales.",
  },
  {
    name: "Vestidos y Faldas",
    range: "Desde $9.990",
    note: "Prendas únicas seleccionadas por estilo y estado.",
  },
];

const howToBuy = [
  "Revisa historias de nuestro Instagram.",
  "Responde a la historia de la prenda que te gustó.",
  "Confirmamos disponibilidad, pago y envío a todo Chile.",
];

export default function FeaturedProducts() {
  const instagramUrl = "https://www.instagram.com/retelamodacircular/";

  return (
    <section id="productos" className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#41664f] uppercase">Catálogo vivo</p>
            <h2 className="mt-3 text-3xl font-semibold text-zinc-900 sm:text-4xl">Nuevas llegadas cada semana</h2>
            <p className="mt-3 max-w-2xl text-zinc-600">
              Trabajamos con prendas únicas de ropa americana y europea. En vez de tienda fija,
              mantenemos una vitrina dinámica por categorías para mostrar el estilo y rango de
              precios disponible.
            </p>
          </div>
          <Link
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center rounded-md bg-[#41664f] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#355241]"
          >
            Ver últimos ingresos en Instagram
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <article key={category.name} className="rounded-xl border border-zinc-200 bg-zinc-50 p-5">
              <p className="text-xs font-semibold tracking-[0.12em] text-[#41664f] uppercase">{category.range}</p>
              <h3 className="mt-2 text-lg font-semibold text-zinc-900">{category.name}</h3>
              <p className="mt-2 text-sm text-zinc-600">{category.note}</p>
              <p className="mt-4 text-xs font-medium text-zinc-500">Stock por unidades únicas.</p>
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 p-5 sm:p-6">
          <p className="text-sm font-semibold tracking-[0.12em] text-zinc-900 uppercase">¿Cómo comprar?</p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {howToBuy.map((step, index) => (
              <div key={step} className="rounded-lg border border-zinc-200 bg-white p-4">
                <p className="text-xs font-semibold text-[#41664f]">Paso {index + 1}</p>
                <p className="mt-1 text-sm text-zinc-700">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
