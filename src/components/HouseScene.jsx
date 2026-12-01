import React, { useState, useEffect, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Text, Environment } from "@react-three/drei";
import FurnitureModel from "./FurnitureModels";
import {
  PottedPlant,
  WindowFrame,
  OpenDoor,
  WallTV,
  FlutedWall,
  StaircaseDetails,
  KitchenDetails,
  BathroomDetails,
  BalconyDetails
} from "./ArchitecturalDetails";

const HOUSE_OFFSET_X = -6;
const FLOOR_TOP_Y = 0.15;

function WallSegment({ position, size, color = "#efeae1" }) {
  return (
    <mesh castShadow receiveShadow position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.75} />
    </mesh>
  );
}

function RoomBox({ roomKey, room, wallHeight, showLabels }) {
  const { name, width, depth, x, z, floorColor } = room;
  const wallT = 0.4;
  const isBalcony = roomKey === "masterBalcony" || roomKey === "bed2Balcony";
  const isHall = roomKey === "hall";
  const isDining = roomKey === "dining";
  const isKitchen = roomKey === "kitchen";
  const isStaircase = roomKey === "staircase";
  const isMaster = roomKey === "masterBedroom";
  const isBed2 = roomKey === "bedroom2";

  return (
    <group position={[x, 0, z]}>
      {/* Floor Slab */}
      <mesh receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[width, 0.3, depth]} />
        <meshStandardMaterial color={floorColor} roughness={isHall || isDining ? 0.25 : 0.5} />
      </mesh>

      {/* Perimeter Walls (tailored per room for doorways, windows & open-plan flow) */}
      {!isBalcony && !isDining && !isKitchen && (
        <WallSegment
          position={[0, wallHeight / 2, -depth / 2]}
          size={[width, wallHeight, wallT]}
        />
      )}

      {/* Dining North Wall (with doorway opening into Bedroom 2) */}
      {isDining && (
        <WallSegment
          position={[-width / 2 + 1.4, wallHeight / 2, -depth / 2]}
          size={[2.8, wallHeight, wallT]}
        />
      )}

      {/* Left (West) Wall */}
      {!isDining && !isBalcony && (
        <WallSegment
          position={[-width / 2, wallHeight / 2, 0]}
          size={[wallT, wallHeight, depth]}
        />
      )}

      {/* Right (East) Wall (skip on Hall for open-plan Hall <-> Dining) */}
      {!isHall && !isBalcony && (
        <WallSegment
          position={[width / 2, wallHeight / 2, 0]}
          size={[wallT, wallHeight, depth]}
        />
      )}

      {/* Balcony side divider walls */}
      {isBalcony && (
        <>
          <WallSegment
            position={[-width / 2, 2.2, 0]}
            size={[0.3, 4.4, depth]}
            color="#e5e0d8"
          />
          <WallSegment
            position={[width / 2, 2.2, 0]}
            size={[0.3, 4.4, depth]}
            color="#e5e0d8"
          />
        </>
      )}

      {/* Room-Specific Architectural Details */}
      {isHall && (
        <>
          {/* West Window + Corner Plants */}
          <WindowFrame
            position={[-width / 2 + 0.1, 4.8, 1]}
            rotation={[0, Math.PI / 2, 0]}
            width={9.5}
            height={6.2}
          />
          <PottedPlant position={[-width / 2 + 1.0, 0.15, -depth / 2 + 1.2]} scale={0.9} />
          <PottedPlant position={[-width / 2 + 1.0, 0.15, 7.2]} scale={0.85} />

          {/* North Wall TV & Console */}
          <WallTV position={[-2.2, 0.15, -depth / 2 + 0.35]} width={4.2} />

          {/* Open Doorway into Master Bedroom */}
          <OpenDoor position={[width / 2 - 2.2, 0.15, -depth / 2]} />
        </>
      )}

      {isDining && (
        <>
          {/* East Window + Corner Plants */}
          <WindowFrame
            position={[width / 2 - 0.1, 4.8, 0]}
            rotation={[0, -Math.PI / 2, 0]}
            width={6.8}
            height={6.2}
          />
          <PottedPlant position={[width / 2 - 1.0, 0.15, -depth / 2 + 1.1]} scale={0.85} />
          <PottedPlant position={[width / 2 - 1.0, 0.15, depth / 2 - 1.1]} scale={0.85} />

          {/* Open Doorway into Bedroom 2 */}
          <OpenDoor position={[-width / 2 + 3.8, 0.15, -depth / 2]} />
        </>
      )}

      {isStaircase && (
        <>
          {/* Half-wall separating Hall sofa from Staircase */}
          <WallSegment
            position={[-width * 0.12, 2.2, -depth / 2]}
            size={[width * 0.76, 4.4, 0.35]}
          />
          <StaircaseDetails width={width} depth={depth} />
        </>
      )}

      {isKitchen && <KitchenDetails width={width} depth={depth} />}

      {isMaster && (
        <>
          {/* Fluted Wood West Accent Wall */}
          <FlutedWall position={[-width / 2 + 0.3, 0.15, 0]} width={depth - 0.8} />
          {/* TV on East Shared Spine Wall */}
          <WallTV
            position={[width / 2 - 0.35, 0.15, 0]}
            rotation={[0, -Math.PI / 2, 0]}
            width={3.6}
          />
          {/* Sliding Glass Door to Master Balcony */}
          <WindowFrame
            position={[-width / 2 + 2.8, 4.4, -depth / 2 + 0.1]}
            width={4.6}
            height={7.4}
          />
          {/* Door into Master Bathroom */}
          <OpenDoor position={[width / 2 - 2.4, 0.15, -depth / 2]} />
        </>
      )}

      {isBed2 && (
        <>
          {/* TV on West Shared Spine Wall */}
          <WallTV
            position={[-width / 2 + 0.35, 0.15, 0]}
            rotation={[0, Math.PI / 2, 0]}
            width={3.4}
          />
          {/* Door into Bed 2 Bathroom */}
          <OpenDoor position={[-width / 2 + 2.4, 0.15, -depth / 2]} />
          {/* Sliding Glass Door to Bed 2 Balcony */}
          <WindowFrame
            position={[width / 2 - 2.6, 4.4, -depth / 2 + 0.1]}
            width={4.4}
            height={7.4}
          />
        </>
      )}

      {roomKey === "masterBath" && <BathroomDetails width={width} depth={depth} mirrorSide="left" />}
      {roomKey === "bed2Bath" && <BathroomDetails width={width} depth={depth} mirrorSide="right" />}
      {isBalcony && <BalconyDetails width={width} depth={depth} />}

      {/* Dimension Label */}
      {showLabels && (
        <Text
          position={[0, 0.42, isStaircase ? -1.4 : 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.82}
          color={isKitchen ? "#f3f4f6" : "#1e1e1e"}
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
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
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
      camera={{ position: [4, 42, 34], fov: 44 }}
      style={{ background: "#171e28" }}
      onPointerMissed={() => {
        if (!draggingId) onSelectFurniture(null);
      }}
    >
      <ambientLight intensity={0.65} color="#fff7ed" />
      <directionalLight
        position={[18, 45, 22]}
        intensity={1.35}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <Environment preset="apartment" />

      <group position={[HOUSE_OFFSET_X, 0, 0]}>
        {Object.entries(config.rooms).map(([key, room]) => (
          <RoomBox
            key={key}
            roomKey={key}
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
