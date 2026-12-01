import React from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Text, Environment } from "@react-three/drei";

function RoomBox({ room, wallHeight, showLabels }) {
  const { name, width, depth, x, z, floorColor } = room;
  const wallThickness = 0.4;

  return (
    <group position={[x, 0, z]}>
      {/* Floor Slab */}
      <mesh receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[width, 0.3, depth]} />
        <meshStandardMaterial color={floorColor} roughness={0.4} />
      </mesh>

      {/* Cutaway Perimeter Walls */}
      <mesh castShadow receiveShadow position={[0, wallHeight / 2, -depth / 2]}>
        <boxGeometry args={[width, wallHeight, wallThickness]} />
        <meshStandardMaterial color="#f4efe6" />
      </mesh>
      <mesh castShadow receiveShadow position={[-width / 2, wallHeight / 2, 0]}>
        <boxGeometry args={[wallThickness, wallHeight, depth]} />
        <meshStandardMaterial color="#f4efe6" />
      </mesh>
      <mesh castShadow receiveShadow position={[width / 2, wallHeight / 2, 0]}>
        <boxGeometry args={[wallThickness, wallHeight, depth]} />
        <meshStandardMaterial color="#f4efe6" />
      </mesh>

      {/* Dimension Label */}
      {showLabels && (
        <Text
          position={[0, 0.35, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.9}
          color="#1e1e1e"
          anchorX="center"
          anchorY="middle"
        >
          {`${name}\n(${width}' x ${depth}')`}
        </Text>
      )}
    </group>
  );
}

function FurnitureItem({ item }) {
  const colors = {
    bed: "#d8c7b3",
    sofa: "#cfc3b4",
    table: "#ffffff",
    appliance: "#9aa5b1"
  };

  return (
    <mesh castShadow position={[item.x, 1.1, item.z]} rotation={[0, item.rotation, 0]}>
      <boxGeometry args={[item.w, 1.8, item.d]} />
      <meshStandardMaterial color={colors[item.type] || "#cccccc"} />
    </mesh>
  );
}

export default function HouseScene({ config, showLabels }) {
  return (
    <Canvas shadows camera={{ position: [5, 38, 32], fov: 45 }} style={{ background: "#171e28" }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[20, 40, 20]} intensity={1.2} castShadow />
      <Environment preset="apartment" />

      <group position={[-6, 0, 0]}>
        {Object.values(config.rooms).map((room) => (
          <RoomBox key={room.name} room={room} wallHeight={config.wallHeight} showLabels={showLabels} />
        ))}
        {config.furniture.map((item) => (
          <FurnitureItem key={item.id} item={item} />
        ))}
      </group>

      <OrbitControls makeDefault maxPolarAngle={Math.PI / 2.1} />
    </Canvas>
  );
}
