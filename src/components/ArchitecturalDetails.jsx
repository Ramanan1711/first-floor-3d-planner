import React from "react";

export function PottedPlant({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      {/* Pot */}
      <mesh castShadow position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.4, 0.3, 0.7, 12]} />
        <meshStandardMaterial color="#8c6d53" roughness={0.8} />
      </mesh>
      {/* Foliage */}
      <mesh castShadow position={[0, 1.0, 0]}>
        <dodecahedronGeometry args={[0.6, 1]} />
        <meshStandardMaterial color="#3c5a37" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0.25, 1.3, 0.15]}>
        <dodecahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial color="#4a6b44" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[-0.22, 1.25, -0.15]}>
        <dodecahedronGeometry args={[0.4, 1]} />
        <meshStandardMaterial color="#344e30" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function WindowFrame({ position, rotation = [0, 0, 0], width = 6, height = 5.5 }) {
  const frameThick = 0.28;
  return (
    <group position={position} rotation={rotation}>
      {/* Outer Wood Frame */}
      <mesh castShadow position={[0, height / 2, 0]}>
        <boxGeometry args={[width, 0.25, frameThick]} />
        <meshStandardMaterial color="#6e4b32" roughness={0.5} />
      </mesh>
      <mesh castShadow position={[0, -height / 2, 0]}>
        <boxGeometry args={[width, 0.25, frameThick]} />
        <meshStandardMaterial color="#6e4b32" roughness={0.5} />
      </mesh>
      <mesh castShadow position={[-width / 2, 0, 0]}>
        <boxGeometry args={[0.25, height, frameThick]} />
        <meshStandardMaterial color="#6e4b32" roughness={0.5} />
      </mesh>
      <mesh castShadow position={[width / 2, 0, 0]}>
        <boxGeometry args={[0.25, height, frameThick]} />
        <meshStandardMaterial color="#6e4b32" roughness={0.5} />
      </mesh>

      {/* Horizontal Mullions */}
      {[-height * 0.25, 0, height * 0.25].map((y, idx) => (
        <mesh key={idx} position={[0, y, 0]}>
          <boxGeometry args={[width - 0.3, 0.14, 0.18]} />
          <meshStandardMaterial color="#7d563a" roughness={0.5} />
        </mesh>
      ))}

      {/* Glass Pane */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[width - 0.3, height - 0.3]} />
        <meshStandardMaterial
          color="#a8cde0"
          transparent
          opacity={0.32}
          roughness={0.1}
          metalness={0.2}
        />
      </mesh>
    </group>
  );
}

export function OpenDoor({ position, rotation = [0, 0, 0], width = 2.8, height = 7.2 }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Door Frame */}
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, 0.2, 0.45]} />
        <meshStandardMaterial color="#5c402c" roughness={0.6} />
      </mesh>
      {/* Angled Open Door Leaf */}
      <group position={[-width / 2 + 0.1, 0, 0]} rotation={[0, 0.85, 0]}>
        <mesh castShadow position={[width / 2 - 0.1, height / 2, 0]}>
          <boxGeometry args={[width - 0.2, height - 0.1, 0.14]} />
          <meshStandardMaterial color="#8f6a4a" roughness={0.55} />
        </mesh>
        {/* Handle */}
        <mesh position={[width - 0.5, 3.4, 0.1]}>
          <sphereGeometry args={[0.1, 10, 10]} />
          <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

export function WallTV({ position, rotation = [0, 0, 0], width = 3.8 }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Screen */}
      <mesh castShadow position={[0, 4.2, 0]}>
        <boxGeometry args={[width, 2.2, 0.14]} />
        <meshStandardMaterial color="#14181f" roughness={0.2} metalness={0.4} />
      </mesh>
      {/* Low Media Console */}
      <mesh castShadow receiveShadow position={[0, 0.65, 0.45]}>
        <boxGeometry args={[width + 1.2, 1.1, 1.1]} />
        <meshStandardMaterial color="#b39374" roughness={0.6} />
      </mesh>
    </group>
  );
}

export function FlutedWall({ position, width = 10.6, height = 9.5 }) {
  const slatCount = 22;
  const step = width / slatCount;
  return (
    <group position={position}>
      {Array.from({ length: slatCount }).map((_, idx) => {
        const z = -width / 2 + step / 2 + idx * step;
        return (
          <mesh key={idx} castShadow position={[0, height / 2, z]}>
            <boxGeometry args={[0.14, height, 0.16]} />
            <meshStandardMaterial color="#7a5338" roughness={0.55} />
          </mesh>
        );
      })}
    </group>
  );
}

export function StaircaseDetails({ width, depth }) {
  const steps = 12;
  const stairWidth = width * 0.62;
  const stepRun = stairWidth / steps;
  const totalRise = 6.5;
  const stepRise = totalRise / steps;

  return (
    <group>
      {/* Steps climbing right-to-left */}
      {Array.from({ length: steps }).map((_, i) => {
        const h = (i + 1) * stepRise;
        const x = -width / 2 + stairWidth - i * stepRun - stepRun / 2;
        return (
          <mesh key={i} castShadow receiveShadow position={[x, h / 2, 0.4]}>
            <boxGeometry args={[stepRun + 0.04, h, depth - 1.4]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#b8b2aa" : "#aba49c"} roughness={0.75} />
          </mesh>
        );
      })}

      {/* Center Handrail */}
      <mesh
        castShadow
        position={[-width / 2 + stairWidth / 2, totalRise / 2 + 1.4, 0.4]}
        rotation={[0, 0, -Math.atan2(totalRise, stairWidth)]}
      >
        <boxGeometry args={[Math.hypot(stairWidth, totalRise), 0.12, 0.12]} />
        <meshStandardMaterial color="#2f3338" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Woven Entry Doormat */}
      <mesh receiveShadow position={[width * 0.2, 0.18, depth / 2 - 1.1]}>
        <boxGeometry args={[2.8, 0.08, 1.6]} />
        <meshStandardMaterial color="#7a5836" roughness={0.95} />
      </mesh>
    </group>
  );
}

export function KitchenDetails({ width, depth }) {
  const counterH = 2.8;
  const counterD = 2.2;

  return (
    <group>
      {/* Top Peninsula Counter */}
      <mesh castShadow receiveShadow position={[0.8, counterH / 2, -depth / 2 + 1.2]}>
        <boxGeometry args={[width - 1.8, counterH, counterD]} />
        <meshStandardMaterial color="#4e545b" roughness={0.5} />
      </mesh>
      <mesh receiveShadow position={[0.8, counterH + 0.08, -depth / 2 + 1.2]}>
        <boxGeometry args={[width - 1.7, 0.16, counterD + 0.1]} />
        <meshStandardMaterial color="#d4d7db" roughness={0.25} />
      </mesh>

      {/* Bottom Main Counter (with Sink & Cooktop) */}
      <mesh castShadow receiveShadow position={[-1.2, counterH / 2, depth / 2 - 1.2]}>
        <boxGeometry args={[width - 2.6, counterH, counterD]} />
        <meshStandardMaterial color="#3c4045" roughness={0.5} />
      </mesh>
      <mesh receiveShadow position={[-1.2, counterH + 0.08, depth / 2 - 1.2]}>
        <boxGeometry args={[width - 2.5, 0.16, counterD + 0.1]} />
        <meshStandardMaterial color="#202326" roughness={0.2} />
      </mesh>

      {/* Double Stainless Sink */}
      <mesh position={[0.2, counterH + 0.17, depth / 2 - 1.2]}>
        <boxGeometry args={[2.2, 0.06, 1.4]} />
        <meshStandardMaterial color="#b4bcc4" metalness={0.7} roughness={0.25} />
      </mesh>
      {/* Faucet */}
      <mesh position={[0.2, counterH + 0.55, depth / 2 - 1.75]}>
        <cylinderGeometry args={[0.06, 0.06, 0.7, 8]} />
        <meshStandardMaterial color="#d1d5db" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Induction Cooktop */}
      <mesh position={[-3.2, counterH + 0.17, depth / 2 - 1.2]}>
        <boxGeometry args={[2.2, 0.05, 1.5]} />
        <meshStandardMaterial color="#111315" roughness={0.15} metalness={0.3} />
      </mesh>

      {/* Right Side Counter / Pantry */}
      <mesh castShadow receiveShadow position={[width / 2 - 1.1, counterH / 2, 0]}>
        <boxGeometry args={[2.0, counterH, depth - 5]} />
        <meshStandardMaterial color="#3c4045" roughness={0.5} />
      </mesh>
    </group>
  );
}

export function BathroomDetails({ width, depth, mirrorSide = "left" }) {
  const vanityX = mirrorSide === "left" ? -width / 2 + 0.95 : width / 2 - 0.95;
  const toiletX = mirrorSide === "left" ? width / 2 - 1.0 : -width / 2 + 1.0;

  return (
    <group>
      {/* Vanity Cabinet */}
      <mesh castShadow receiveShadow position={[vanityX, 1.3, 0.4]}>
        <boxGeometry args={[1.5, 2.3, 2.8]} />
        <meshStandardMaterial color="#a68c6e" roughness={0.6} />
      </mesh>
      {/* Vanity Sink Top */}
      <mesh position={[vanityX, 2.52, 0.4]}>
        <boxGeometry args={[1.6, 0.16, 2.9]} />
        <meshStandardMaterial color="#f5f3ef" roughness={0.2} />
      </mesh>
      {/* Mirror */}
      <mesh position={[mirrorSide === "left" ? -width / 2 + 0.25 : width / 2 - 0.25, 4.4, 0.4]}>
        <boxGeometry args={[0.08, 2.4, 2.2]} />
        <meshStandardMaterial color="#b8d0e0" metalness={0.8} roughness={0.1} />
      </mesh>

      {/* Glass Shower Partition */}
      <mesh position={[0, 3.6, -depth / 2 + 2.6]}>
        <boxGeometry args={[width - 0.6, 6.8, 0.1]} />
        <meshStandardMaterial color="#cce2ee" transparent opacity={0.32} roughness={0.1} />
      </mesh>

      {/* Toilet */}
      <group position={[toiletX, 0.15, 0.8]}>
        <mesh castShadow position={[0, 0.65, 0]}>
          <cylinderGeometry args={[0.55, 0.45, 1.3, 14]} />
          <meshStandardMaterial color="#ffffff" roughness={0.2} />
        </mesh>
        <mesh castShadow position={[0, 1.4, -0.45]}>
          <boxGeometry args={[1.1, 1.3, 0.5]} />
          <meshStandardMaterial color="#ffffff" roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

export function BalconyDetails({ width, depth }) {
  return (
    <group>
      {/* Glass Railing along North Edge */}
      <mesh position={[0, 1.7, -depth / 2 + 0.15]}>
        <boxGeometry args={[width - 0.2, 3.1, 0.12]} />
        <meshStandardMaterial color="#b7d5e5" transparent opacity={0.38} roughness={0.1} />
      </mesh>
      {/* Top Metal Rail */}
      <mesh position={[0, 3.3, -depth / 2 + 0.15]}>
        <boxGeometry args={[width, 0.14, 0.22]} />
        <meshStandardMaterial color="#4b5563" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Balcony Corner Plants */}
      <PottedPlant position={[-width / 2 + 0.7, 0.15, -depth / 2 + 0.8]} scale={1.1} />
      <PottedPlant position={[width / 2 - 0.7, 0.15, -depth / 2 + 0.8]} scale={0.95} />
    </group>
  );
}
