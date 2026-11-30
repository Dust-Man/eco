import { SISTEMAS, type SistemaId } from "../config/maqueta";
import { MUESTRA, categoriaAQI } from "../data/muestra";

/** Dato "en vivo" de cada sistema. En el checkpoint 3 viene de /api/estado; por ahora, de los datos de muestra. */
function datoDe(id: SistemaId): { etiqueta: string; valor: string; unidad?: string; color?: string } {
  const k = MUESTRA.kpi;
  switch (id) {
    case "riego":
      return { etiqueta: "Humedad del suelo", valor: k.humedad.toFixed(1), unidad: "lectura" };
    case "luz":
      return { etiqueta: "Luz ambiental", valor: k.luz.toFixed(1), unidad: "lectura" };
    case "aire": {
      const c = categoriaAQI(k.aqi);
      return { etiqueta: "Calidad del aire", valor: Math.round(k.aqi).toString(), unidad: `AQI · ${c.nombre}`, color: c.color };
    }
    case "fuego":
      return { etiqueta: "Alertas de incendio", valor: k.alertas.toString(), unidad: "en el periodo" };
    case "bebedero":
      return { etiqueta: "Vasos detectados", valor: k.vasos.toString(), unidad: "botellas ahorradas" };
  }
}

export function TarjetaSistema({ id, indice, titulo, texto }: { id: SistemaId; indice: number; titulo: string; texto: string }) {
  const s = SISTEMAS.find((x) => x.id === id)!;
  const d = datoDe(id);
  return (
    <article data-tarjeta className="tarjeta tarjeta--sistema">
      <p className="tarjeta__kicker">
        Sistema {s.numero} de 5 · {s.zona}
      </p>
      <h2 className="tarjeta__titulo">{titulo}</h2>
      <p className="tarjeta__texto">{texto}</p>
      <ol className="cadena" aria-label="Cómo funciona">
        <li>
          <span className="cadena__rol">Sensor</span>
          {s.sensor}
        </li>
        <li>
          <span className="cadena__rol">NodeMCU {s.nodeMcu}</span>
          ESP8266 · Wi-Fi
        </li>
        <li>
          <span className="cadena__rol">Actuador</span>
          {s.actuador}
        </li>
      </ol>
      <div className="tarjeta__pie">
        <div className="dato">
          <span className="dato__etiqueta">
            {d.etiqueta} <span className="dato__muestra">· datos de muestra</span>
          </span>
          <span className="dato__valor" style={d.color ? { color: d.color } : undefined}>
            {d.valor} <small>{d.unidad}</small>
          </span>
        </div>
        <img className="tarjeta__foto" src={`${s.foto}_mini.jpg`} alt={`Foto real del sistema de ${s.nombre.toLowerCase()} en la maqueta`} loading="lazy" width={96} height={96} />
      </div>
      <span className="sr-only">Sección {indice}</span>
    </article>
  );
}
