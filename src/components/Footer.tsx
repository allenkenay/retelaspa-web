import Image from "next/image";
import Link from "next/link";
import { FaInstagram } from "react-icons/fa";
import { MdOutlineEmail } from "react-icons/md";

const nav = [
  { label: "Inicio", href: "/#home" },
  { label: "Ropa", href: "/#productos" },
  { label: "Proceso", href: "/#proceso" },
  { label: "Reseñas", href: "/#testimonios" },
  { label: "Gift Card", href: "/#giftcard" },
  { label: "Políticas", href: "/politicas" },
  { label: "Seguimiento", href: "/seguimiento" },
];

const social = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/retelamodacircular/",
    icon: FaInstagram,
  },
  {
    label: "Email",
    href: "mailto:retelamodacircular@gmail.com",
    icon: MdOutlineEmail,
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="w-full bg-zinc-900 text-white">
      {/* Main grid */}
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-3">

          {/* Brand */}
          <div className="flex flex-col gap-4">
            <Image
              src="/logo-blanco.png"
              alt="Retela Moda Circular"
              width={140}
              height={48}
              className="h-12 w-auto object-contain"
            />
            <p className="max-w-xs text-sm leading-relaxed text-zinc-400">
              Ropa americana de segunda mano, seleccionada, lavada y lista para
              usar. Moda circular que cuida el planeta y tu bolsillo.
            </p>
            <div className="flex gap-3">
              {social.map(({ label, href, icon: Icon }) => (
                <Link
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-700 text-zinc-400 transition hover:border-[#41664f] hover:text-[#a8d5b5]"
                >
                  <Icon className="h-4 w-4" />
                </Link>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <p className="mb-4 text-xs font-semibold tracking-widest text-zinc-500 uppercase">
              Navegación
            </p>
            <ul className="flex flex-col gap-2.5">
              {nav.map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-sm text-zinc-400 transition hover:text-white"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div id="contacto">
            <p className="mb-4 text-xs font-semibold tracking-widest text-zinc-500 uppercase">
              Contacto
            </p>
            <ul className="flex flex-col gap-3 text-sm text-zinc-400">
              <li>
                <Link
                  href="https://www.instagram.com/retelamodacircular/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 transition hover:text-white"
                >
                  <FaInstagram className="h-4 w-4 shrink-0" />
                  @retelamodacircular
                </Link>
              </li>
              <li>
                <Link
                  href="mailto:retelamodacircular@gmail.com"
                  className="flex items-center gap-2 transition hover:text-white"
                >
                  <MdOutlineEmail className="h-4 w-4 shrink-0" />
                  retelamodacircular@gmail.com
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-zinc-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-zinc-500 sm:flex-row sm:px-6 lg:px-8">
          <span>
            © {year} Retela Moda Circular — Marca registrada INAPI
          </span>
          <span>
            Desarrollado por{" "}
            <span className="text-zinc-300">Grupo PST Ingeniería SpA</span>
          </span>
        </div>
      </div>
    </footer>
  );
}

