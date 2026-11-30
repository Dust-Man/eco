# EcoMonitor · Landing 3D

Landing de presentación de producto, controlada por scroll, para **EcoMonitor**: la maqueta de un parque inteligente a escala con Internet de las Cosas (Implementación de Internet de las Cosas, Tecnológico de Monterrey, Campus Monterrey).

> Estado: **Checkpoint 2** (realismo y recorrido). El dashboard y el backend llegan en el checkpoint 3; el pulido y la publicación en el 4.

## Cómo correrlo

Requiere Node 20 o más nuevo.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # pruebas unitarias (vitest)
npm run build      # compila a dist/
npm run preview    # sirve dist/ en http://localhost:4173
```

## Stack

- Vite + React + TypeScript
- React Three Fiber, `@react-three/drei`, `@react-three/postprocessing` (N8AO, Bloom, Vignette, ToneMapping ACES)
- GSAP + ScrollTrigger (línea de tiempo con `scrub`) y ScrollToPlugin (navegación)
- `maath/easing` (`damp3`) para amortiguar la cámara
- Zustand para el estado de la escena

## Estructura

```
src/
  config/maqueta.ts          Medidas (cm), posiciones de objetos, 5 sistemas y colores
  content/sections.ts        Secciones de la narrativa: textos, lado de la tarjeta y toma de cámara
  state/sceneStore.ts        Zustand: sección activa, progreso, modo noche, sistema seleccionado, movimiento reducido
  scroll/
    scrollState.ts           Estado mutable que GSAP escribe y la escena lee cada cuadro (sin renders de React)
    useScrollTimeline.ts     ScrollTriggers: progreso global, línea de tiempo de construcción y tarjetas
    cameraMath.ts            Funciones puras scroll → cámara (con pruebas en cameraMath.test.ts)
  three/
    Experience.tsx           Canvas, niebla, posprocesado
    Lights.tsx               Luz de plano técnico → luz de producto, entorno con Lightformers, sombra de contacto
    CameraRig.tsx            Cámara sobre CatmullRomCurve3, damp3, parallax con el mouse y setViewOffset
    Blueprint.tsx            Plano técnico: retícula, contorno, cotas y los 5 sistemas numerados
    MdfBox.tsx               Caja de MDF procedural con finger joints, rejilla, orificio de cable y 2 niveles
    Surface.tsx              Tierra, pasto, camino de grava y tiras LED (versión base)
    geometry/fingerJoints.ts Geometría de los muros con uniones de caja
    materials/mdfTexture.ts  Textura procedural de MDF
  components/
    Sections.tsx             Secciones HTML con sus tarjetas
    ProgressNav.tsx          Indicador lateral de progreso (un punto por capítulo, clicable)
    Loader.tsx               Pantalla de carga con barra de useProgress
    WebGLFallback.tsx        Foto real si WebGL no está disponible o la escena falla
  three/objetos/              Letrero con LCD, bebedero con servo, alerta de fuego, riego, LDR, disco y tubo
  three/vegetacion/           Pasto instanciado (≥30k hojas con viento), piedritas, cipreses, árbol de flores, arbustos, cardos
  three/efectos/Efectos.tsx   Micro-animaciones: agua del riego, flama y ondas del buzzer, vaso y agua del bebedero, luciérnagas
  three/Electronica.tsx       Nivel inferior: 5 NodeMCU con su IP, cables, tanque y bomba (vista explotada)
  data/muestra.ts             Datos de muestra del brief (se reemplazan por la API en el checkpoint 3)
public/
  fotos/                      Fotos reales (giradas y reducidas) y sus miniaturas
  texturas/                   Recortes reales de grava y pasto sacados de las fotos
  marca/logo.png              Logo con fondo transparente
```

## Cómo funciona el scroll

- Cada sección mide 170vh y su tarjeta se queda fija (`position: sticky`) mientras se lee.
- `scrollState.seccion` es la posición continua en secciones (2.5 = mitad de la sección 2).
- La cámara se queda quieta la primera mitad de cada sección (en la portada solo el 12%) y vuela a la siguiente toma en la segunda mitad.
- La posición de la cámara y el punto al que mira recorren dos `CatmullRomCurve3` con un punto por sección, así que no hay saltos.
- La construcción (muros → niveles → luz → suelo → camino → LEDs) es una línea de tiempo de GSAP con `scrub` sobre las secciones 1 y 2.
- Con `prefers-reduced-motion`, no hay parallax, la cámara corta a la toma de la sección activa en vez de volar y las tarjetas solo hacen fade.

## Checkpoint 2: qué hay

- **Materiales**: el suelo usa las texturas reales con "texture bombing" (tres muestras giradas y mezcladas con ruido) y zonas de pasto seco. PLA terracota satinado, PLA blanco mate, LCD emisiva y LEDs con Bloom.
- **Detalle vivo**: 32,000 hojas de pasto instanciadas (14,000 en celular) con gradiente de raíz a punta y viento en el shader; 3,400 piedritas en relieve; cipreses con hojas como tarjetas con alpha y `customDepthMaterial`.
- **Narrativa**: foto real con línea de escaneo, materiales y vegetación que crece con rebote, recorrido a 2 cm sobre el camino, los 5 sistemas con micro-animación, vista explotada con la electrónica y modo noche con luciérnagas.
- **Interacción**: arrastra para girar en las secciones con vista de producto (vuelve a la toma al cambiar de sección), parallax con el mouse.
- `?captura` en la URL quita el amortiguado de la cámara (solo para capturas automáticas).
