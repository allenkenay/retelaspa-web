import { Fragment } from "react";
import type { IconType } from "react-icons";
import { FaRegCheckCircle, FaTint, FaWind, FaTshirt } from "react-icons/fa";

type ProcessStep = {
  title: string;
  subtitle: string;
  icon: IconType;
};

const processSteps: ProcessStep[] = [
  {
    title: "Selección",
    subtitle: "Seleccionamos cada prenda por calidad, estilo y estado.",
    icon: FaRegCheckCircle,
  },
  {
    title: "Lavado",
    subtitle: "Lavado cuidadoso de cada prenda para su nuevo uso.",
    icon: FaTint,
  },
  {
    title: "Secado",
    subtitle: "Secado controlado para mantener forma y color.",
    icon: FaWind,
  },
  {
    title: "Planchado",
    subtitle: "Planchado cuidadoso para entregar ropa lista para usar.",
    icon: FaTshirt,
  },
];

export default function ProcessTimeline() {
  return (
    <section id="proceso" className="w-full bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#41664f] uppercase">
            Ciclo Retela
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-zinc-900 sm:text-4xl">
            Cómo preparamos cada prenda
          </h2>
        </div>

        <div className="hidden items-start md:grid md:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] md:gap-3">
          {processSteps.map((step, index) => {
            const StepIcon = step.icon;
            const isLast = index === processSteps.length - 1;

            return (
              <Fragment key={step.title}>
                <article
                  className="rounded-xl border border-zinc-200 bg-zinc-50 p-5 text-center"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#41664f] text-white">
                    <StepIcon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-zinc-900">{step.title}</h3>
                  <p className="mt-2 text-sm text-zinc-600">{step.subtitle}</p>
                </article>

                {!isLast && (
                  <div className="pt-7" aria-hidden="true">
                    <div className="h-1 w-16 rounded-full bg-[#8ea99b]" />
                  </div>
                )}
              </Fragment>
            );
          })}
        </div>

        <div className="space-y-5 md:hidden">
          {processSteps.map((step, index) => {
            const StepIcon = step.icon;
            const isLast = index === processSteps.length - 1;

            return (
              <div key={`${step.title}-mobile`} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#41664f] text-white">
                    <StepIcon className="h-5 w-5" />
                  </div>
                  {!isLast && <div className="mt-2 h-full w-0.5 bg-[#8ea99b]" aria-hidden="true" />}
                </div>
                <article className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                  <h3 className="text-base font-semibold text-zinc-900">{step.title}</h3>
                  <p className="mt-1 text-sm text-zinc-600">{step.subtitle}</p>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
