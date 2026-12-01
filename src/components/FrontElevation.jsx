import React from "react";
import { Text } from "@react-three/drei";

function WallSconce({ position, dark = false }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[0.32, 0.72, 0.22]} />
        <meshStandardMaterial color={dark ? "#22252a" : "#b89f78"} metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <boxGeometry args={[0.24, 0.56, 0.1]} />
        <meshStandardMaterial
          color="#fff3d6"
          emissive="#ffcf70"
          emissiveIntensity={1.4}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

function PillarLantern({ position }) {
  return (
    <group position={position}>
      <mesh castShadow position={[0, 0.25, 0]}>
        <boxGeometry args={[0.45, 0.5, 0.45]} />
        <meshStandardMaterial color="#25282c" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.28, 0]}>
        <boxGeometry args={[0.32, 0.34, 0.48]} />
        <meshStandardMaterial
          color="#fff3d6"
          emissive="#ffcf70"
          emissiveIntensity={1.2}
        />
      </mesh>
    </group>
  );
}

function GatePanel({ width, height, position }) {
  const slatCount = 10;
  const woodW = width * 0.48;
  const grilleW = (width - woodW) / 2;

  return (
    <group position={position}>
      {/* Outer Charcoal Frame */}
      <mesh castShadow position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, 0.12]} />
        <meshStandardMaterial color="#2c3035" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Left & Right Vertical Grille Bars */}
      {[-width / 2 + grilleW / 2, width / 2 - grilleW / 2].map((gx, sideIdx) => (
        <group key={sideIdx} position={[gx, height / 2, 0.07]}>
          {[-0.35, 0, 0.35].map((barOff, bIdx) => (
            <mesh key={bIdx} position={[barOff * grilleW, 0, 0]}>
              <boxGeometry args={[0.07, height - 0.2, 0.06]} />
              <meshStandardMaterial color="#1f2226" metalness={0.6} roughness={0.3} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Center Horizontal Wood Slats */}
      {Array.from({ length: slatCount }).map((_, idx) => {
        const y = 0.35 + idx * ((height - 0.5) / slatCount);
        return (
          <mesh key={idx} castShadow position={[0, y, 0.08]}>
            <boxGeometry args={[woodW, (height - 0.8) / slatCount, 0.08]} />
            <meshStandardMaterial color="#9c6234" roughness={0.55} />
          </mesh>
        );
      })}
    </group>
  );
}

function PorchColumn({ position }) {
  return (
    <group position={position}>
      {/* Base */}
      <mesh castShadow receiveShadow position={[0, 0.35, 0]}>
        <boxGeometry args={[1.1, 0.7, 1.1]} />
        <meshStandardMaterial color="#dfd3be" roughness={0.7} />
      </mesh>
      {/* Shaft */}
      <mesh castShadow receiveShadow position={[0, 4.9, 0]}>
        <boxGeometry args={[0.85, 8.4, 0.85]} />
        <meshStandardMaterial color="#e8decb" roughness={0.7} />
      </mesh>
      {/* Capital */}
      <mesh castShadow receiveShadow position={[0, 9.3, 0]}>
        <boxGeometry args={[1.15, 0.55, 1.15]} />
        <meshStandardMaterial color="#dfd3be" roughness={0.7} />
      </mesh>
    </group>
  );
}

function FoliageCluster({ position, count = 6, spread = 1.8 }) {
  return (
    <group position={position}>
      {Array.from({ length: count }).map((_, i) => {
        const x = ((i / (count - 1 || 1)) - 0.5) * spread;
        const y = (i % 2) * 0.22;
        return (
          <mesh key={i} castShadow position={[x, y, (i % 3) * 0.12]}>
            <dodecahedronGeometry args={[0.48, 1]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#3f6a34" : "#517d42"} roughness={0.85} />
          </mesh>
        );
      })}
    </group>
  );
}

export default function FrontElevation() {
  const frontZ = 24.7;
  const cream = "#dfd3be";
  const lightWall = "#ede5d6";
  const charcoal = "#44484d";
  const wood = "#9e6637";

  return (
    <group position={[0, 0, 0]}>
      {/* === GROUND FLOOR BASE STRUCTURE (y: 0 to 10) === */}
      <mesh receiveShadow position={[5.5, 0.1, 2.5]}>
        <boxGeometry args={[27, 0.2, 42]} />
        <meshStandardMaterial color="#b9b3aa" roughness={0.9} />
      </mesh>
      {/* Ground Floor Main Shell behind Porch (y: 0 to 9.85) */}
      <mesh castShadow receiveShadow position={[5.5, 4.92, 1.5]}>
        <boxGeometry args={[27, 9.85, 36]} />
        <meshStandardMaterial color="#d8d1c5" roughness={0.85} />
      </mesh>

      {/* === STREET, SIDEWALK & PLANTER BED === */}
      <mesh receiveShadow position={[5.5, -0.08, frontZ + 4.5]}>
        <boxGeometry args={[36, 0.16, 6]} />
        <meshStandardMaterial color="#3c4045" roughness={0.9} />
      </mesh>
      <mesh receiveShadow position={[5.5, 0.05, frontZ + 1.8]}>
        <boxGeometry args={[34, 0.14, 2.2]} />
        <meshStandardMaterial color="#c8c4bc" roughness={0.85} />
      </mesh>
      <FoliageCluster position={[15.5, 0.55, frontZ + 1.65]} count={8} spread={4.8} />

      {/* === LEFT 2.5-STORY FEATURE TOWER (x: -8 to +1, y: 0 to 26) === */}
      {/* Main Charcoal Tower Body */}
      <mesh castShadow receiveShadow position={[-3.5, 13, frontZ]}>
        <boxGeometry args={[9, 26, 0.7]} />
        <meshStandardMaterial color={charcoal} roughness={0.8} />
      </mesh>

      {/* Outer Cream Left Pillar & Top Beam */}
      <mesh castShadow receiveShadow position={[-7.8, 13, frontZ + 0.1]}>
        <boxGeometry args={[0.6, 26, 0.9]} />
        <meshStandardMaterial color={cream} roughness={0.65} />
      </mesh>
      <mesh castShadow receiveShadow position={[5.5, 25.6, frontZ + 0.1]}>
        <boxGeometry args={[27.2, 0.8, 0.9]} />
        <meshStandardMaterial color={cream} roughness={0.65} />
      </mesh>

      {/* Vertical Wood Fluted Slat Strip on Left Tower */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={`flute-${i}`} castShadow position={[-6.4 + i * 0.15, 12.6, frontZ + 0.4]}>
          <boxGeometry args={[0.09, 24.8, 0.12]} />
          <meshStandardMaterial color={wood} roughness={0.55} />
        </mesh>
      ))}

      {/* Two Thin Gold/Brass Vertical Trim Strips */}
      {[-3.0, -1.6].map((gx, idx) => (
        <mesh key={`gold-${idx}`} position={[gx, 12.6, frontZ + 0.38]}>
          <boxGeometry args={[0.08, 24.8, 0.06]} />
          <meshStandardMaterial color="#c8a96e" metalness={0.8} roughness={0.25} />
        </mesh>
      ))}

      {/* Right Cream Diagonal-Top Band on Tower */}
      <mesh castShadow receiveShadow position={[0.2, 9.5, frontZ + 0.12]}>
        <boxGeometry args={[1.6, 19, 0.6]} />
        <meshStandardMaterial color={cream} roughness={0.65} />
      </mesh>

      {/* 4 Glowing Wall Sconces on Left Tower */}
      <WallSconce position={[-3.9, 8.0, frontZ + 0.42]} />
      <WallSconce position={[-3.9, 17.5, frontZ + 0.42]} />
      <WallSconce position={[0.2, 6.5, frontZ + 0.48]} />
      <WallSconce position={[0.2, 14.5, frontZ + 0.48]} />

      {/* === GROUND FLOOR PORCH & COMPOUND GATES (x: +1 to +19, y: 0 to 10) === */}
      <PorchColumn position={[3.8, 0, frontZ - 0.8]} />
      <PorchColumn position={[14.5, 0, frontZ - 0.8]} />

      {/* Porch Wood Soffit Under First Floor Slab */}
      <mesh receiveShadow position={[10, 9.7, frontZ - 1.2]}>
        <boxGeometry args={[17.8, 0.25, 3.2]} />
        <meshStandardMaterial color={wood} roughness={0.6} />
      </mesh>

      {/* Left Pedestrian Gate (x: 0.4 to 2.4) */}
      <GatePanel width={2.0} height={4.4} position={[1.4, 0.15, frontZ + 1.0]} />

      {/* Center Compound Wall & Pillar */}
      <mesh castShadow receiveShadow position={[3.3, 2.2, frontZ + 1.0]}>
        <boxGeometry args={[1.8, 4.2, 0.4]} />
        <meshStandardMaterial color={lightWall} roughness={0.75} />
      </mesh>
      <PillarLantern position={[3.6, 4.3, frontZ + 1.0]} />

      {/* Main Double Driveway Gates (x: 4.3 to 11.7) */}
      <GatePanel width={3.6} height={4.4} position={[6.1, 0.15, frontZ + 1.0]} />
      <GatePanel width={3.6} height={4.4} position={[9.8, 0.15, frontZ + 1.0]} />

      {/* Right Compound Wall with "NO: 42" */}
      <group position={[15.4, 0, frontZ + 1.0]}>
        <mesh castShadow receiveShadow position={[0, 2.2, 0]}>
          <boxGeometry args={[7.2, 4.4, 0.45]} />
          <meshStandardMaterial color="#55595e" roughness={0.8} />
        </mesh>
        <mesh receiveShadow position={[0.3, 1.8, 0.24]}>
          <boxGeometry args={[4.4, 2.5, 0.08]} />
          <meshStandardMaterial color={lightWall} roughness={0.7} />
        </mesh>
        <Text
          position={[-1.9, 3.6, 0.28]}
          fontSize={0.55}
          color="#d4b475"
          anchorX="left"
          anchorY="middle"
        >
          NO: 42
        </Text>
        <PillarLantern position={[-3.2, 4.4, 0]} />
        <WallSconce position={[3.0, 2.4, 0.28]} />
      </group>

      {/* === FIRST FLOOR BALCONY & CANTILEVERED ROOM (y: 10 to 20) === */}
      {/* First Floor Slab */}
      <mesh castShadow receiveShadow position={[10.0, 10.1, frontZ - 0.6]}>
        <boxGeometry args={[18.2, 0.55, 3.8]} />
        <meshStandardMaterial color={cream} roughness={0.65} />
      </mesh>

      {/* Left/Center Balcony Recessed Back Wall (x: 1 to 10.5) */}
      <mesh receiveShadow position={[5.75, 15, frontZ - 2.2]}>
        <boxGeometry args={[9.5, 9.6, 0.4]} />
        <meshStandardMaterial color={lightWall} roughness={0.7} />
      </mesh>
      {/* Balcony Wood Ceiling + Downlights */}
      <mesh receiveShadow position={[5.75, 19.65, frontZ - 0.8]}>
        <boxGeometry args={[9.5, 0.25, 3.2]} />
        <meshStandardMaterial color={wood} roughness={0.55} />
      </mesh>
      <WallSconce position={[5.3, 14.5, frontZ - 1.95]} />

      {/* Balcony Dark Wood Entry Door */}
      <mesh castShadow position={[8.6, 13.8, frontZ - 1.95]}>
        <boxGeometry args={[2.3, 7.2, 0.16]} />
        <meshStandardMaterial color="#4f3727" roughness={0.55} />
      </mesh>

      {/* Balcony Glass Railing with Gold Handrail */}
      <mesh position={[5.75, 11.8, frontZ + 0.9]}>
        <boxGeometry args={[9.2, 3.0, 0.08]} />
        <meshStandardMaterial color="#b7d8e8" transparent opacity={0.32} roughness={0.1} />
      </mesh>
      <mesh position={[5.75, 13.35, frontZ + 0.9]}>
        <boxGeometry args={[9.3, 0.12, 0.16]} />
        <meshStandardMaterial color="#c8a96e" metalness={0.8} roughness={0.25} />
      </mesh>
      {[1.2, 4.2, 7.3, 10.2].map((px, idx) => (
        <mesh key={`post-${idx}`} position={[px, 11.8, frontZ + 0.9]}>
          <boxGeometry args={[0.1, 3.1, 0.14]} />
          <meshStandardMaterial color="#c8a96e" metalness={0.8} roughness={0.25} />
        </mesh>
      ))}
      <FoliageCluster position={[2.2, 11.1, frontZ + 0.2]} count={4} spread={1.2} />

      {/* Right Cantilevered Kitchen Box Room (x: 10.5 to 19.0, y: 10 to 20) with Real See-Through Window */}
      <group position={[14.75, 15, frontZ + 0.2]}>
        {/* Hollow Charcoal Cladding Around 5.2 x 3.8 Kitchen Window Opening */}
        {/* Bottom Wall Below Sill */}
        <mesh castShadow receiveShadow position={[0, -3.25, 0]}>
          <boxGeometry args={[8.4, 3.1, 2.2]} />
          <meshStandardMaterial color={charcoal} roughness={0.75} />
        </mesh>
        {/* Top Wall Above Lintel */}
        <mesh castShadow receiveShadow position={[0, 3.45, 0]}>
          <boxGeometry args={[8.4, 2.7, 2.2]} />
          <meshStandardMaterial color={charcoal} roughness={0.75} />
        </mesh>
        {/* Left Wall Pillar */}
        <mesh castShadow receiveShadow position={[-3.4, 0.2, 0]}>
          <boxGeometry args={[1.6, 3.8, 2.2]} />
          <meshStandardMaterial color={charcoal} roughness={0.75} />
        </mesh>
        {/* Right Wall Pillar */}
        <mesh castShadow receiveShadow position={[3.4, 0.2, 0]}>
          <boxGeometry args={[1.6, 3.8, 2.2]} />
          <meshStandardMaterial color={charcoal} roughness={0.75} />
        </mesh>

        {/* Cream Outer Frame */}
        <mesh position={[0, 4.75, 0.1]}>
          <boxGeometry args={[8.6, 0.45, 2.4]} />
          <meshStandardMaterial color={cream} roughness={0.65} />
        </mesh>
        <mesh position={[4.15, 0, 0.1]}>
          <boxGeometry args={[0.45, 9.8, 2.4]} />
          <meshStandardMaterial color={cream} roughness={0.65} />
        </mesh>

        {/* Wood Outer Window Frame */}
        <mesh position={[0, 2.02, 1.0]}>
          <boxGeometry args={[5.2, 0.18, 0.3]} />
          <meshStandardMaterial color="#6e4b32" roughness={0.5} />
        </mesh>
        <mesh position={[0, -1.62, 1.0]}>
          <boxGeometry args={[5.2, 0.18, 0.3]} />
          <meshStandardMaterial color="#6e4b32" roughness={0.5} />
        </mesh>
        <mesh position={[-2.52, 0.2, 1.0]}>
          <boxGeometry args={[0.18, 3.8, 0.3]} />
          <meshStandardMaterial color="#6e4b32" roughness={0.5} />
        </mesh>
        <mesh position={[2.52, 0.2, 1.0]}>
          <boxGeometry args={[0.18, 3.8, 0.3]} />
          <meshStandardMaterial color="#6e4b32" roughness={0.5} />
        </mesh>

        {/* 3-Pane Vertical Mullions */}
        <mesh position={[-0.85, 0.2, 1.0]}>
          <boxGeometry args={[0.1, 3.5, 0.14]} />
          <meshStandardMaterial color="#25282c" roughness={0.4} />
        </mesh>
        <mesh position={[0.85, 0.2, 1.0]}>
          <boxGeometry args={[0.1, 3.5, 0.14]} />
          <meshStandardMaterial color="#25282c" roughness={0.4} />
        </mesh>

        {/* Transparent Kitchen Window Glass */}
        <mesh position={[0, 0.2, 1.0]}>
          <planeGeometry args={[4.9, 3.5]} />
          <meshStandardMaterial
            color="#bde0f0"
            transparent
            opacity={0.22}
            roughness={0.08}
            depthWrite={false}
          />
        </mesh>

        <WallSconce position={[-3.3, 0.2, 1.15]} dark />
        <WallSconce position={[3.3, 0.2, 1.15]} dark />
      </group>

      {/* === SECOND / TERRACE LEVEL (y: 20 to 26) === */}
      {/* Terrace Slab */}
      <mesh castShadow receiveShadow position={[10.0, 20.1, frontZ - 0.6]}>
        <boxGeometry args={[18.2, 0.5, 3.6]} />
        <meshStandardMaterial color={cream} roughness={0.65} />
      </mesh>
      {/* Right Outer Frame Pillar */}
      <mesh castShadow receiveShadow position={[18.75, 22.8, frontZ + 0.1]}>
        <boxGeometry args={[0.6, 5.6, 0.9]} />
        <meshStandardMaterial color={cream} roughness={0.65} />
      </mesh>
      {/* Terrace Wood Soffit */}
      <mesh receiveShadow position={[10, 25.15, frontZ - 0.6]}>
        <boxGeometry args={[17.8, 0.22, 3.0]} />
        <meshStandardMaterial color={wood} roughness={0.55} />
      </mesh>

      {/* Left Cream Paneled Terrace Wall */}
      <mesh castShadow receiveShadow position={[6.1, 22.7, frontZ - 1.4]}>
        <boxGeometry args={[10.2, 4.9, 0.4]} />
        <meshStandardMaterial color={lightWall} roughness={0.7} />
      </mesh>

      {/* Right Terrace Vertical Louver Screen + Trailing Plants */}
      <group position={[14.8, 22.7, frontZ + 0.1]}>
        {Array.from({ length: 20 }).map((_, idx) => (
          <mesh key={`louver-${idx}`} castShadow position={[-3.3 + idx * 0.35, 0, 0]}>
            <boxGeometry args={[0.1, 4.9, 0.18]} />
            <meshStandardMaterial color="#3c4045" metalness={0.4} roughness={0.4} />
          </mesh>
        ))}
        {/* Planter Box + Trailing Greenery */}
        <mesh castShadow position={[0, -2.0, 0.25]}>
          <boxGeometry args={[7.2, 0.9, 0.8]} />
          <meshStandardMaterial color="#e5e0d6" roughness={0.7} />
        </mesh>
        <FoliageCluster position={[0, -1.35, 0.45]} count={9} spread={6.2} />
      </group>
    </group>
  );
}
