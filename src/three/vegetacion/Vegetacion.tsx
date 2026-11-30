import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CAJA, OBJETOS } from "../../config/maqueta";
import { scrollState } from "../../scroll/scrollState";
import { azar, crecer } from "../util";
import { texturaEspiga, texturaFronda } from "./texturasHojas";

const Y = CAJA.superficieY;

/**
 * Material de tarjeta con alpha + customDepthMaterial para que la sombra respete la silueta de la hoja.
 */
function materialTarjeta(mapa: THREE.Texture) {
  const material = new THREE.MeshStandardMaterial({ map: mapa, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.7 });
  const profundidad = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mapa, alphaTest: 0.45 });
  return { material, profundidad };
}

interface Planta {
  pos: [number, number];
  retraso: number;
}

/** Hace crecer un grupo con rebote según build.vegetacion. */
function useCrecimiento(plantas: Planta[]) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  useFrame(({ clock }) => {
    const v = scrollState.build.vegetacion;
    const viento = scrollState.movimientoReducido ? 0 : 1;
    plantas.forEach((p, i) => {
      const g = refs.current[i];
      if (!g) return;
      const s = crecer(v, p.retraso, 0.4);
      g.scale.setScalar(Math.max(0.001, s));
      g.visible = s > 0.01;
      g.rotation.z = (g.userData.inclinaZ ?? 0) + Math.sin(clock.elapsedTime * 0.9 + i) * 0.015 * viento;
    });
  });
  return refs;
}

/** 4 cipreses artificiales verde lima, inclinados hacia afuera, en las esquinas. */
function Cipreses() {
  const { material, profundidad } = useMemo(() => materialTarjeta(texturaFronda()), []);
  const tarjetas = useMemo(() => {
    const r = azar(11);
    const out: THREE.Matrix4[] = [];
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    for (let i = 0; i < 64; i++) {
      const h = 6 + (i / 64) * 19; // de 6 a 25 cm de alto
      const ancho = 4.2 * (1 - (h - 6) / 24) + 1.2;
      e.set(-0.5 - r() * 0.5, r() * Math.PI * 2, (r() - 0.5) * 0.4, "YXZ");
      q.setFromEuler(e);
      const s = new THREE.Vector3(ancho, ancho * 1.6, 1);
      const p = new THREE.Vector3((r() - 0.5) * 0.6, h, (r() - 0.5) * 0.6);
      out.push(m.compose(p, q, s).clone());
    }
    return out;
  }, []);
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), []);
  const plantas: Planta[] = OBJETOS.cipreses.map(([x, z], i) => ({ pos: [x, z], retraso: 0.05 + i * 0.08 }));
  const refs = useCrecimiento(plantas);

  return (
    <>
      {plantas.map((p, i) => {
        const [x, z] = p.pos;
        // inclinados hacia afuera
        const inclinaZ = -Math.sign(x) * 0.18;
        const inclinaX = Math.sign(z) * 0.14;
        return (
          <group
            key={i}
            ref={(el) => {
              refs.current[i] = el;
              if (el) el.userData.inclinaZ = inclinaZ;
            }}
            position={[x, Y, z]}
            rotation={[inclinaX, i * 1.3, inclinaZ]}
          >
            <mesh position={[0, 12.5, 0]} castShadow>
              <cylinderGeometry args={[0.18, 0.32, 25, 6]} />
              <meshStandardMaterial color="#3a3324" roughness={0.9} />
            </mesh>
            <instancedMesh
              args={[geo, material, tarjetas.length]}
              castShadow
              receiveShadow
              customDepthMaterial={profundidad}
              ref={(mesh) => {
                if (mesh && !mesh.userData.listo) {
                  tarjetas.forEach((m, k) => mesh.setMatrixAt(k, m));
                  mesh.instanceMatrix.needsUpdate = true;
                  mesh.computeBoundingSphere();
                  mesh.userData.listo = true;
                }
              }}
            />
          </group>
        );
      })}
    </>
  );
}

/** Árbol de flores rosas tipo lavanda detrás del camino. */
function ArbolFlores() {
  const espigas = useMemo(() => {
    const rosa = materialTarjeta(texturaEspiga("#d98bb3", 4));
    const lila = materialTarjeta(texturaEspiga("#9a7bd0", 5));
    return [rosa, lila];
  }, []);
  const hojas = useMemo(() => materialTarjeta(texturaFronda(["#6f8f45", "#5f7d3a", "#7ea152"], 8)), []);
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), []);
  const { tallos, matsEspigas, matsHojas } = useMemo(() => {
    const r = azar(21);
    const tallos: { a: THREE.Vector3; b: THREE.Vector3 }[] = [];
    const matsEspigas: THREE.Matrix4[][] = [[], []];
    const matsHojas: THREE.Matrix4[] = [];
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    for (let i = 0; i < 14; i++) {
      const ang = r() * Math.PI * 2;
      const abre = 0.15 + r() * 0.35;
      const largo = 14 + r() * 9;
      const dir = new THREE.Vector3(Math.cos(ang) * abre, 1, Math.sin(ang) * abre).normalize();
      const b = dir.clone().multiplyScalar(largo);
      tallos.push({ a: new THREE.Vector3(0, 0, 0), b });
      for (let k = 0; k < 5; k++) {
        const p = b.clone().add(new THREE.Vector3((r() - 0.5) * 2.5, (r() - 0.5) * 3, (r() - 0.5) * 2.5));
        q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.4, r() * Math.PI, (r() - 0.5) * 0.4));
        matsEspigas[k % 2].push(m.compose(p, q, new THREE.Vector3(1.4, 4 + r() * 2, 1)).clone());
      }
      for (let k = 0; k < 4; k++) {
        const p = dir.clone().multiplyScalar(largo * (0.3 + r() * 0.5));
        q.setFromEuler(new THREE.Euler(-0.8, r() * Math.PI * 2, 0, "YXZ"));
        matsHojas.push(m.compose(p, q, new THREE.Vector3(1.6, 3, 1)).clone());
      }
    }
    return { tallos, matsEspigas, matsHojas };
  }, []);
  const plantas: Planta[] = [{ pos: [OBJETOS.arbolFlores.pos[0], OBJETOS.arbolFlores.pos[1]], retraso: 0.2 }];
  const refs = useCrecimiento(plantas);
  const llenar = (mats: THREE.Matrix4[]) => (mesh: THREE.InstancedMesh | null) => {
    if (mesh && !mesh.userData.listo) {
      mats.forEach((mm, k) => mesh.setMatrixAt(k, mm));
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.userData.listo = true;
    }
  };
  return (
    <group
      ref={(el) => {
        refs.current[0] = el;
      }}
      position={[plantas[0].pos[0], Y, plantas[0].pos[1]]}
    >
      {tallos.map(({ a, b }, i) => {
        const mid = a.clone().add(b).multiplyScalar(0.5);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        return (
          <mesh key={i} position={mid} quaternion={q} castShadow>
            <cylinderGeometry args={[0.07, 0.12, a.distanceTo(b), 5]} />
            <meshStandardMaterial color="#4a4a2c" roughness={0.9} />
          </mesh>
        );
      })}
      {espigas.map((e, k) => (
        <instancedMesh key={k} args={[geo, e.material, matsEspigas[k].length]} castShadow customDepthMaterial={e.profundidad} ref={llenar(matsEspigas[k])} />
      ))}
      <instancedMesh args={[geo, hojas.material, matsHojas.length]} castShadow customDepthMaterial={hojas.profundidad} ref={llenar(matsHojas)} />
    </group>
  );
}

const ARBUSTOS: [number, number, number][] = [
  [-8, 17, 2.4],
  [6, 16.5, 2.8],
  [14, 18.5, 2.2],
  [-3, 13, 1.8],
  [27, -3, 2.2],
  [27, -13, 2.6],
  [18, 13.5, 2],
  [-27, 6, 2],
];

/** Arbustos tipo boj verde claro: racimos de hojitas instanciadas. */
function Arbustos() {
  const { geo, mat, mats, colores } = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(0.42, 0);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.6, flatShading: true });
    const r = azar(33);
    const mats: THREE.Matrix4[][] = [];
    const colores: THREE.Color[][] = [];
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const tonos = ["#a9cf52", "#94bf45", "#bcd96a", "#86b13d"].map((h) => new THREE.Color(h));
    ARBUSTOS.forEach(([, , rad]) => {
      const lista: THREE.Matrix4[] = [];
      const cols: THREE.Color[] = [];
      const n = Math.round(rad * 70);
      for (let i = 0; i < n; i++) {
        const v = new THREE.Vector3().randomDirection();
        v.y = Math.abs(v.y) * 1.15;
        v.multiplyScalar(rad * (0.55 + r() * 0.45));
        q.setFromEuler(new THREE.Euler(r() * 3, r() * 3, r() * 3));
        lista.push(m.compose(v, q, new THREE.Vector3(1, 0.6, 1).multiplyScalar(0.7 + r() * 0.6)).clone());
        cols.push(tonos[Math.floor(r() * tonos.length)].clone().multiplyScalar(0.85 + r() * 0.3));
      }
      mats.push(lista);
      colores.push(cols);
    });
    return { geo, mat, mats, colores };
  }, []);
  const plantas: Planta[] = ARBUSTOS.map(([x, z], i) => ({ pos: [x, z], retraso: 0.3 + (i / ARBUSTOS.length) * 0.5 }));
  const refs = useCrecimiento(plantas);
  return (
    <>
      {plantas.map((p, i) => (
        <group
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={[p.pos[0], Y, p.pos[1]]}
        >
          <instancedMesh
            args={[geo, mat, mats[i].length]}
            castShadow
            receiveShadow
            ref={(mesh) => {
              if (mesh && !mesh.userData.listo) {
                mats[i].forEach((mm, k) => {
                  mesh.setMatrixAt(k, mm);
                  mesh.setColorAt(k, colores[i][k]);
                });
                mesh.instanceMatrix.needsUpdate = true;
                if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
                mesh.computeBoundingSphere();
                mesh.userData.listo = true;
              }
            }}
          />
        </group>
      ))}
    </>
  );
}

const CARDOS: [number, number][] = [
  [-12, -18], [-20, -6], [4, -12], [10, -17], [21, -8], [-26, 12], [-10, 10], [1, 11],
  [11, 9], [19, 4.5], [-17, 18], [6, 19.5], [-5, -10], [16, -14],
];

/** Cardos morados: tallo y cabeza espinosa. */
function Cardos() {
  // Cabeza espinosa: esfera + 26 espinas fusionadas en una sola geometría (una llamada de dibujo por cardo)
  const { geoCabeza, matCabeza, geoTallo, matTallo } = useMemo(() => {
    const partes: THREE.BufferGeometry[] = [new THREE.SphereGeometry(0.36, 12, 8)];
    const r = azar(77);
    for (let i = 0; i < 26; i++) {
      const v = new THREE.Vector3(r() * 2 - 1, r() * 1.2 + 0.1, r() * 2 - 1).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
      partes.push(new THREE.ConeGeometry(0.05, 0.55, 4).translate(0, 0.3, 0).applyQuaternion(q).toNonIndexed());
    }
    partes[0] = partes[0].toNonIndexed();
    return {
      geoCabeza: mergeGeometries(partes)!,
      matCabeza: new THREE.MeshStandardMaterial({ color: "#8a6cc8", roughness: 0.7 }),
      geoTallo: new THREE.CylinderGeometry(0.06, 0.09, 1, 5).translate(0, 0.5, 0),
      matTallo: new THREE.MeshStandardMaterial({ color: "#4e6a35", roughness: 0.8 }),
    };
  }, []);
  const r = useMemo(() => azar(55), []);
  const altos = useMemo(() => CARDOS.map(() => 2.5 + r() * 3.5), [r]);
  const plantas: Planta[] = CARDOS.map((pos, i) => ({ pos, retraso: 0.35 + (i / CARDOS.length) * 0.55 }));
  const refs = useCrecimiento(plantas);
  return (
    <>
      {plantas.map((p, i) => (
        <group
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={[p.pos[0], Y, p.pos[1]]}
        >
          <mesh geometry={geoTallo} material={matTallo} scale={[1, altos[i], 1]} castShadow />
          <group position={[0, altos[i], 0]}>
            <mesh geometry={geoCabeza} material={matCabeza} castShadow />
          </group>
        </group>
      ))}
    </>
  );
}

export function Vegetacion() {
  return (
    <group name="vegetacion">
      <Cipreses />
      <ArbolFlores />
      <Arbustos />
      <Cardos />
    </group>
  );
}
