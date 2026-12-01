import React, { useState, useEffect, useCallback, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Text, Environment } from "@react-three/drei";
import FurnitureModel from "./FurnitureModels";
import FrontElevation from "./FrontElevation";
import {
  PottedPlant,
  WindowFrame,
  SlidingGlassDoor,
  SecurityBalconyDoor,
  OpenDoor,
  WallTV,
  FlutedWall,
  StaircaseDetails,
  KitchenDetails,
  BathroomDetails,
  BalconyDetails,
  FalseCeiling
} from "./ArchitecturalDetails";

const HOUSE_OFFSET_X = -6;
const FIRST_FLOOR_Y = 10;
const FLOOR_TOP_Y = 0.15;

function WallSegment({ position, size, color = "#efeae1" }) {
  return (
    <mesh castShadow receiveShadow position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.75} />
    </mesh>
  );
}

function WallWithOpenings({
  wallLength,
  wallHeight,
  wallThickness = 0.4,
  openings = [],
  position = [0, 0, 0],
  rotation = [0, 0, 0]
}) {
  const halfWall = wallLength / 2;
  const sorted = [...openings].sort((a, b) => a.offset - b.offset);

  const segments = [];
  let cursor = -halfWall;

  sorted.forEach((op, idx) => {
    const left = op.offset - op.width / 2;
    const right = op.offset + op.width / 2;
    const segLen = left - cursor;
    if (segLen > 0.05) {
      segments.push(
        <WallSegment
          key={`seg-${idx}`}
          position={[cursor + segLen / 2, wallHeight / 2, 0]}
          size={[segLen, wallHeight, wallThickness]}
        />
      );
    }
    const opHeight = op.height ?? 7.2;
    const sillH = op.sillHeight ?? 0;
    const topEdge = sillH + opHeight;
    if (sillH > 0.05) {
      segments.push(
        <WallSegment
          key={`sill-${idx}`}
          position={[op.offset, sillH / 2, 0]}
          size={[op.width, sillH, wallThickness]}
        />
      );
    }
    const lintelH = Math.max(0, wallHeight - topEdge);
    if (lintelH > 0.05) {
      segments.push(
        <WallSegment
          key={`lintel-${idx}`}
          position={[op.offset, topEdge + lintelH / 2, 0]}
          size={[op.width, lintelH, wallThickness]}
        />
      );
    }
    if (op.type === "door") {
      segments.push(
        <OpenDoor
          key={`door-${idx}`}
          position={[op.offset, 0.15, 0]}
          width={op.width}
          height={opHeight}
          doorColor={op.doorColor ?? "#8f6a4a"}
          defaultOpen={op.defaultOpen ?? true}
          hingeSide={op.hingeSide ?? "left"}
        />
      );
    } else if (op.type === "glassDoor") {
      segments.push(
        <SlidingGlassDoor
          key={`glass-${idx}`}
          position={[op.offset, opHeight / 2 + 0.15, 0]}
          width={op.width}
          height={opHeight}
        />
      );
    } else if (op.type === "securityDoor") {
      segments.push(
        <SecurityBalconyDoor
          key={`sec-${idx}`}
          position={[op.offset, opHeight / 2 + 0.15, 0]}
          width={op.width}
          height={opHeight}
        />
      );
    } else if (op.type === "window") {
      segments.push(
        <WindowFrame
          key={`win-${idx}`}
          position={[op.offset, sillH + opHeight / 2, 0]}
          width={op.width}
          height={opHeight}
        />
      );
    }
    cursor = Math.max(cursor, right);
  });

  const tailLen = halfWall - cursor;
  if (tailLen > 0.05) {
    segments.push(
      <WallSegment
        key="seg-tail"
        position={[cursor + tailLen / 2, wallHeight / 2, 0]}
        size={[tailLen, wallHeight, wallThickness]}
      />
    );
  }

  return (
    <group position={position} rotation={rotation}>
      {segments}
    </group>
  );
}

function WallWithDoorway({
  wallLength,
  wallHeight,
  wallThickness = 0.4,
  doorOffset = 0,
  doorWidth = 2.8,
  doorHeight = 7.2,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  doorColor = "#8f6a4a",
  defaultOpen = true,
  showDoor = true,
  hingeSide = "left"
}) {
  const halfWall = wallLength / 2;
  const doorLeft = doorOffset - doorWidth / 2;
  const doorRight = doorOffset + doorWidth / 2;
  const leftLen = Math.max(0, doorLeft - -halfWall);
  const rightLen = Math.max(0, halfWall - doorRight);
  const lintelH = Math.max(0, wallHeight - doorHeight);

  return (
    <group position={position} rotation={rotation}>
      {leftLen > 0.05 && (
        <WallSegment
          position={[-halfWall + leftLen / 2, wallHeight / 2, 0]}
          size={[leftLen, wallHeight, wallThickness]}
        />
      )}
      {rightLen > 0.05 && (
        <WallSegment
          position={[doorRight + rightLen / 2, wallHeight / 2, 0]}
          size={[rightLen, wallHeight, wallThickness]}
        />
      )}
      {lintelH > 0.05 && (
        <WallSegment
          position={[doorOffset, doorHeight + lintelH / 2, 0]}
          size={[doorWidth, lintelH, wallThickness]}
        />
      )}
      {showDoor && (
        <OpenDoor
          position={[doorOffset, 0.15, 0]}
          width={doorWidth}
          height={doorHeight}
          doorColor={doorColor}
          defaultOpen={defaultOpen}
          hingeSide={hingeSide}
        />
      )}
    </group>
  );
}

function RoomBox({ roomKey, room, wallHeight, showLabels, showCeiling }) {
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
      {!isBalcony && !isDining && !isKitchen && !isHall && !isStaircase && !isMaster && !isBed2 && (
        <WallSegment
          position={[0, wallHeight / 2, -depth / 2]}
          size={[width, wallHeight, wallT]}
        />
      )}

      {/* Bedroom 2 North Wall with Bathroom Doorway + Security Balcony Door */}
      {isBed2 && (
        <WallWithOpenings
          wallLength={width}
          wallHeight={wallHeight}
          wallThickness={wallT}
          position={[0, 0, -depth / 2]}
          openings={[
            { type: "door", offset: -width / 2 + 2.4, width: 2.6, height: 7.2 },
            { type: "securityDoor", offset: width / 2 - 2.0, width: 3.6, height: 7.4 }
          ]}
        />
      )}

      {/* Master Bedroom North Wall with Security Balcony Door + Bathroom Doorway */}
      {isMaster && (
        <WallWithOpenings
          wallLength={width}
          wallHeight={wallHeight}
          wallThickness={wallT}
          position={[0, 0, -depth / 2]}
          openings={[
            { type: "securityDoor", offset: -width / 2 + 2.6, width: 4.4, height: 7.4 },
            { type: "door", offset: -1.4, width: 2.6, height: 7.2 }
          ]}
        />
      )}

      {/* Hall North Wall with Master Bedroom Doorway */}
      {isHall && (
        <WallWithDoorway
          wallLength={width}
          wallHeight={wallHeight}
          wallThickness={wallT}
          doorOffset={width / 2 - 2.4}
          doorWidth={2.8}
          hingeSide="right"
          position={[0, 0, -depth / 2]}
        />
      )}

      {/* Kitchen North Wall (between Dining and Kitchen) with Doorway */}
      {isKitchen && (
        <WallWithDoorway
          wallLength={width}
          wallHeight={wallHeight}
          wallThickness={wallT}
          doorOffset={width / 2 - 2.2}
          doorWidth={2.8}
          hingeSide="right"
          position={[0, 0, -depth / 2]}
          rotation={[0, Math.PI, 0]}
        />
      )}

      {/* Dining North Wall (closed solid wall) */}
      {isDining && (
        <WallSegment
          position={[0, wallHeight / 2, -depth / 2]}
          size={[width, wallHeight, wallT]}
        />
      )}

      {/* Left (West) Wall (Dining is open-plan; Bedroom 2 has door; Hall & Staircase have windows) */}
      {!isDining && !isBalcony && !isBed2 && !isHall && !isStaircase && (
        <WallSegment
          position={[-width / 2, wallHeight / 2, 0]}
          size={[wallT, wallHeight, depth]}
        />
      )}

      {isStaircase && (
        <WallWithOpenings
          wallLength={depth}
          wallHeight={wallHeight}
          wallThickness={wallT}
          position={[-width / 2, 0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          openings={[
            { type: "window", offset: 0, width: 3.8, height: 4.8, sillHeight: 3.4 }
          ]}
        />
      )}

      {isHall && (
        <WallWithOpenings
          wallLength={depth}
          wallHeight={wallHeight}
          wallThickness={wallT}
          position={[-width / 2, 0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          openings={[
            { type: "window", offset: -1, width: 9.5, height: 6.2, sillHeight: 1.7 }
          ]}
        />
      )}

      {isBed2 && (
        <WallWithOpenings
          wallLength={depth}
          wallHeight={wallHeight}
          wallThickness={wallT}
          position={[-width / 2, 0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          openings={[
            { type: "door", offset: 5.2, width: 2.8, height: 7.2, hingeSide: "right" }
          ]}
        />
      )}

      {/* Right (East) Wall (skip on Hall for open-plan Hall <-> Dining; Dining & Kitchen have windows) */}
      {!isHall && !isBalcony && !isDining && !isKitchen && (
        <WallSegment
          position={[width / 2, wallHeight / 2, 0]}
          size={[wallT, wallHeight, depth]}
        />
      )}

      {isKitchen && (
        <WallWithOpenings
          wallLength={depth}
          wallHeight={wallHeight}
          wallThickness={wallT}
          position={[width / 2, 0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          openings={[
            { type: "window", offset: 0, width: 5.5, height: 4.8, sillHeight: 3.1 }
          ]}
        />
      )}

      {isDining && (
        <WallWithOpenings
          wallLength={depth}
          wallHeight={wallHeight}
          wallThickness={wallT}
          position={[width / 2, 0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          openings={[
            { type: "window", offset: 0, width: 6.8, height: 6.2, sillHeight: 1.7 }
          ]}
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
          {/* Corner Plant */}
          <PottedPlant position={[-width / 2 + 1.0, 0.15, -depth / 2 + 1.2]} scale={0.9} />

          {/* North Wall Luxury Marble TV Unit & Console */}
          <WallTV position={[-2.0, 0.15, -depth / 2 + 0.25]} width={4.6} luxury />
        </>
      )}

      {isDining && (
        <>
          {/* Corner Plants */}
          <PottedPlant position={[width / 2 - 1.0, 0.15, -depth / 2 + 1.1]} scale={0.85} />
          <PottedPlant position={[width / 2 - 1.0, 0.15, depth / 2 - 1.1]} scale={0.85} />
        </>
      )}

      {isStaircase && (
        <>
          {/* Connecting wall between Staircase and Hall with Main Hall Entrance Door next to staircase end */}
          <WallWithDoorway
            wallLength={width}
            wallHeight={wallHeight}
            wallThickness={wallT}
            doorOffset={width * 0.36}
            doorWidth={3.2}
            doorHeight={7.6}
            doorColor="#6e472b"
            hingeSide="right"
            position={[0, 0, -depth / 2]}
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
        </>
      )}

      {isBed2 && (
        <>
          {/* Fluted Wood East Accent Wall behind Bed 2 */}
          <FlutedWall position={[width / 2 - 0.3, 0.15, 0]} width={depth - 0.8} />
          {/* TV on West Shared Spine Wall */}
          <WallTV
            position={[-width / 2 + 0.35, 0.15, 0]}
            rotation={[0, Math.PI / 2, 0]}
            width={3.4}
          />
        </>
      )}

      {roomKey === "masterBath" && <BathroomDetails width={width} depth={depth} mirrorSide="left" />}
      {roomKey === "bed2Bath" && <BathroomDetails width={width} depth={depth} mirrorSide="right" />}
      {isBalcony && <BalconyDetails width={width} depth={depth} />}

      {/* False Ceiling with Warm LED Profile Light for all indoor rooms */}
      {showCeiling && !isBalcony && (
        <FalseCeiling width={width} depth={depth} wallHeight={wallHeight} />
      )}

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

function FurnitureItem({ item, isViewMode, isSelected, isDragging, onStartDrag }) {
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (isViewMode) {
      document.body.style.cursor = "auto";
    } else if (isDragging) {
      document.body.style.cursor = "grabbing";
    } else if (hovered) {
      document.body.style.cursor = "grab";
    } else {
      document.body.style.cursor = "auto";
    }
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered, isDragging, isViewMode]);

  return (
    <group
      position={[item.x, FLOOR_TOP_Y, item.z]}
      rotation={[0, item.rotation, 0]}
      onPointerOver={(e) => {
        if (isViewMode) return;
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={(e) => {
        if (isViewMode) return;
        e.stopPropagation();
        setHovered(false);
      }}
      onPointerDown={(e) => {
        if (isViewMode) return;
        e.stopPropagation();
        onStartDrag(item.id, e);
      }}
    >
      <FurnitureModel item={item} />

      {/* Selection / Hover Highlight Ring */}
      {!isViewMode && (isSelected || hovered) && (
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

const FULL_HOUSE_CAMERA = {
  position: new THREE.Vector3(6, 46, 42),
  target: new THREE.Vector3(0, FIRST_FLOOR_Y, 0)
};

function CameraRig({ config, focusedRoom, autoRotate }) {
  const { camera } = useThree();
  const controlsRef = useRef(null);
  const desiredPos = useRef(FULL_HOUSE_CAMERA.position.clone());
  const desiredTarget = useRef(FULL_HOUSE_CAMERA.target.clone());
  const isTransitioning = useRef(false);

  useEffect(() => {
    if (!focusedRoom || focusedRoom === "all") {
      desiredPos.current.copy(FULL_HOUSE_CAMERA.position);
      desiredTarget.current.copy(FULL_HOUSE_CAMERA.target);
    } else {
      const room = config.rooms[focusedRoom];
      if (!room) return;
      const cx = HOUSE_OFFSET_X + room.x;
      const cy = FIRST_FLOOR_Y + 4.5;
      const cz = room.z;
      desiredTarget.current.set(cx, cy, cz);
      // Place camera slightly offset inside/near the room center for true 360-degree panning
      const offset = Math.min(2.2, Math.min(room.width, room.depth) * 0.25);
      desiredPos.current.set(cx + offset, FIRST_FLOOR_Y + 5.6, cz + offset);
    }
    isTransitioning.current = true;
  }, [focusedRoom, config.rooms]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls || !isTransitioning.current) return;

    const alpha = 1 - Math.exp(-6 * delta);
    camera.position.lerp(desiredPos.current, alpha);
    controls.target.lerp(desiredTarget.current, alpha);
    controls.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.08 &&
      controls.target.distanceTo(desiredTarget.current) < 0.08
    ) {
      camera.position.copy(desiredPos.current);
      controls.target.copy(desiredTarget.current);
      controls.update();
      isTransitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      autoRotate={autoRotate}
      autoRotateSpeed={1.6}
      minDistance={0.5}
      maxPolarAngle={Math.PI * 0.85}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

export default function HouseScene({
  config,
  isViewMode = false,
  showLabels,
  showFrontElevation,
  showCeiling,
  focusedRoom = "all",
  autoRotate = false,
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
      camera={{ position: [6, 46, 42], fov: 44 }}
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
        {/* First Floor Plan elevated to y = 10 above Ground Floor */}
        <group position={[0, FIRST_FLOOR_Y, 0]}>
          {Object.entries(config.rooms).map(([key, room]) => (
            <RoomBox
              key={key}
              roomKey={key}
              room={room}
              wallHeight={config.wallHeight}
              showLabels={showLabels}
              showCeiling={showCeiling}
            />
          ))}

          {config.furniture.map((item) => (
            <FurnitureItem
              key={item.id}
              item={item}
              isViewMode={isViewMode}
              isSelected={selectedFurnitureId === item.id}
              isDragging={draggingId === item.id}
              onStartDrag={handleStartDrag}
            />
          ))}

          {/* Invisible floor plane at first-floor level to capture smooth drag movements */}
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

        {showFrontElevation && <FrontElevation />}
      </group>

      <CameraRig
        config={config}
        focusedRoom={focusedRoom}
        autoRotate={autoRotate && !draggingId}
      />
    </Canvas>
  );
}
