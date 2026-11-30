import { useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { CAJA, LDR, OBJETOS } from "../../config/maqueta";
import { categoriaAQI } from "../../data/muestra";
import { scrollState } from "../../scroll/scrollState";
import { smoothstep } from "../../scroll/cameraMath";
import { MAT } from "../materials/pla";
import { crecer } from "../util";
import { crearLCD } from "./LCD";

const Y = CAJA.superficieY;

/** Un objeto que "crece" desde la base con rebote cuando build.objetos avanza. */
function Crece({ retraso, children, ...props }: { retraso: number; children: React.ReactNode } & ThreeElements["group"]) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    const s = crecer(scrollState.build.objetos, retraso);
    ref.current.scale.set(Math.max(0.001, 0.6 + 0.4 * s), Math.max(0.001, s), Math.max(0.001, 0.6 + 0.4 * s));
    ref.current.visible = s > 0.01;
  });
  return (
    <group ref={ref} {...props}>
      {children}
    </group>
  );
}

/** Letrero de calidad del aire: marco terracota con dos postes, techo con moldura, LCD 16×2 y sensor PIR. */
function Letrero({ aqiRef }: { aqiRef: React.MutableRefObject<number> }) {
  const lcd = useMemo(() => crearLCD(), []);
  const matLCD = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#0a1430", emissive: "#ffffff", emissiveMap: lcd.textura, emissiveIntensity: 1.6, roughness: 0.25, toneMapped: false }),
    [lcd],
  );
  useFrame(() => {
    const aqi = Math.round(aqiRef.current);
    lcd.escribir(`Calidad:${categoriaAQI(aqi).nombre}`, `AQI: ${aqi}`);
  });
  const [x, z] = OBJETOS.letrero.pos;
  return (
    <group position={[x, Y, z]}>
      {/* postes */}
      {[-3.1, 3.1].map((px) => (
        <mesh key={px} position={[px, 3.3, 0]} material={MAT.terracota} castShadow receiveShadow>
          <boxGeometry args={[0.9, 6.6, 0.9]} />
        </mesh>
      ))}
      {/* techo con moldura */}
      <mesh position={[0, 6.85, 0]} material={MAT.terracota} castShadow>
        <boxGeometry args={[8.2, 0.5, 1.7]} />
      </mesh>
      <mesh position={[0, 7.25, 0]} material={MAT.terracota} castShadow>
        <boxGeometry args={[8.8, 0.35, 2.1]} />
      </mesh>
      {/* marco de la pantalla */}
      <mesh position={[0, 4.9, 0]} material={MAT.terracota} castShadow>
        <boxGeometry args={[5.4, 2.2, 0.7]} />
      </mesh>
      <mesh position={[0, 3.55, 0]} material={MAT.terracota} castShadow>
        <boxGeometry args={[5.4, 0.45, 0.7]} />
      </mesh>
      {/* LCD emisiva */}
      <mesh position={[0, 4.9, 0.36]} material={matLCD}>
        <planeGeometry args={[4.6, 1.3]} />
      </mesh>
      {/* sensor PIR tipo domo en el poste izquierdo */}
      <group position={[-3.1, 2.4, 0.5]}>
        <mesh rotation-x={Math.PI / 2} material={MAT.blanco}>
          <cylinderGeometry args={[0.55, 0.55, 0.15, 24]} />
        </mesh>
        <mesh position={[0, 0, 0.08]} material={MAT.blanco}>
          <sphereGeometry args={[0.45, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
      </group>
    </group>
  );
}

/** Bebedero: cubo blanco impreso con esquinas redondeadas, orificio arriba, abertura al frente y servo. */
function Bebedero({ servoRef }: { servoRef: React.RefObject<THREE.Group | null> }) {
  const { lado, pos } = OBJETOS.bebedero;
  return (
    <group position={[pos[0], Y, pos[1]]}>
      <RoundedBox args={[lado, lado * 0.9, lado]} radius={1.1} smoothness={4} position={[0, (lado * 0.9) / 2, 0]} material={MAT.blanco} castShadow receiveShadow />
      {/* orificio negro arriba */}
      <mesh position={[0.8, lado * 0.9 + 0.01, -0.6]} rotation-x={-Math.PI / 2} material={MAT.hueco}>
        <circleGeometry args={[0.75, 32]} />
      </mesh>
      {/* abertura en arco al frente */}
      <mesh position={[-1.2, 1.6, lado / 2 + 0.02]} material={MAT.hueco}>
        <shapeGeometry
          args={[
            (() => {
              const s = new THREE.Shape();
              s.moveTo(-1.4, -1.6);
              s.lineTo(-1.4, 0.4);
              s.absarc(0, 0.4, 1.4, Math.PI, 0, true);
              s.lineTo(1.4, -1.6);
              s.closePath();
              return s;
            })(),
          ]}
        />
      </mesh>
      {/* servomotor al frente, con su brazo */}
      <group position={[2.4, 3.2, lado / 2 + 0.6]}>
        <mesh material={MAT.servo} castShadow>
          <boxGeometry args={[2.3, 1.2, 1.2]} />
        </mesh>
        <group ref={servoRef} position={[0.6, 0, 0.65]}>
          <mesh position={[0, 0.7, 0]} material={MAT.blanco}>
            <boxGeometry args={[0.35, 1.6, 0.15]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/** Alerta de fuego: sensor de flama (placa azul con LED IR negro) en soportes terracota, y buzzer negro. */
function AlertaFuego() {
  const [x, z] = OBJETOS.fuego.pos;
  return (
    <group position={[x, Y, z]}>
      {[-0.9, 0.9].map((px) => (
        <mesh key={px} position={[px, 1.1, 0]} material={MAT.terracota} castShadow>
          <boxGeometry args={[0.6, 2.2, 0.6]} />
        </mesh>
      ))}
      <group position={[0, 2.35, 0]} rotation-x={-0.35}>
        <mesh material={MAT.pcbAzul} castShadow>
          <boxGeometry args={[3.2, 0.16, 1.4]} />
        </mesh>
        <mesh position={[0, 0.3, 0.72]} rotation-x={Math.PI / 2} material={MAT.negro}>
          <cylinderGeometry args={[0.25, 0.25, 0.6, 16]} />
        </mesh>
        <mesh position={[-0.9, 0.18, -0.2]} material={MAT.metal}>
          <boxGeometry args={[0.8, 0.2, 0.5]} />
        </mesh>
      </group>
      {/* buzzer */}
      <mesh position={[2.6, 0.5, 0.6]} material={MAT.negro} castShadow>
        <cylinderGeometry args={[0.6, 0.6, 1, 24]} />
      </mesh>
    </group>
  );
}

/** Riego: cable amarillo y manguera transparente enterrados a medias en el pasto. */
function Riego() {
  const { cable, manguera } = useMemo(() => {
    const pts = (dy: number, dz: number) =>
      new THREE.CatmullRomCurve3(
        Array.from({ length: 9 }, (_, i) => {
          const t = i / 8;
          return new THREE.Vector3(-26 + t * 14, Y - 0.05 + Math.sin(t * Math.PI * 4) * 0.22 + dy, -11 + Math.sin(t * Math.PI * 3) * 1.6 + dz);
        }),
      );
    return { cable: pts(0.05, 0.5), manguera: pts(0, 0) };
  }, []);
  return (
    <group>
      <mesh castShadow>
        <tubeGeometry args={[cable, 80, 0.12, 8, false]} />
        <meshStandardMaterial color="#f2c230" roughness={0.45} />
      </mesh>
      <mesh>
        <tubeGeometry args={[manguera, 80, 0.26, 12, false]} />
        <meshPhysicalMaterial color="#e8f4ff" roughness={0.08} transmission={0} transparent opacity={0.45} />
      </mesh>
    </group>
  );
}

/** Sensor LDR junto al camino (sistema de iluminación). */
function SensorLDR() {
  return (
    <group position={[LDR.pos[0], Y, LDR.pos[1]]}>
      <mesh position={[0, 0.5, 0]} material={MAT.pcbAzul} castShadow>
        <boxGeometry args={[1.4, 0.12, 0.9]} />
      </mesh>
      <mesh position={[0.3, 0.68, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.22, 0.18, 16]} />
        <meshStandardMaterial color="#d24a3a" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.25, 0]} material={MAT.negro}>
        <boxGeometry args={[0.2, 0.5, 0.2]} />
      </mesh>
    </group>
  );
}

export interface RefsObjetos {
  aqi: React.MutableRefObject<number>;
  servo: React.RefObject<THREE.Group | null>;
}

/** Todos los objetos impresos en 3D y la electrónica visible sobre el parque. */
export function Objetos({ refs }: { refs: RefsObjetos }) {
  const o = OBJETOS;
  return (
    <group name="objetos">
      <Crece retraso={0}>
        <Letrero aqiRef={refs.aqi} />
      </Crece>
      <Crece retraso={0.25}>
        <Bebedero servoRef={refs.servo} />
      </Crece>
      <Crece retraso={0.45}>
        <AlertaFuego />
      </Crece>
      <Crece retraso={0.55}>
        <Riego />
        <SensorLDR />
      </Crece>
      <Crece retraso={0.7} position={[o.disco.pos[0], Y, o.disco.pos[1]]}>
        <mesh position={[0, 0.15, 0]} material={MAT.terracota} castShadow receiveShadow>
          <cylinderGeometry args={[o.disco.radio, o.disco.radio, 0.3, 40]} />
        </mesh>
      </Crece>
      <Crece retraso={0.8} position={[o.tubo.pos[0], Y, o.tubo.pos[1]]}>
        <mesh position={[0, 0.8, 0]} material={MAT.terracota} castShadow>
          <cylinderGeometry args={[o.tubo.radio, o.tubo.radio, 1.6, 28, 1, true]} />
        </mesh>
        <mesh position={[0, 1.59, 0]} rotation-x={-Math.PI / 2} material={MAT.hueco}>
          <circleGeometry args={[o.tubo.radio * 0.85, 28]} />
        </mesh>
      </Crece>
    </group>
  );
}

/** Valor del AQI en la LCD: el dato real (muestra por ahora) y, en la sección del aire, sube hasta "Mala". */
export function useAQIAnimado(aqiBase: number) {
  const ref = useRef(aqiBase);
  useFrame(() => {
    const p = scrollState.sistemas.aire ?? 0;
    const pico = 140; // pico de las 9 h en los datos de muestra
    ref.current = aqiBase + (pico - aqiBase) * smoothstep(0.2, 0.65, p) * (1 - smoothstep(0.9, 1, p));
  });
  return ref;
}
