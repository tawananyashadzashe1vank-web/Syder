import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const DORMANT = new THREE.Color("#3c676d");
const ACTIVE = new THREE.Color("#ffab45");
const DONE = new THREE.Color("#d9c6a3");

interface StageProps {
  index: number;
  active: number;
  x: number;
  y: number;
  animate: boolean;
  onSelect: (index: number) => void;
}

function Stage({ index, active, x, y, animate, onSelect }: StageProps) {
  const mesh = useRef<THREE.Mesh>(null);
  const core = useRef<THREE.Mesh>(null);
  const heat = useRef(index === active ? 1 : 0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const shell = mesh.current;
    const inner = core.current;
    if (!shell || !inner) return;
    const target = index === active ? 1 : 0;
    heat.current += (target - heat.current) * (animate ? Math.min(1, dt * 5) : 1);
    const scale = 0.34 + heat.current * 0.26;
    shell.scale.setScalar(scale);
    inner.scale.setScalar(0.1 + heat.current * 0.12);
    if (animate) {
      shell.rotation.y += dt * (0.25 + heat.current * 0.9);
      shell.rotation.x += dt * 0.15;
    }
    const base = index < active ? DONE : DORMANT;
    const shellMaterial = shell.material;
    const innerMaterial = inner.material;
    if (shellMaterial instanceof THREE.MeshBasicMaterial) {
      shellMaterial.color.copy(base).lerp(ACTIVE, heat.current);
    }
    if (innerMaterial instanceof THREE.MeshBasicMaterial) {
      innerMaterial.color.copy(base).lerp(ACTIVE, heat.current);
    }
  });

  return (
    <group position={[x, y, 0]}>
      <mesh
        ref={mesh}
        onClick={() => onSelect(index)}
        onPointerOver={() => {
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
        }}
      >
        <icosahedronGeometry args={[1, 0]} />
        <meshBasicMaterial wireframe toneMapped={false} />
      </mesh>
      <mesh ref={core}>
        <icosahedronGeometry args={[1, 2]} />
        <meshBasicMaterial toneMapped={false} />
      </mesh>
    </group>
  );
}

function Track({ points, active }: { points: THREE.Vector3[]; active: number }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points);
    const samples = curve.getPoints(120);
    const built = new THREE.BufferGeometry().setFromPoints(samples);
    built.setAttribute("color", new THREE.BufferAttribute(new Float32Array(samples.length * 3), 3));
    return built;
  }, [points]);
  const progress = useRef(0);
  const scratch = useMemo(() => new THREE.Color(), []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    const target = active / Math.max(1, points.length - 1);
    progress.current += (target - progress.current) * Math.min(1, Math.min(delta, 0.05) * 4);
    const colors = geometry.getAttribute("color");
    for (let i = 0; i < colors.count; i += 1) {
      const lit = i / (colors.count - 1) <= progress.current + 0.001;
      scratch.copy(lit ? ACTIVE : DORMANT);
      colors.setXYZ(i, scratch.r, scratch.g, scratch.b);
    }
    colors.needsUpdate = true;
  });

  const line = useMemo(
    () =>
      new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({ vertexColors: true, toneMapped: false }),
      ),
    [geometry],
  );
  useEffect(
    () => () => {
      if (line.material instanceof THREE.Material) line.material.dispose();
    },
    [line],
  );

  return <primitive object={line} />;
}

function FitCamera({ span }: { span: number }) {
  const { camera, size } = useThree();
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const aspect = size.width / Math.max(1, size.height);
    const halfWidth = span / 2 + 0.9;
    const distance = halfWidth / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * aspect);
    camera.position.set(0, 0, Math.max(4.2, distance));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height, span]);
  return null;
}

export default function PipelineScene({
  count,
  active,
  onSelect,
}: {
  count: number;
  active: number;
  onSelect: (index: number) => void;
}) {
  const [animate, setAnimate] = useState(true);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAnimate(!query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const spacing = 1.9;
  const span = (count - 1) * spacing;
  const points = useMemo(
    () =>
      Array.from(
        { length: count },
        (_, i) => new THREE.Vector3(i * spacing - span / 2, Math.sin(i * 1.15) * 0.42, 0),
      ),
    [count, span],
  );

  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov: 40, near: 0.1, far: 60, position: [0, 0, 10] }}
    >
      <FitCamera span={span} />
      <Track points={points} active={active} />
      {points.map((point, index) => (
        <Stage
          key={`stage-${point.x}`}
          index={index}
          active={active}
          x={point.x}
          y={point.y}
          animate={animate}
          onSelect={onSelect}
        />
      ))}
    </Canvas>
  );
}
