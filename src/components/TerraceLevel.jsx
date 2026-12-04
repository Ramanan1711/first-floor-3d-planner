import React from "react";
import { PottedPlant } from "./ArchitecturalDetails";

export default function TerraceLevel() {
  const y = 20.05;
  const parapetH = 3.2;

  return (
    <group position={[0, y, 0]}>
      {/* Main Rooftop Slab (covers First Floor Footprint: x -8..19, z -16.5..21.5) */}
      <mesh receiveShadow castShadow position={[5.5, 0, 2.5]}>
        <boxGeometry args={[27, 0.3, 38]} />
        <meshStandardMaterial color="#cdc7bd" roughness={0.85} />
      </mesh>

      {/* Perimeter Parapet Walls */}
      <mesh castShadow receiveShadow position={[5.5, parapetH / 2, -16.3]}>
        <boxGeometry args={[27, parapetH, 0.4]} />
        <meshStandardMaterial color="#dfd3be" roughness={0.75} />
      </mesh>
      <mesh castShadow receiveShadow position={[-7.8, parapetH / 2, 2.5]}>
        <boxGeometry args={[0.4, parapetH, 38]} />
        <meshStandardMaterial color="#dfd3be" roughness={0.75} />
      </mesh>
      <mesh castShadow receiveShadow position={[18.8, parapetH / 2, 2.5]}>
        <boxGeometry args={[0.4, parapetH, 38]} />
        <meshStandardMaterial color="#dfd3be" roughness={0.75} />
      </mesh>

      {/* Staircase Bulkhead / Roof Access Cabin (above Staircase x: -8..8, z: 15.5..21.5) */}
      <group position={[-4.5, 0, 18.5]}>
        <mesh castShadow receiveShadow position={[0, 3.5, 0]}>
          <boxGeometry args={[6.4, 7.0, 5.6]} />
          <meshStandardMaterial color="#e5ddd0" roughness={0.7} />
        </mesh>
        {/* Roof Access Door */}
        <mesh castShadow position={[3.22, 3.4, 0]}>
          <boxGeometry args={[0.12, 6.4, 2.6]} />
          <meshStandardMaterial color="#6e472b" roughness={0.55} />
        </mesh>
      </group>

      {/* Pergola Lounge Area (Center-Left Terrace: x -2..7, z 0..10) */}
      <group position={[2.5, 0.15, 5]}>
        {/* Wood Decking */}
        <mesh receiveShadow position={[0, 0.06, 0]}>
          <boxGeometry args={[9.5, 0.12, 10.5]} />
          <meshStandardMaterial color="#9c6e46" roughness={0.75} />
        </mesh>
        {/* Pergola Posts */}
        {[
          [-4.4, -4.8],
          [4.4, -4.8],
          [-4.4, 4.8],
          [4.4, 4.8]
        ].map(([px, pz], idx) => (
          <mesh key={`ppost-${idx}`} castShadow position={[px, 3.8, pz]}>
            <boxGeometry args={[0.32, 7.6, 0.32]} />
            <meshStandardMaterial color="#3c4045" metalness={0.4} roughness={0.5} />
          </mesh>
        ))}
        {/* Pergola Slats */}
        {Array.from({ length: 11 }).map((_, idx) => (
          <mesh key={`pslat-${idx}`} castShadow position={[0, 7.7, -4.5 + idx * 0.9]}>
            <boxGeometry args={[9.4, 0.18, 0.24]} />
            <meshStandardMaterial color="#6e4b32" roughness={0.6} />
          </mesh>
        ))}
        {/* Outdoor Lounge Sofa & Table */}
        <mesh castShadow position={[0, 0.65, -2.5]}>
          <boxGeometry args={[5.8, 1.1, 2.2]} />
          <meshStandardMaterial color="#d4c7b8" roughness={0.85} />
        </mesh>
        <mesh castShadow position={[0, 0.55, 0.4]}>
          <boxGeometry args={[3.2, 0.9, 1.8]} />
          <meshStandardMaterial color="#5c4636" roughness={0.55} />
        </mesh>
      </group>

      {/* Rooftop Potted Garden */}
      <PottedPlant position={[-5.5, 0.15, -13.5]} scale={1.3} />
      <PottedPlant position={[16.5, 0.15, -13.5]} scale={1.3} />
      <PottedPlant position={[16.5, 0.15, 10.0]} scale={1.2} />
      <PottedPlant position={[-5.5, 0.15, 10.0]} scale={1.2} />

      {/* Solar Panel Array (North-East Roof: x 11..17, z -12..-2) */}
      <group position={[13.5, 0.15, -7]}>
        {[-3, 0, 3].map((pz, idx) => (
          <group key={`solar-${idx}`} position={[0, 1.1, pz]} rotation={[0.38, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[5.8, 0.1, 2.4]} />
              <meshStandardMaterial color="#1e3a5f" metalness={0.7} roughness={0.2} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Overhead Water Tank on Steel Stand (North-West Roof: x -4, z -11) */}
      <group position={[-4.5, 0.15, -11]}>
        <mesh castShadow position={[0, 1.2, 0]}>
          <boxGeometry args={[2.8, 2.4, 2.8]} />
          <meshStandardMaterial color="#4b5563" metalness={0.5} roughness={0.5} />
        </mesh>
        <mesh castShadow position={[0, 3.6, 0]}>
          <cylinderGeometry args={[1.35, 1.35, 2.6, 20]} />
          <meshStandardMaterial color="#1f2937" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}
