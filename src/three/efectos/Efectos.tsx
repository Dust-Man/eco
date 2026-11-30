import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import * as THREE from "three";
import { CAJA, CAMINO, OBJETOS } from "../../config/maqueta";
import { scrollState } from "../../scroll/scrollState";
import { smoothstep } from "../../scroll/cameraMath";
import { azar } from "../util";

const Y = CAJA.superficieY;
/** Cuánto está "activo" un sistema: sube al entrar a su sección y baja al salir. */
const activo = (p: number) => smoothstep(0.02, 0.15, p) * (1 - smoothstep(0.88, 1, p));

/** Riego: partículas de agua que salen del extremo de la manguera. */
function AguaRiego() {
  const N = 160;
  const ref = useRef<THREE.Points>(null);
  const { geo, semillas } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
    const r = azar(5);
    const semillas = Array.from({ length: N }, () => ({ fase: r(), ang: r() * Math.PI * 2, vel: 0.7 + r() * 0.6 }));
    return { geo, semillas };
  }, []);
  const origen = new THREE.Vector3(-12, Y + 0.35, -10.6);
  useFrame(({ clock }) => {
    const pts = ref.current;
    if (!pts) return;
    const a = activo(scrollState.sistemas.riego ?? 0);
    pts.visible = a > 0.01;
    if (!pts.visible) return;
    (pts.material as THREE.PointsMaterial).opacity = 0.85 * a;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    semillas.forEach((s, i) => {
      const t = (clock.elapsedTime * 0.8 * s.vel + s.fase) % 1;
      const d = t * 5 * s.vel;
      pos.setXYZ(i, origen.x + Math.cos(s.ang) * d * 0.5 + d * 0.4, origen.y + t * 3.2 - t * t * 4.2, origen.z + Math.sin(s.ang) * d * 0.5);
    });
    pos.needsUpdate = true;
  });
  return (
    <points ref={ref} geometry={geo} frustumCulled={false}>
      <pointsMaterial color="#9fd8ff" size={0.32} sizeAttenuation transparent opacity={0} depthWrite={false} />
    </points>
  );
}

/** Textura de flama: gota con degradado de amarillo a naranja, sobre fondo transparente. */
function texturaFlama(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const g = c.getContext("2d")!;
  const dibujar = (escala: number, color0: string, color1: string) => {
    g.save();
    g.translate(64, 240);
    g.scale(escala, escala);
    const gr = g.createLinearGradient(0, 0, 0, -220);
    gr.addColorStop(0, color0);
    gr.addColorStop(1, color1);
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-60, -10, -55, -110, 0, -225);
    g.bezierCurveTo(55, -110, 60, -10, 0, 0);
    g.fill();
    g.restore();
  };
  g.filter = "blur(6px)";
  dibujar(1, "rgba(255,90,20,0.9)", "rgba(255,60,0,0)");
  dibujar(0.62, "rgba(255,200,80,1)", "rgba(255,140,30,0)");
  dibujar(0.32, "rgba(255,250,210,1)", "rgba(255,220,120,0)");
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Alerta de fuego: flama, ondas sonoras del buzzer y destello naranja. */
function Fuego() {
  const [fx, fz] = OBJETOS.fuego.pos;
  const flama = useRef<THREE.Mesh>(null);
  const ondas = useRef<(THREE.Mesh | null)[]>([]);
  const luz = useRef<THREE.PointLight>(null);
  const matFlama = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: texturaFlama(),
        color: new THREE.Color(2.6, 1.8, 1.2),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        side: THREE.DoubleSide,
      }),
    [],
  );
  useFrame(({ clock }) => {
    const p = scrollState.sistemas.fuego ?? 0;
    const a = activo(p);
    const fuerza = smoothstep(0.12, 0.3, p) * a;
    matFlama.opacity = fuerza;
    if (flama.current) {
      flama.current.visible = fuerza > 0.01;
      const t = clock.elapsedTime;
      // parpadeo de la flama
      flama.current.scale.set(0.9 + Math.sin(t * 17) * 0.06, 0.85 + Math.sin(t * 11.3) * 0.12 + Math.sin(t * 23) * 0.05, 1);
    }
    const alarma = smoothstep(0.3, 0.4, p) * a;
    ondas.current.forEach((o, i) => {
      if (!o) return;
      const t = (clock.elapsedTime * 0.9 + i / 3) % 1;
      o.scale.setScalar(0.4 + t * 3.2);
      (o.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.8 * alarma;
      o.visible = alarma > 0.01;
    });
    if (luz.current) luz.current.intensity = alarma * (14 + Math.sin(clock.elapsedTime * 22) * 6) + fuerza * 6;
  });
  return (
    <group>
      <Billboard position={[fx - 2.2, Y, fz + 1.4]}>
        <mesh ref={flama} position={[0, 2.2, 0]} material={matFlama}>
          <planeGeometry args={[2.4, 4.6]} onUpdate={(g) => g.computeBoundingSphere()} />
        </mesh>
      </Billboard>
      <Billboard position={[fx + 2.6, Y + 0.8, fz + 0.6]}>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            ref={(el) => {
              ondas.current[i] = el;
            }}
          >
            <ringGeometry args={[0.92, 1, 48]} />
            <meshBasicMaterial color="#ffb070" transparent opacity={0} depthWrite={false} toneMapped={false} />
          </mesh>
        ))}
      </Billboard>
      <pointLight ref={luz} position={[fx - 1, Y + 3, fz + 1]} color="#ff7a2a" distance={30} decay={1.2} intensity={0} />
    </group>
  );
}

/** Bebedero: un vaso se acerca, el servo gira y cae agua. */
function AguaBebedero({ servo }: { servo: React.RefObject<THREE.Group | null> }) {
  const { lado, pos } = OBJETOS.bebedero;
  const vaso = useRef<THREE.Group>(null);
  const chorro = useRef<THREE.Mesh>(null);
  const nivel = useRef<THREE.Mesh>(null);
  const geos = useMemo(
    () => ({
      nivel: new THREE.CylinderGeometry(0.85, 0.74, 1.9, 24).translate(0, 0.95, 0),
      chorro: new THREE.CylinderGeometry(0.12, 0.08, 3, 8).translate(0, -1.5, 0),
    }),
    [],
  );
  const xBoca = pos[0] - 1.2;
  const zBoca = pos[1] + lado / 2 + 1.3;
  useFrame(() => {
    const p = scrollState.sistemas.bebedero ?? 0;
    const a = activo(p);
    const llega = smoothstep(0.1, 0.35, p);
    if (vaso.current) {
      vaso.current.position.set(xBoca, Y, zBoca + (1 - llega) * 9);
      vaso.current.visible = a > 0.01;
    }
    const gira = smoothstep(0.35, 0.45, p) * (1 - smoothstep(0.8, 0.88, p));
    if (servo.current) servo.current.rotation.z = -gira * Math.PI * 0.5;
    const cae = smoothstep(0.42, 0.48, p) * (1 - smoothstep(0.75, 0.8, p)) * a;
    if (chorro.current) {
      chorro.current.visible = cae > 0.01;
      chorro.current.scale.set(1, Math.max(0.001, cae), 1);
    }
    if (nivel.current) {
      const n = smoothstep(0.45, 0.78, p);
      nivel.current.scale.y = Math.max(0.001, n);
      nivel.current.visible = n > 0.01 && a > 0.01;
    }
  });
  return (
    <group>
      <group ref={vaso}>
        <mesh position={[0, 1.2, 0]}>
          <cylinderGeometry args={[0.95, 0.75, 2.4, 32, 1, true]} />
          <meshPhysicalMaterial color="#ffffff" roughness={0.1} transparent opacity={0.35} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh ref={nivel} position={[0, 0.05, 0]}>
          <primitive object={geos.nivel} attach="geometry" />
          <meshStandardMaterial color="#5fb8ff" transparent opacity={0.6} roughness={0.05} />
        </mesh>
      </group>
      <mesh ref={chorro} position={[xBoca, Y + 3.0, zBoca]}>
        <primitive object={geos.chorro} attach="geometry" />
        <meshStandardMaterial color="#8fd3ff" transparent opacity={0.7} roughness={0.05} emissive="#2a6fa0" emissiveIntensity={0.4} />
      </mesh>
      {/* boquilla */}
      <mesh position={[xBoca, Y + 3.1, zBoca - 0.6]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.18, 0.18, 1.6, 12]} />
        <meshStandardMaterial color="#d8d8d8" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
}

/** Modo noche: luciérnagas y el resplandor del camino. */
function Noche() {
  const N = 140;
  const ref = useRef<THREE.Points>(null);
  const resplandor = useRef<THREE.Mesh>(null);
  const { geo, semillas } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
    const r = azar(17);
    const semillas = Array.from({ length: N }, () => ({ x: (r() * 2 - 1) * 32, z: (r() * 2 - 1) * 25, y: 10.5 + r() * 16, f: r() * 10, v: 0.3 + r() * 0.6 }));
    return { geo, semillas };
  }, []);
  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: new THREE.Color(2.2, 2.6, 0.9),
        size: 0.55,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        map: (() => {
          const c = document.createElement("canvas");
          c.width = c.height = 64;
          const g = c.getContext("2d")!;
          const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
          gr.addColorStop(0, "rgba(255,255,255,1)");
          gr.addColorStop(0.3, "rgba(255,255,255,0.5)");
          gr.addColorStop(1, "rgba(255,255,255,0)");
          g.fillStyle = gr;
          g.fillRect(0, 0, 64, 64);
          return new THREE.CanvasTexture(c);
        })(),
      }),
    [],
  );
  useFrame(({ clock }) => {
    const n = smoothstep(0, 1, scrollState.build.noche);
    if (ref.current) ref.current.visible = n > 0.01;
    if (resplandor.current) {
      resplandor.current.visible = n > 0.01;
      (resplandor.current.material as THREE.MeshBasicMaterial).opacity = 0.35 * n;
    }
    if (n <= 0.01) return;
    const t = clock.elapsedTime;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    semillas.forEach((s, i) => {
      pos.setXYZ(i, s.x + Math.sin(t * s.v + s.f) * 2, s.y + Math.sin(t * s.v * 1.3 + s.f * 2) * 1.2, s.z + Math.cos(t * s.v * 0.8 + s.f) * 2);
    });
    pos.needsUpdate = true;
    // parpadeo global suave
    mat.opacity = n * (0.65 + Math.sin(t * 3.1) * 0.15);
  });
  return (
    <group>
      <points ref={ref} geometry={geo} material={mat} frustumCulled={false} />
      <mesh ref={resplandor} rotation-x={-Math.PI / 2} position={[0, Y + 0.3, (CAMINO.zAtras + CAMINO.zFrente) / 2]}>
        <planeGeometry args={[CAJA.ancho - 1, CAMINO.zFrente - CAMINO.zAtras + 3]} />
        <meshBasicMaterial color="#ffe2a8" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function Efectos({ servo }: { servo: React.RefObject<THREE.Group | null> }) {
  return (
    <>
      <AguaRiego />
      <Fuego />
      <AguaBebedero servo={servo} />
      <Noche />
    </>
  );
}
