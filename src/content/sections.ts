import type { SistemaId } from "../config/maqueta";

export type Lado = "izquierda" | "derecha" | "centro";
type V3 = [number, number, number];

export interface Seccion {
  id: string;
  /** Capítulo de la narrativa (los 5 sistemas comparten el capítulo 6). Se usa para los puntos del indicador. */
  capitulo: number;
  etiqueta: string; // texto corto del indicador lateral
  titulo: string;
  texto: string;
  lado: Lado; // dónde va la tarjeta en escritorio; el modelo se desplaza al lado contrario
  sistema?: SistemaId;
  /** Toma de cámara: posición y punto al que mira (cm). */
  camara: { pos: V3; mira: V3 };
  /** Toma intermedia dentro de la sección (recorrido): la cámara viaja de `camara` a `camaraFin` mientras se lee. */
  camaraFin?: { pos: V3; mira: V3 };
  /** Fracción de la sección en la que la cámara se queda quieta (por defecto 0.5). */
  retencion?: number;
  /** Se puede girar la maqueta arrastrando en esta sección. */
  girable?: boolean;
  /** Sección con contenido HTML propio (no una tarjeta simple). */
  especial?: "dashboard" | "equipo";
}

export const SECCIONES: Seccion[] = [
  {
    id: "plano",
    capitulo: 1,
    etiqueta: "Plano",
    titulo: "EcoMonitor",
    texto: "Un parque inteligente a escala que se cuida solo. Cinco sensores, cinco NodeMCU y una base de datos que nunca duerme.",
    lado: "centro",
    retencion: 0.12, // la cámara empieza a bajar casi en cuanto suben los muros
    camara: { pos: [0, 118, 0.6], mira: [0, 0, 0] },
  },
  {
    id: "extrusion",
    capitulo: 2,
    etiqueta: "Extrusión",
    titulo: "Del plano a la maqueta",
    texto: "Una caja de MDF de 60 × 45 cm cortada en láser con uniones de caja. Dos niveles: arriba el parque, abajo la electrónica protegida.",
    lado: "izquierda",
    girable: true,
    camara: { pos: [74, 58, 96], mira: [0, 3, 0] },
  },
  {
    id: "fisico-digital",
    capitulo: 3,
    etiqueta: "Físico a digital",
    titulo: "De lo físico a lo digital",
    texto: "Medimos la maqueta real pieza por pieza y la reconstruimos en 3D, en el mismo ángulo de la foto.",
    lado: "derecha",
    retencion: 0.8,
    camara: { pos: [0, 62, 70], mira: [0, 6, 2] },
  },
  {
    id: "materiales",
    capitulo: 4,
    etiqueta: "Materiales",
    titulo: "Materiales y vida",
    texto: "Pasto y grava con las texturas reales de la maqueta, PLA terracota satinado, PLA blanco mate y una pantalla LCD que sí brilla.",
    lado: "izquierda",
    retencion: 0.75,
    girable: true,
    camara: { pos: [-62, 34, 62], mira: [0, 9, 0] },
  },
  {
    id: "recorrido",
    capitulo: 5,
    etiqueta: "Recorrido",
    titulo: "Entra al parque",
    texto: "A la altura de los ojos de un visitante a escala, unos 2 cm sobre el camino de grava.",
    lado: "izquierda",
    retencion: 0,
    camara: { pos: [-33, 11.2, -1.8], mira: [-10, 11, -1.8] },
    camaraFin: { pos: [14, 11.4, -1.8], mira: [34, 11.2, 1] },
  },
  {
    id: "riego",
    capitulo: 6,
    etiqueta: "Los 5 sistemas",
    titulo: "Riego",
    texto: "Cuando el suelo se seca, la bomba riega el llano de pasto.",
    lado: "izquierda",
    sistema: "riego",
    retencion: 0.6,
    camara: { pos: [-4, 22, 6], mira: [-16, 9.5, -10.5] },
  },
  {
    id: "luz",
    capitulo: 6,
    etiqueta: "Los 5 sistemas",
    titulo: "Iluminación",
    texto: "El LDR detecta la oscuridad y la tira LED se enciende, LED por LED.",
    lado: "derecha",
    sistema: "luz",
    retencion: 0.6,
    camara: { pos: [-22, 15, 13], mira: [-4, 9.5, -1] },
  },
  {
    id: "aire",
    capitulo: 6,
    etiqueta: "Los 5 sistemas",
    titulo: "Calidad del aire",
    texto: "El MQ-135 mide el aire y la pantalla del letrero lo dice en voz alta.",
    lado: "izquierda",
    sistema: "aire",
    retencion: 0.6,
    camara: { pos: [19, 16, -3], mira: [13.5, 13.4, -19.4] },
  },
  {
    id: "fuego",
    capitulo: 6,
    etiqueta: "Los 5 sistemas",
    titulo: "Alerta de fuego",
    texto: "Si el sensor ve una flama entre las hojas secas, el buzzer suena.",
    lado: "derecha",
    sistema: "fuego",
    retencion: 0.6,
    camara: { pos: [-10, 18, 36], mira: [-22, 11, 16.5] },
  },
  {
    id: "bebedero",
    capitulo: 6,
    etiqueta: "Los 5 sistemas",
    titulo: "Bebedero",
    texto: "Acerca tu vaso: el sensor lo detecta, el servo gira y sale agua. Cada vaso es una botella de plástico menos.",
    lado: "izquierda",
    sistema: "bebedero",
    retencion: 0.6,
    camara: { pos: [34, 17, 30], mira: [23, 12, 13] },
  },
  {
    id: "explotada",
    capitulo: 7,
    etiqueta: "Vista explotada",
    titulo: "Lo que no se ve",
    texto: "Bajo el parque viven 5 NodeMCU ESP8266, los cables, el tanque de agua y la bomba. Cada placa envía sus lecturas por Wi-Fi.",
    lado: "derecha",
    retencion: 0.7,
    girable: true,
    camara: { pos: [-70, 46, 70], mira: [0, 10, 0] },
  },
  {
    id: "noche",
    capitulo: 8,
    etiqueta: "Modo noche",
    titulo: "Cuando oscurece",
    texto: "El cielo se apaga, el camino se ilumina y el parque sigue midiendo.",
    lado: "izquierda",
    retencion: 0.7,
    girable: true,
    camara: { pos: [46, 26, 64], mira: [0, 8, 0] },
  },
  {
    id: "dashboard",
    capitulo: 9,
    etiqueta: "Datos",
    titulo: "Los datos del parque",
    texto: "Lecturas reales desde MySQL en Aiven. El dashboard completo llega en el checkpoint 3.",
    lado: "centro",
    especial: "dashboard",
    camara: { pos: [0, 70, 85], mira: [0, 0, 0] },
  },
  {
    id: "equipo",
    capitulo: 10,
    etiqueta: "Equipo",
    titulo: "Equipo y ODS",
    texto: "Implementación de Internet de las Cosas · Tecnológico de Monterrey, Campus Monterrey.",
    lado: "centro",
    especial: "equipo",
    camara: { pos: [0, 105, 45], mira: [0, 0, 0] },
  },
];

export const TOTAL_SECCIONES = SECCIONES.length;
export const RETENCIONES = SECCIONES.map((s) => s.retencion ?? 0.5);
export const indiceDe = (id: string) => SECCIONES.findIndex((s) => s.id === id);

/** Un punto por capítulo en el indicador lateral; apunta a la primera sección del capítulo. */
export const CAPITULOS = SECCIONES.reduce<{ capitulo: number; etiqueta: string; primera: number }[]>((acc, s, i) => {
  if (!acc.some((c) => c.capitulo === s.capitulo)) acc.push({ capitulo: s.capitulo, etiqueta: s.etiqueta, primera: i });
  return acc;
}, []);

/**
 * Tomas de cámara en orden, con su "tiempo" en secciones. Las secciones con camaraFin aportan dos tomas:
 * la de entrada (en i) y la de salida (en i + 0.6).
 */
export function tomasDeCamara() {
  const out: { t: number; pos: V3; mira: V3 }[] = [];
  SECCIONES.forEach((s, i) => {
    out.push({ t: i, pos: s.camara.pos, mira: s.camara.mira });
    if (s.camaraFin) out.push({ t: i + 0.6, pos: s.camaraFin.pos, mira: s.camaraFin.mira });
  });
  return out;
}
