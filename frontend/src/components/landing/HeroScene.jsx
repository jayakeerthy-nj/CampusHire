import { useMemo, useState, useEffect, Component } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const GOLD = "#e89c2c";
const AMBER = "#f59e0b";

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (event) => setReduced(event.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);
  return reduced;
}

/**
 * 3D Rolling Golden Particle Wave Horizon
 * Recreates the exact amber/gold particle landscape from Image 1.
 */
function WaveField({ size = 110 }) {
  const reduced = useReducedMotion();

  const field = useMemo(() => {
    const count = size * size;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const step = 14 / (size - 1);

    for (let z = 0; z < size; z += 1) {
      for (let x = 0; x < size; x += 1) {
        const i = (z * size + x) * 3;
        const wx = (x - size / 2) * step;
        const wz = (z - size / 2) * step;
        positions[i] = wx;
        positions[i + 1] = 0;
        positions[i + 2] = wz;

        // Base particle tone
        colors[i] = 0.35;
        colors[i + 1] = 0.22;
        colors[i + 2] = 0.06;
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.038,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });

    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;

    return { points, positions, colors, geometry, step };
  }, [size]);

  useFrame((state) => {
    if (reduced) return;
    const t = state.clock.getElapsedTime();
    const { positions, colors, geometry, step } = field;

    for (let z = 0; z < size; z += 1) {
      for (let x = 0; x < size; x += 1) {
        const i = (z * size + x) * 3;
        const wx = (x - size / 2) * step;
        const wz = (z - size / 2) * step;

        // Smooth undulating rolling waves
        const y =
          Math.sin(wx * 0.65 + t * 0.38) * 0.62 +
          Math.cos(wz * 0.52 - t * 0.25) * 0.5 +
          Math.sin((wx + wz) * 0.35 + t * 0.18) * 0.25;

        positions[i + 1] = y;

        // Golden luminous crests fading into dark amber troughs
        const lift = Math.max(0, Math.min(1, (y + 1.2) / 2.4));
        colors[i] = 0.25 + 0.75 * lift;
        colors[i + 1] = 0.16 + 0.55 * lift;
        colors[i + 2] = 0.04 + 0.22 * lift;
      }
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
  });

  return <primitive object={field.points} position={[0, -1.0, 0]} />;
}

export default function HeroScene() {
  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[3, 6, 5]} intensity={1.2} color={GOLD} />
      <pointLight position={[-6, 3, -2]} intensity={0.4} color={AMBER} />
      <WaveField />
    </>
  );
}

/** Error boundary prevents WebGL failure from affecting the surrounding UI */
export class SceneBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgba(232,156,44,0.18),transparent_65%)]"
        />
      );
    }
    return this.props.children;
  }
}
