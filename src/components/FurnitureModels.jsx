import React, { Component, Suspense } from "react";
import { useGLTF } from "@react-three/drei";

class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function GltfModel({ url, w, d }) {
  const { scene } = useGLTF(url);
  const cloned = React.useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} scale={[w / 4, 1, d / 4]} />;
}

function BedModel({ w, d }) {
  const frameH = 0.45;
  const mattressH = 0.45;
  const headboardH = 2.1;

  return (
    <group>
      {/* Bed Frame */}
      <mesh castShadow receiveShadow position={[0, frameH / 2, 0]}>
        <boxGeometry args={[w, frameH, d]} />
        <meshStandardMaterial color="#6e4f3a" roughness={0.6} />
      </mesh>

      {/* Headboard */}
      <mesh castShadow receiveShadow position={[0, headboardH / 2, -d / 2 + 0.15]}>
        <boxGeometry args={[w, headboardH, 0.3]} />
        <meshStandardMaterial color="#573d2c" roughness={0.55} />
      </mesh>

      {/* Mattress */}
      <mesh castShadow receiveShadow position={[0, frameH + mattressH / 2, 0.1]}>
        <boxGeometry args={[w - 0.3, mattressH, d - 0.45]} />
        <meshStandardMaterial color="#f5f1ea" roughness={0.8} />
      </mesh>

      {/* Blanket / Duvet */}
      <mesh castShadow receiveShadow position={[0, frameH + mattressH + 0.06, d * 0.15]}>
        <boxGeometry args={[w - 0.25, 0.16, d * 0.6]} />
        <meshStandardMaterial color="#b89f82" roughness={0.85} />
      </mesh>

      {/* Two Pillows */}
      <mesh castShadow position={[-w * 0.22, frameH + mattressH + 0.15, -d / 2 + 0.9]}>
        <boxGeometry args={[w * 0.36, 0.24, 0.9]} />
        <meshStandardMaterial color="#ffffff" roughness={0.7} />
      </mesh>
      <mesh castShadow position={[w * 0.22, frameH + mattressH + 0.15, -d / 2 + 0.9]}>
        <boxGeometry args={[w * 0.36, 0.24, 0.9]} />
        <meshStandardMaterial color="#ffffff" roughness={0.7} />
      </mesh>
    </group>
  );
}

function SofaModel({ w, d }) {
  const seatH = 0.9;
  const backH = 2.0;
  const armW = 0.55;
  const innerW = Math.max(1, w - armW * 2);

  return (
    <group>
      {/* Base */}
      <mesh castShadow receiveShadow position={[0, 0.35, 0]}>
        <boxGeometry args={[w, 0.5, d]} />
        <meshStandardMaterial color="#5b5248" roughness={0.7} />
      </mesh>

      {/* Seat Cushions */}
      <mesh castShadow receiveShadow position={[0, seatH, 0.15]}>
        <boxGeometry args={[innerW, 0.55, d - 0.5]} />
        <meshStandardMaterial color="#d4c7b8" roughness={0.85} />
      </mesh>

      {/* Backrest */}
      <mesh castShadow receiveShadow position={[0, backH / 2 + 0.2, -d / 2 + 0.3]}>
        <boxGeometry args={[w, backH - 0.4, 0.6]} />
        <meshStandardMaterial color="#c4b5a3" roughness={0.85} />
      </mesh>

      {/* Left & Right Armrests */}
      <mesh castShadow receiveShadow position={[-w / 2 + armW / 2, 0.95, 0]}>
        <boxGeometry args={[armW, 1.3, d]} />
        <meshStandardMaterial color="#c4b5a3" roughness={0.8} />
      </mesh>
      <mesh castShadow receiveShadow position={[w / 2 - armW / 2, 0.95, 0]}>
        <boxGeometry args={[armW, 1.3, d]} />
        <meshStandardMaterial color="#c4b5a3" roughness={0.8} />
      </mesh>

      {/* Accent Pillows */}
      <mesh castShadow position={[-innerW * 0.32, seatH + 0.45, -d / 2 + 0.75]} rotation={[0.2, 0.25, 0]}>
        <boxGeometry args={[0.8, 0.7, 0.25]} />
        <meshStandardMaterial color="#a67c52" roughness={0.8} />
      </mesh>
      <mesh castShadow position={[innerW * 0.32, seatH + 0.45, -d / 2 + 0.75]} rotation={[0.2, -0.25, 0]}>
        <boxGeometry args={[0.8, 0.7, 0.25]} />
        <meshStandardMaterial color="#a67c52" roughness={0.8} />
      </mesh>
    </group>
  );
}

function Chair({ position, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Seat */}
      <mesh castShadow position={[0, 1.0, 0]}>
        <boxGeometry args={[1.1, 0.18, 1.1]} />
        <meshStandardMaterial color="#cbbba8" roughness={0.6} />
      </mesh>
      {/* Backrest */}
      <mesh castShadow position={[0, 1.65, -0.48]}>
        <boxGeometry args={[1.1, 1.2, 0.16]} />
        <meshStandardMaterial color="#b5a28c" roughness={0.6} />
      </mesh>
      {/* Legs */}
      {[
        [-0.45, 0.5, -0.45],
        [0.45, 0.5, -0.45],
        [-0.45, 0.5, 0.45],
        [0.45, 0.5, 0.45]
      ].map((pos, idx) => (
        <mesh key={idx} castShadow position={pos}>
          <boxGeometry args={[0.12, 1.0, 0.12]} />
          <meshStandardMaterial color="#4a3b32" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function TableModel({ w, d }) {
  const tableH = 1.9;
  const legOffsetX = w / 2 - 0.25;
  const legOffsetZ = d / 2 - 0.25;
  const isDining = w >= 5;

  return (
    <group>
      {/* Tabletop */}
      <mesh castShadow receiveShadow position={[0, tableH, 0]}>
        <boxGeometry args={[w, 0.22, d]} />
        <meshStandardMaterial color="#f0ece6" roughness={0.35} />
      </mesh>

      {/* Four Legs */}
      {[
        [-legOffsetX, tableH / 2, -legOffsetZ],
        [legOffsetX, tableH / 2, -legOffsetZ],
        [-legOffsetX, tableH / 2, legOffsetZ],
        [legOffsetX, tableH / 2, legOffsetZ]
      ].map((pos, idx) => (
        <mesh key={idx} castShadow position={pos}>
          <boxGeometry args={[0.22, tableH, 0.22]} />
          <meshStandardMaterial color="#5c4636" roughness={0.5} />
        </mesh>
      ))}

      {/* Dining Chairs */}
      {isDining && (
        <>
          <Chair position={[-w * 0.25, 0, -d / 2 - 0.6]} rotation={0} />
          <Chair position={[w * 0.25, 0, -d / 2 - 0.6]} rotation={0} />
          <Chair position={[-w * 0.25, 0, d / 2 + 0.6]} rotation={Math.PI} />
          <Chair position={[w * 0.25, 0, d / 2 + 0.6]} rotation={Math.PI} />
        </>
      )}
    </group>
  );
}

function ApplianceModel({ w, d }) {
  const h = 2.4;

  return (
    <group>
      {/* Main Body */}
      <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color="#cfd6de" roughness={0.3} metalness={0.25} />
      </mesh>

      {/* Top Control Strip */}
      <mesh position={[0, h - 0.25, d / 2 + 0.02]}>
        <boxGeometry args={[w - 0.15, 0.35, 0.05]} />
        <meshStandardMaterial color="#2b3138" roughness={0.4} />
      </mesh>

      {/* Control Dial */}
      <mesh position={[0, h - 0.25, d / 2 + 0.06]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.06, 16]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.5} roughness={0.2} />
      </mesh>

      {/* Front Drum Door */}
      <mesh position={[0, h * 0.42, d / 2 + 0.03]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[Math.min(w, d) * 0.32, Math.min(w, d) * 0.32, 0.08, 24]} />
        <meshStandardMaterial color="#1f2937" roughness={0.2} metalness={0.6} />
      </mesh>
    </group>
  );
}

export default function FurnitureModel({ item }) {
  const procedural = (() => {
    switch (item.type) {
      case "bed":
        return <BedModel w={item.w} d={item.d} />;
      case "sofa":
        return <SofaModel w={item.w} d={item.d} />;
      case "table":
        return <TableModel w={item.w} d={item.d} />;
      case "appliance":
        return <ApplianceModel w={item.w} d={item.d} />;
      default:
        return (
          <mesh castShadow position={[0, 0.9, 0]}>
            <boxGeometry args={[item.w, 1.8, item.d]} />
            <meshStandardMaterial color="#cccccc" />
          </mesh>
        );
    }
  })();

  if (item.modelUrl) {
    return (
      <ModelErrorBoundary fallback={procedural}>
        <Suspense fallback={procedural}>
          <GltfModel url={item.modelUrl} w={item.w} d={item.d} />
        </Suspense>
      </ModelErrorBoundary>
    );
  }

  return procedural;
}
