import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { buildNetwork, stepActivation } from "./network-data";

const NODE_COUNT = 150;
const DORMANT = new THREE.Color("#4f7f84");
const ACTIVE = new THREE.Color("#ffab45");
const EDGE_DORMANT = new THREE.Color("#27474d");

interface SceneProps {
  /** 0, 1 or 2 lights up one third of the network; null leaves it idle. */
  focus: number | null;
  animate: boolean;
  onReady: () => void;
}

function Network({ focus, animate, onReady }: SceneProps) {
  const layout = useMemo(() => buildNetwork(NODE_COUNT), []);
  const group = useRef<THREE.Group>(null);
  const nodes = useRef<THREE.InstancedMesh>(null);
  const lines = useRef<THREE.LineSegments>(null);
  const activation = useRef(new Float32Array(NODE_COUNT));
  const pointer = useRef({ x: 0, y: 0, inside: false });
  const burst = useRef<{ x: number; y: number } | null>(null);
  const pulseClock = useRef(0);
  const pulseIndex = useRef(11);
  const ready = useRef(false);
  const focusRef = useRef(focus);
  const { camera, gl, invalidate } = useThree();

  const lineGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const points = new Float32Array(layout.edges.length * 3);
    for (let e = 0; e < layout.edges.length; e += 1) {
      const node = layout.edges[e] ?? 0;
      points[e * 3] = layout.positions[node * 3] ?? 0;
      points[e * 3 + 1] = layout.positions[node * 3 + 1] ?? 0;
      points[e * 3 + 2] = layout.positions[node * 3 + 2] ?? 0;
    }
    geometry.setAttribute("position", new THREE.BufferAttribute(points, 3));
    geometry.setAttribute(
      "color",
      new THREE.BufferAttribute(new Float32Array(layout.edges.length * 3), 3),
    );
    return geometry;
  }, [layout]);

  useEffect(() => () => lineGeometry.dispose(), [lineGeometry]);

  useEffect(() => {
    focusRef.current = focus;
    invalidate();
  }, [focus, invalidate]);

  useEffect(() => {
    const canvas = gl.domElement;
    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
      pointer.current = { x, y, inside: Math.abs(x) <= 1 && Math.abs(y) <= 1 };
    };
    // A click or tap anywhere over the scene sends a wave through the network.
    const onDown = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
      if (Math.abs(x) <= 1 && Math.abs(y) <= 1) burst.current = { x, y };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [gl]);

  const scratch = useMemo(
    () => ({
      matrix: new THREE.Matrix4(),
      color: new THREE.Color(),
      world: new THREE.Vector3(),
      ray: new THREE.Ray(),
      ndc: new THREE.Vector3(),
    }),
    [],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const mesh = nodes.current;
    const root = group.current;
    const segments = lines.current;
    if (!mesh || !root || !segments) return;
    const values = activation.current;

    if (animate) {
      root.rotation.y += dt * 0.06;
      const targetX = pointer.current.inside ? pointer.current.y * 0.12 : 0;
      const targetZ = pointer.current.inside ? -pointer.current.x * 0.05 : 0;
      root.rotation.x += (targetX - root.rotation.x) * Math.min(1, dt * 2);
      root.rotation.z += (targetZ - root.rotation.z) * Math.min(1, dt * 2);
      // The network drifts up slightly as the visitor scrolls past it.
      root.position.y = 0.1 + Math.min(window.scrollY, 900) * 0.0012;
      root.updateMatrixWorld();

      const wake = (x: number, y: number, reachSq: number) => {
        scratch.ndc.set(x, y, 0.5).unproject(camera);
        scratch.ray.origin.copy(camera.position);
        scratch.ray.direction.copy(scratch.ndc).sub(camera.position).normalize();
        for (let i = 0; i < NODE_COUNT; i += 1) {
          scratch.world
            .set(
              layout.positions[i * 3] ?? 0,
              layout.positions[i * 3 + 1] ?? 0,
              layout.positions[i * 3 + 2] ?? 0,
            )
            .applyMatrix4(root.matrixWorld);
          if (scratch.ray.distanceSqToPoint(scratch.world) < reachSq) values[i] = 1;
        }
      };
      // The pointer wakes the nodes it passes over; a click wakes a wide patch at once.
      if (pointer.current.inside) wake(pointer.current.x, pointer.current.y, 0.3);
      if (burst.current) {
        wake(burst.current.x, burst.current.y, 2.4);
        burst.current = null;
      }

      // A quiet heartbeat so the network keeps activating on its own.
      pulseClock.current += dt;
      if (pulseClock.current > 1.4) {
        pulseClock.current = 0;
        pulseIndex.current = (pulseIndex.current * 37 + 17) % NODE_COUNT;
        values[pulseIndex.current] = 1;
      }
    }

    const focused = focusRef.current;
    stepActivation(values, layout.edges, animate ? dt : 0.016, (index) =>
      focused !== null && layout.groups[index] === focused ? 0.72 : animate ? 0 : index % 5 === 0 ? 0.8 : 0,
    );

    for (let i = 0; i < NODE_COUNT; i += 1) {
      const value = values[i] ?? 0;
      const scale = 0.045 + value * 0.075;
      scratch.matrix.makeScale(scale, scale, scale);
      scratch.matrix.setPosition(
        layout.positions[i * 3] ?? 0,
        layout.positions[i * 3 + 1] ?? 0,
        layout.positions[i * 3 + 2] ?? 0,
      );
      mesh.setMatrixAt(i, scratch.matrix);
      scratch.color.copy(DORMANT).lerp(ACTIVE, value);
      mesh.setColorAt(i, scratch.color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    const colors = segments.geometry.getAttribute("color");
    for (let e = 0; e < layout.edges.length; e += 2) {
      const a = values[layout.edges[e] ?? 0] ?? 0;
      const b = values[layout.edges[e + 1] ?? 0] ?? 0;
      const heat = Math.min(a, b) * 0.9 + Math.max(a, b) * 0.1;
      scratch.color.copy(EDGE_DORMANT).lerp(ACTIVE, heat);
      colors.setXYZ(e, scratch.color.r, scratch.color.g, scratch.color.b);
      colors.setXYZ(e + 1, scratch.color.r, scratch.color.g, scratch.color.b);
    }
    colors.needsUpdate = true;

    if (!ready.current) {
      ready.current = true;
      onReady();
    }
  });

  return (
    <group ref={group} position={[1.6, 0.1, 0]}>
      <instancedMesh ref={nodes} args={[undefined, undefined, NODE_COUNT]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 2]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <lineSegments ref={lines} geometry={lineGeometry} frustumCulled={false}>
        <lineBasicMaterial vertexColors transparent opacity={0.75} toneMapped={false} />
      </lineSegments>
    </group>
  );
}

function ResponsiveCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    // Pull back on narrow screens so the network still fits behind the text.
    camera.position.set(size.width < 768 ? -1.2 : 0, 0, size.width < 768 ? 9.5 : 7.2);
    camera.lookAt(size.width < 768 ? 1.6 : 0.6, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width]);
  return null;
}

export default function NetworkScene({ focus }: { focus: number | null }) {
  const [ready, setReady] = useState(false);
  const [animate, setAnimate] = useState(true);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAnimate(!query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  return (
    <div
      className="absolute inset-0 transition-opacity duration-1000"
      style={{ opacity: ready ? 1 : 0 }}
      data-scene-ready={ready ? "true" : undefined}
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.75]}
        frameloop={animate ? "always" : "demand"}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ fov: 48, near: 0.1, far: 40, position: [0, 0, 7.2] }}
      >
        <ResponsiveCamera />
        <Network focus={focus} animate={animate} onReady={() => setReady(true)} />
      </Canvas>
    </div>
  );
}
