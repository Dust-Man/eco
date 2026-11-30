import { forwardRef } from "react";
import { SECCIONES } from "../content/sections";
import { TarjetaSistema } from "./TarjetaSistema";
import { Equipo } from "./Equipo";

/** Secciones HTML que dan altura al scroll; cada una tiene su tarjeta, coordinada con la escena 3D. */
export const Sections = forwardRef<HTMLElement>(function Sections(_, ref) {
  return (
    <main ref={ref} className="secciones">
      {SECCIONES.map((s, i) => (
        <section
          key={s.id}
          id={s.id}
          data-seccion={i}
          className={`seccion seccion--${s.lado} ${i === 0 ? "seccion--portada" : ""} ${s.especial ? `seccion--${s.especial}` : ""}`}
          aria-label={s.titulo}
        >
          {s.especial === "equipo" ? (
            <Equipo />
          ) : (
            <div className="seccion__fijo">
              {i === 0 ? (
                <header data-tarjeta className="portada">
                  <p className="portada__kicker">Parque inteligente · Internet de las Cosas</p>
                  <h1 className="portada__titulo">
                    <span className="lima">Eco</span>Monitor
                  </h1>
                  <p className="portada__texto">{s.texto}</p>
                </header>
              ) : s.sistema ? (
                <TarjetaSistema id={s.sistema} indice={i} titulo={s.titulo} texto={s.texto} />
              ) : s.especial === "dashboard" ? (
                <article className="tarjeta tarjeta--visible tarjeta--ancha">
                  <p className="tarjeta__kicker">{String(i).padStart(2, "0")} · {s.etiqueta}</p>
                  <h2 className="tarjeta__titulo">{s.titulo}</h2>
                  <p className="tarjeta__texto">{s.texto}</p>
                </article>
              ) : (
                <article data-tarjeta className="tarjeta">
                  <p className="tarjeta__kicker">
                    {String(i).padStart(2, "0")} · {s.etiqueta}
                  </p>
                  <h2 className="tarjeta__titulo">{s.titulo}</h2>
                  <p className="tarjeta__texto">{s.texto}</p>
                </article>
              )}
              {i === 0 && (
                <p data-pista className="portada__scroll" aria-hidden="true">
                  Desliza para construirlo ↓
                </p>
              )}
            </div>
          )}
        </section>
      ))}
    </main>
  );
});
