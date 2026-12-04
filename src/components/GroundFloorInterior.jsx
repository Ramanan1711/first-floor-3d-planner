import React from "react";
import { Text } from "@react-three/drei";

export default function GroundFloorInterior({ showLabels }) {
  const wallH = 9.5;
  const wallT = 0.4;

  const groundRooms = [
    { name: "Ground Living", x: -3.5, z: 2, w: 9, d: 18, color: "#e5ded3" },
    { name: "Ground Bedroom", x: -3.5, z: -12, w: 9, d: 10, color: "#b88b5a" },
    { name: "Ground Kitchen", x: 13.5, z: -10, w: 11, d: 14, color: "#4a4e54" },
    { name: "Ground Porch / Parking", x: 10, z: 12, w: 18, d: 20, color: "#c9c3bc" }
  ];

  return (
    <group position={[0, 0.15, 0]}>
      {groundRooms.map((r) => (
        <group key={r.name} position={[r.x, 0, r.z]}>
          {/* Floor */}
          <mesh receiveShadow position={[0, 0, 0]}>
            <boxGeometry args={[r.w, 0.2, r.d]} />
            <meshStandardMaterial color={r.color} roughness={0.6} />
          </mesh>
          {/* Perimeter Walls */}
          <mesh castShadow receiveShadow position={[0, wallH / 2, -r.d / 2]}>
            <boxGeometry args={[r.w, wallH, wallT]} />
            <meshStandardMaterial color="#ebe5da" roughness={0.75} />
          </mesh>
          <mesh castShadow receiveShadow position={[-r.w / 2, wallH / 2, 0]}>
            <boxGeometry args={[wallT, wallH, r.d]} />
            <meshStandardMaterial color="#ebe5da" roughness={0.75} />
          </mesh>
          {showLabels && (
            <Text
              position={[0, 0.25, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              fontSize={0.8}
              color="#1e1e1e"
              anchorX="center"
              anchorY="middle"
            >
              {`${r.name}\n(${r.w}' x ${r.d}')`}
            </Text>
          )}
        </group>
      ))}
    </group>
  );
}
