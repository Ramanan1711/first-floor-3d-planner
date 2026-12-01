import React, { useState, useEffect, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Text, Environment } from "@react-three/drei";
import FurnitureModel from "./FurnitureModels";

const HOUSE_OFFSET_X = -6;
const FLOOR_TOP_Y = 0.15;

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

function FurnitureItem({ item, isSelected, isDragging, onStartDrag }) {
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (isDragging) {
      document.body.style.cursor = "grabbing";
    } else if (hovered) {
      document.body.style.cursor = "grab";
    } else {
      document.body.style.cursor = "auto";
    }
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered, isDragging]);

  return (
    <group
      position={[item.x, FLOOR_TOP_Y, item.z]}
      rotation={[0, item.rotation, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        onStartDrag(item.id, e);
      }}
    >
      <FurnitureModel item={item} />

      {/* Selection / Hover Highlight Ring */}
      {(isSelected || hovered) && (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry
            args={[
              Math.max(item.w, item.d) * 0.55,
              Math.max(item.w, item.d) * 0.62,
              32
            ]}
          />
          <meshBasicMaterial
            color={isSelected ? "#f2b84b" : "#93c5fd"}
            transparent
            opacity={isSelected ? 0.9 : 0.5}
          />
        </mesh>
      )}
    </group>
  );
}

export default function HouseScene({
  config,
  showLabels,
  selectedFurnitureId,
  onSelectFurniture,
  onMoveFurniture
}) {
  const [draggingId, setDraggingId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, z: 0 });

  const stopDragging = useCallback(() => {
    setDraggingId(null);
  }, []);

  useEffect(() => {
    window.addEventListener("pointerup", stopDragging);
    return () => window.removeEventListener("pointerup", stopDragging);
  }, [stopDragging]);

  const handleStartDrag = (id, event) => {
    const item = config.furniture.find((f) => f.id === id);
    if (!item) return;

    onSelectFurniture(id);
    const localX = event.point.x - HOUSE_OFFSET_X;
    const localZ = event.point.z;
    setDragOffset({ x: item.x - localX, z: item.z - localZ });
    setDraggingId(id);
  };

  const handlePlanePointerMove = (event) => {
    if (!draggingId) return;
    event.stopPropagation();
    const localX = event.point.x - HOUSE_OFFSET_X + dragOffset.x;
    const localZ = event.point.z + dragOffset.z;
    onMoveFurniture(draggingId, Math.round(localX * 2) / 2, Math.round(localZ * 2) / 2);
  };

  return (
    <Canvas
      shadows
      camera={{ position: [5, 38, 32], fov: 45 }}
      style={{ background: "#171e28" }}
      onPointerMissed={() => {
        if (!draggingId) onSelectFurniture(null);
      }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[20, 40, 20]} intensity={1.2} castShadow />
      <Environment preset="apartment" />

      <group position={[HOUSE_OFFSET_X, 0, 0]}>
        {Object.values(config.rooms).map((room) => (
          <RoomBox
            key={room.name}
            room={room}
            wallHeight={config.wallHeight}
            showLabels={showLabels}
          />
        ))}

        {config.furniture.map((item) => (
          <FurnitureItem
            key={item.id}
            item={item}
            isSelected={selectedFurnitureId === item.id}
            isDragging={draggingId === item.id}
            onStartDrag={handleStartDrag}
          />
        ))}

        {/* Invisible floor plane to capture smooth drag movements */}
        {draggingId && (
          <mesh
            position={[0, FLOOR_TOP_Y, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            onPointerMove={handlePlanePointerMove}
            onPointerUp={(e) => {
              e.stopPropagation();
              stopDragging();
            }}
          >
            <planeGeometry args={[200, 200]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        )}
      </group>

      <OrbitControls
        makeDefault
        enabled={!draggingId}
        maxPolarAngle={Math.PI / 2.1}
      />
    </Canvas>
  );
}
