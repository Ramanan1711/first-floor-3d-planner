import React, { useState, useEffect, useCallback, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line, OrbitControls, Text, Environment } from "@react-three/drei";
import FurnitureModel from "./FurnitureModels";
import FrontElevation from "./FrontElevation";
import TerraceLevel from "./TerraceLevel";
import GroundFloorInterior from "./GroundFloorInterior";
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
  FalseCeiling,
  RoomElectrical,
  Curtains,
  WallArt,
  RoomCeilingFixtures,
  SplitAC,
  PoojaNiche,
  CompassRose,
  MepOverlay,
  SecurityOverlay,
  DummyHuman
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
  wallColor = "#efeae1",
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
          color={wallColor}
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
          color={wallColor}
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
          color={wallColor}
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
          doorStyle={op.doorStyle ?? "standard"}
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
          sillHeight={sillH}
          showDimensions={op.showDimensions}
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
        color={wallColor}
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
  wallColor = "#efeae1",
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  doorColor = "#8f6a4a",
  defaultOpen = true,
  showDoor = true,
  hingeSide = "left",
  doorStyle = "standard"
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
          color={wallColor}
        />
      )}
      {rightLen > 0.05 && (
        <WallSegment
          position={[doorRight + rightLen / 2, wallHeight / 2, 0]}
          size={[rightLen, wallHeight, wallThickness]}
          color={wallColor}
        />
      )}
      {lintelH > 0.05 && (
        <WallSegment
          position={[doorOffset, doorHeight + lintelH / 2, 0]}
          size={[doorWidth, lintelH, wallThickness]}
          color={wallColor}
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
          doorStyle={doorStyle}
        />
      )}
    </group>
  );
}

function RoomBox({
  roomKey,
  room,
  wallHeight,
  showLabels,
  showCeiling,
  showHuman,
  humanRoom,
  isLightOn,
  isNight,
  onToggleLight,
  cabinetColor,
  openingOffsets = {}
}) {
  const { name, width, depth, x, z, floorColor, wallColor = "#efeae1", floorRoughness } = room;
  const wallT = 0.4;
  const isBalcony = roomKey === "masterBalcony" || roomKey === "bed2Balcony";
  const isHall = roomKey === "hall";
  const isDining = roomKey === "dining";
  const isKitchen = roomKey === "kitchen";
  const isStaircase = roomKey === "staircase";
  const isMaster = roomKey === "masterBedroom";
  const isBed2 = roomKey === "bedroom2";
  const isBath = roomKey === "masterBath" || roomKey === "bed2Bath";
  const isGraniteFloor = isHall || isDining || isMaster || isBed2;
  const computedRoughness = floorRoughness ?? (isGraniteFloor ? 0.08 : 0.5);
  const computedMetalness = isGraniteFloor ? 0.12 : 0.02;

  return (
    <group position={[x, 0, z]}>
      {/* Floor Slab */}
      <mesh receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[width, 0.3, depth]} />
        <meshStandardMaterial color={floorColor} roughness={computedRoughness} metalness={computedMetalness} />
      </mesh>

      {/* Perimeter Walls (tailored per room for doorways, windows & open-plan flow) */}
      {!isBalcony && !isDining && !isKitchen && !isHall && !isStaircase && !isMaster && !isBed2 && !isBath && (
        <WallSegment
          position={[0, wallHeight / 2, -depth / 2]}
          size={[width, wallHeight, wallT]}
          color={wallColor}
        />
      )}

      {/* Balcony North Wall (Closed Balcony with Parapet + Large Window) */}
      {isBalcony && (
        <WallWithOpenings
          wallLength={width}
          wallHeight={wallHeight}
          wallThickness={wallT}
          wallColor={wallColor}
          position={[0, 0, -depth / 2]}
          openings={[
            {
              type: "window",
              offset: 0,
              width: 4.0,
              height: 6.0,
              sillHeight: 1.0,
              showDimensions: showLabels
            }
          ]}
        />
      )}
      {/* Bathroom North Wall with High Ventilation Window */}
      {isBath && (
        <WallWithOpenings
          wallLength={width}
          wallHeight={wallHeight}
          wallThickness={wallT}
          wallColor={wallColor}
          position={[0, 0, -depth / 2]}
          openings={[
            {
              type: "window",
              offset: 0,
              width: 2.0,
              height: 1.5,
              sillHeight: 5.5,
              showDimensions: showLabels
            }
          ]}
        />
      )}

      {/* Bedroom 2 North Wall with Bathroom Doorway only (closed to Bedroom Balcony removed) */}
      {isBed2 && (
        <WallWithOpenings
          wallLength={width}
          wallHeight={wallHeight}
          wallThickness={wallT}
          wallColor={wallColor}
          position={[0, 0, -depth / 2]}
          openings={[
            { type: "door", offset: width / 2 - 2.4, width: 2.6, height: 7.2, doorStyle: "modernStripeBath" }
          ]}
        />
      )}

      {/* Master Bedroom North Wall with Bathroom Doorway (Left) + Open Walk-In Balcony Archway (Right) */}
      {isMaster && (
        <WallWithOpenings
          wallLength={width}
          wallHeight={wallHeight}
          wallThickness={wallT}
          wallColor={wallColor}
          position={[0, 0, -depth / 2]}
          openings={[
            { type: "door", offset: 0.4, width: 2.6, height: 7.2, doorStyle: "modernStripeBath" },
            { type: "archway", offset: width / 2 - 3.0, width: 4.8, height: 8.0 }
          ]}
        />
      )}

      {/* Hall North Wall with Master Bedroom Doorway */}
      {isHall && (
        <WallWithDoorway
          wallLength={width}
          wallHeight={wallHeight}
          wallThickness={wallT}
          wallColor={wallColor}
          doorOffset={openingOffsets.masterDoor ?? width / 2 - 2.4}
          doorWidth={2.8}
          hingeSide="right"
          doorStyle="flutedWalnut"
          position={[0, 0, -depth / 2]}
        />
      )}

      {/* Kitchen North Wall (between Dining and Kitchen) with Doorway */}
      {isKitchen && (
        <WallWithDoorway
          wallLength={width}
          wallHeight={wallHeight}
          wallThickness={wallT}
          wallColor={wallColor}
          doorOffset={openingOffsets.kitchenDoor ?? width / 2 - 2.2}
          doorWidth={2.8}
          hingeSide="right"
          doorStyle="flutedWalnut"
          position={[0, 0, -depth / 2]}
          rotation={[0, Math.PI, 0]}
        />
      )}

      {/* Dining North Wall (closed solid wall) */}
      {isDining && (
        <WallSegment
          position={[0, wallHeight / 2, -depth / 2]}
          size={[width, wallHeight, wallT]}
          color={wallColor}
        />
      )}

      {/* Left (West) Wall (Dining is open-plan; Bedroom 2 has door; Hall, Staircase & Master have windows) */}
      {!isDining && !isBalcony && !isBed2 && !isHall && !isStaircase && !isMaster && (
        <WallSegment
          position={[-width / 2, wallHeight / 2, 0]}
          size={[wallT, wallHeight, depth]}
          color={wallColor}
        />
      )}

      {isMaster && (
        <WallWithOpenings
          wallLength={depth}
          wallHeight={wallHeight}
          wallThickness={wallT}
          wallColor={wallColor}
          position={[-width / 2, 0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          openings={[
            {
              type: "window",
              offset: -1.1,
              width: 4.0,
              height: 6.0,
              sillHeight: 1.0,
              showDimensions: showLabels
            }
          ]}
        />
      )}

      {isStaircase && (
        <WallWithOpenings
          wallLength={depth}
          wallHeight={wallHeight}
          wallThickness={wallT}
          wallColor={wallColor}
          position={[-width / 2, 0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          openings={[
            {
              type: "window",
              offset: openingOffsets.staircaseWindow ?? 0,
              width: 4.0,
              height: 6.0,
              sillHeight: 1.0,
              showDimensions: showLabels
            }
          ]}
        />
      )}

      {isHall && (
        <WallWithOpenings
          wallLength={depth}
          wallHeight={wallHeight}
          wallThickness={wallT}
          wallColor={wallColor}
          position={[-width / 2, 0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          openings={[
            {
              type: "window",
              offset: openingOffsets.hallWindow ?? -1,
              width: 6.25,
              height: 6.0,
              sillHeight: 1.0,
              showDimensions: showLabels
            }
          ]}
        />
      )}

      {isBed2 && (
        <WallWithOpenings
          wallLength={depth}
          wallHeight={wallHeight}
          wallThickness={wallT}
          wallColor={wallColor}
          position={[-width / 2, 0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          openings={[
            { type: "door", offset: openingOffsets.bed2Door ?? 5.2, width: 2.8, height: 7.2, hingeSide: "right", doorStyle: "flutedWalnut" }
          ]}
        />
      )}

      {/* Right (East) Wall (skip on Hall for open-plan Hall <-> Dining; Dining, Kitchen & Bed 2 have windows) */}
      {!isHall && !isBalcony && !isDining && !isKitchen && !isBed2 && (
        <WallSegment
          position={[width / 2, wallHeight / 2, 0]}
          size={[wallT, wallHeight, depth]}
          color={wallColor}
        />
      )}

      {isBed2 && (
        <WallWithOpenings
          wallLength={depth}
          wallHeight={wallHeight}
          wallThickness={wallT}
          wallColor={wallColor}
          position={[width / 2, 0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          openings={[
            {
              type: "window",
              offset: 0,
              width: 4.0,
              height: 6.0,
              sillHeight: 1.0,
              showDimensions: showLabels
            }
          ]}
        />
      )}

      {isKitchen && (
        <WallWithOpenings
          wallLength={depth}
          wallHeight={wallHeight}
          wallThickness={wallT}
          wallColor={wallColor}
          position={[width / 2, 0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          openings={[
            {
              type: "window",
              offset: 0,
              width: 4.0,
              height: 2.0,
              sillHeight: 5.0,
              showDimensions: showLabels
            }
          ]}
        />
      )}

      {isDining && (
        <WallWithOpenings
          wallLength={depth}
          wallHeight={wallHeight}
          wallThickness={wallT}
          wallColor={wallColor}
          position={[width / 2, 0, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          openings={[
            {
              type: "window",
              offset: openingOffsets.diningWindow ?? 0,
              width: 6.25,
              height: 6.0,
              sillHeight: 1.0,
              showDimensions: showLabels
            }
          ]}
        />
      )}

      {/* Closed Balcony full-height side divider walls */}
      {isBalcony && (
        <>
          <WallSegment
            position={[-width / 2, wallHeight / 2, 0]}
            size={[0.35, wallHeight, depth]}
            color={wallColor}
          />
          <WallSegment
            position={[width / 2, wallHeight / 2, 0]}
            size={[0.35, wallHeight, depth]}
            color={wallColor}
          />
        </>
      )}

      {/* Room-Specific Architectural Details */}
      {isHall && (
        <>
          {/* Corner Plant */}
          <PottedPlant position={[-width / 2 + 1.0, 0.15, -depth / 2 + 1.2]} scale={0.9} />

          {/* Floor-to-Ceiling Curtains flanking Hall West Window */}
          <Curtains
            position={[-width / 2 + 0.45, 4.4, -1]}
            rotation={[0, Math.PI / 2, 0]}
            span={6.25}
            height={8.4}
          />

          {/* Framed Wall Art */}
          <WallArt
            position={[-width / 2 + 0.3, 5.4, 7.0]}
            rotation={[0, Math.PI / 2, 0]}
            accent="#a67c52"
          />

          {/* North Wall Luxury Marble TV Unit & Console */}
          <WallTV position={[-2.0, 0.15, -depth / 2 + 0.25]} width={4.6} luxury />

          {/* Split AC centered above Hall West Window */}
          <SplitAC
            position={[-width / 2 + 0.55, 9.4, openingOffsets.hallWindow ?? -1]}
            rotation={[0, Math.PI / 2, 0]}
          />
        </>
      )}

      {isDining && (
        <>
          {/* Floor-to-Ceiling Curtains flanking Dining East Window */}
          <Curtains
            position={[width / 2 - 0.45, 4.4, 0]}
            rotation={[0, -Math.PI / 2, 0]}
            span={6.25}
            height={8.4}
          />

          {/* Framed Wall Art on Dining North Wall */}
          <WallArt position={[1.5, 5.4, -depth / 2 + 0.28]} accent="#8c7a6b" width={3.4} height={2.1} />

          {/* Backlit Pooja / Display Niche */}
          <PoojaNiche position={[-width / 2 + 1.5, 0.15, -depth / 2 + 0.55]} />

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
            wallColor={wallColor}
            doorOffset={openingOffsets.hallDoor ?? 4.1}
            doorWidth={7.0}
            doorHeight={7.0}
            doorColor="#b8742c"
            doorStyle="carvedVasakal"
            hingeSide="right"
            position={[0, 0, -depth / 2]}
          />
          <StaircaseDetails
            width={width}
            depth={depth}
            doorOffset={openingOffsets.hallDoor ?? 4.1}
            doorWidth={7.0}
          />
        </>
      )}

      {isKitchen && (
        <>
          <KitchenDetails width={width} depth={depth} cabinetColor={cabinetColor} />
          {/* Closed South Front Wall with Window */}
          <WallWithOpenings
            wallLength={width}
            wallHeight={wallHeight}
            wallThickness={wallT}
            wallColor={wallColor}
            position={[0, 0, depth / 2]}
            openings={[
              {
                type: "window",
                offset: 1.25,
                width: 4.0,
                height: 2.0,
                sillHeight: 5.0,
                showDimensions: showLabels
              }
            ]}
          />
        </>
      )}

      {isMaster && (
        <>
          {/* Fluted Wood West Accent Wall (wainscot height below 1' bedroom window sill) */}
          <FlutedWall position={[-width / 2 + 0.3, 0.15, 0]} width={depth - 0.8} height={0.9} />
          {/* TV on East Shared Spine Wall */}
          <WallTV
            position={[width / 2 - 0.35, 0.15, 0]}
            rotation={[0, -Math.PI / 2, 0]}
            width={3.6}
          />
          {/* Split AC centered above Master Bedroom West Window */}
          <SplitAC position={[-width / 2 + 0.55, 9.4, -1.1]} rotation={[0, Math.PI / 2, 0]} />
        </>
      )}

      {isBed2 && (
        <>
          {/* Fluted Wood East Accent Wall behind Bed 2 (wainscot height below 1' bedroom window sill) */}
          <FlutedWall position={[width / 2 - 0.3, 0.15, 0]} width={depth - 0.8} height={0.9} />
          {/* TV on West Shared Spine Wall */}
          <WallTV
            position={[-width / 2 + 0.35, 0.15, 0]}
            rotation={[0, Math.PI / 2, 0]}
            width={3.4}
          />
          {/* Split AC centered above Bedroom 2 East Window */}
          <SplitAC position={[width / 2 - 0.55, 9.4, 0]} rotation={[0, -Math.PI / 2, 0]} />
        </>
      )}

      {roomKey === "masterBath" && <BathroomDetails width={width} depth={depth} mirrorSide="right" vanityWall="north" exhaustSide="left" />}
      {roomKey === "bed2Bath" && <BathroomDetails width={width} depth={depth} mirrorSide="right" vanityWall="north" exhaustSide="right" />}
      {isBalcony && (
        <BalconyDetails
          width={width}
          depth={depth}
          variant={roomKey === "masterBalcony" ? "master" : "bed2"}
        />
      )}

      {/* Electrical Switchboards & Plug Points */}
      {!isBalcony && (
        <RoomElectrical
          roomKey={roomKey}
          width={width}
          depth={depth}
          isLightOn={isLightOn}
          onToggleLight={onToggleLight}
        />
      )}

      {/* False Ceiling with Warm LED Profile Light for all indoor rooms */}
      {showCeiling && !isBalcony && (
        <FalseCeiling
          width={width}
          depth={depth}
          wallHeight={wallHeight}
          isLightOn={isLightOn}
          isNight={isNight}
        />
      )}

      {/* Chandeliers, Ceiling Fans & Kitchen Pendants */}
      {!isBalcony && (
        <RoomCeilingFixtures
          roomKey={roomKey}
          wallHeight={wallHeight}
          isLightOn={isLightOn}
          isNight={isNight}
        />
      )}

      {/* Optional Dummy Human (5'8") for Scale in Any Room */}
      {showHuman && (humanRoom === "all" || humanRoom === roomKey) && (() => {
        const spots = {
          hall: { pos: [-width / 2 + 1.8, 0.15, -2.5], rot: [0, -Math.PI / 2, 0] },
          dining: { pos: [width / 2 - 2.0, 0.15, -2.2], rot: [0, Math.PI / 2, 0] },
          kitchen: { pos: [-1.5, 0.15, -1.0], rot: [0, 0, 0] },
          masterBedroom: { pos: [1.0, 0.15, 0.5], rot: [0, -Math.PI / 2, 0] },
          bedroom2: { pos: [-1.2, 0.15, 1.5], rot: [0, Math.PI / 2, 0] },
          staircase: { pos: [width * 0.25, 0.15, 0.5], rot: [0, Math.PI, 0] },
          masterBalcony: { pos: [0, 0.15, -0.5], rot: [0, Math.PI, 0] },
          bed2Balcony: { pos: [0, 0.15, -0.5], rot: [0, Math.PI, 0] },
          masterBath: { pos: [0, 0.15, 0.5], rot: [0, 0, 0] },
          bed2Bath: { pos: [0, 0.15, 0.5], rot: [0, 0, 0] }
        };
        const spot = spots[roomKey] || { pos: [0, 0.15, 0], rot: [0, 0, 0] };
        return <DummyHuman position={spot.pos} rotation={spot.rot} />;
      })()}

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

function checkFurnitureCollision(item, allFurniture) {
  const halfW1 = (Math.abs(Math.sin(item.rotation)) > 0.7 ? item.d : item.w) / 2;
  const halfD1 = (Math.abs(Math.sin(item.rotation)) > 0.7 ? item.w : item.d) / 2;

  for (const other of allFurniture) {
    if (other.id === item.id) continue;
    const halfW2 = (Math.abs(Math.sin(other.rotation)) > 0.7 ? other.d : other.w) / 2;
    const halfD2 = (Math.abs(Math.sin(other.rotation)) > 0.7 ? other.w : other.d) / 2;
    if (
      Math.abs(item.x - other.x) < halfW1 + halfW2 - 0.3 &&
      Math.abs(item.z - other.z) < halfD1 + halfD2 - 0.3
    ) {
      return true;
    }
  }

  // Check key doorway swing clearance zones
  const doorZones = [
    [5.8, 15.0], // Main Hall Entrance
    [5.6, -6.2], // Master Bedroom Door
    [8.6, -3.3], // Bedroom 2 Door
    [10.3, 10.3] // Kitchen Door
  ];
  return doorZones.some(
    ([dx, dz]) => Math.abs(item.x - dx) < halfW1 + 0.8 && Math.abs(item.z - dz) < halfD1 + 0.8
  );
}

function FurnitureItem({ item, isViewMode, isSelected, isDragging, hasCollision, onStartDrag }) {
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

      {/* Selection / Hover / Collision Highlight Ring */}
      {!isViewMode && (isSelected || hovered || hasCollision) && (
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry
            args={[
              Math.max(item.w, item.d) * 0.55,
              Math.max(item.w, item.d) * 0.62,
              32
            ]}
          />
          <meshBasicMaterial
            color={hasCollision ? "#ef4444" : isSelected ? "#f2b84b" : "#93c5fd"}
            transparent
            opacity={hasCollision || isSelected ? 0.9 : 0.5}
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

function WalkThroughControls({ onCameraMove }) {
  const { camera, gl } = useThree();
  const keys = useRef({});
  const yaw = useRef(0);
  const pitch = useRef(-0.08);
  const isLooking = useRef(false);
  const lastReport = useRef(0);

  useEffect(() => {
    camera.position.set(-2, FIRST_FLOOR_Y + 5.2, 12);
    camera.quaternion.setFromEuler(new THREE.Euler(pitch.current, yaw.current, 0, "YXZ"));

    const onKeyDown = (e) => {
      keys.current[e.code] = true;
    };
    const onKeyUp = (e) => {
      keys.current[e.code] = false;
    };
    const onPointerDown = () => {
      isLooking.current = true;
    };
    const onPointerUp = () => {
      isLooking.current = false;
    };
    const onPointerMove = (e) => {
      if (!isLooking.current) return;
      yaw.current -= e.movementX * 0.003;
      pitch.current = Math.max(-1.1, Math.min(1.1, pitch.current - e.movementY * 0.003));
      camera.quaternion.setFromEuler(new THREE.Euler(pitch.current, yaw.current, 0, "YXZ"));
    };

    const dom = gl.domElement;
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointermove", onPointerMove);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [camera, gl]);

  useFrame((state, delta) => {
    const speed = (keys.current.ShiftLeft || keys.current.ShiftRight ? 12 : 6.5) * delta;
    const forward = new THREE.Vector3(-Math.sin(yaw.current), 0, -Math.cos(yaw.current));
    const right = new THREE.Vector3(Math.cos(yaw.current), 0, -Math.sin(yaw.current));

    if (keys.current.KeyW || keys.current.ArrowUp) camera.position.addScaledVector(forward, speed);
    if (keys.current.KeyS || keys.current.ArrowDown) camera.position.addScaledVector(forward, -speed);
    if (keys.current.KeyA || keys.current.ArrowLeft) camera.position.addScaledVector(right, -speed);
    if (keys.current.KeyD || keys.current.ArrowRight) camera.position.addScaledVector(right, speed);

    const nextX = THREE.MathUtils.clamp(camera.position.x, -15, 14);
    const nextZ = THREE.MathUtils.clamp(camera.position.z, -23, 27);
    camera.position.set(nextX, FIRST_FLOOR_Y + 5.2, nextZ);

    if (onCameraMove && state.clock.elapsedTime - lastReport.current > 0.1) {
      lastReport.current = state.clock.elapsedTime;
      onCameraMove({ x: camera.position.x, z: camera.position.z, yaw: -yaw.current });
    }
  });

  return null;
}

function CameraRig({ config, focusedRoom, focusPoint, zoomCommand, autoRotate, onCameraMove }) {
  const { camera } = useThree();
  const controlsRef = useRef(null);
  const desiredPos = useRef(FULL_HOUSE_CAMERA.position.clone());
  const desiredTarget = useRef(FULL_HOUSE_CAMERA.target.clone());
  const isTransitioning = useRef(false);
  const lastReport = useRef(0);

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
      const offset = Math.min(2.2, Math.min(room.width, room.depth) * 0.25);
      desiredPos.current.set(cx + offset, FIRST_FLOOR_Y + 5.6, cz + offset);
    }
    isTransitioning.current = true;
  }, [focusedRoom, config.rooms]);

  // Smooth zoom to any particular double-clicked / double-tapped spot
  useEffect(() => {
    if (!focusPoint) return;
    const controls = controlsRef.current;
    const targetVec = new THREE.Vector3(focusPoint.x, focusPoint.y, focusPoint.z);
    const currentOffset = camera.position.clone().sub(controls ? controls.target : targetVec);
    const clampedLen = THREE.MathUtils.clamp(currentOffset.length() * 0.55, 5, 16);
    if (currentOffset.lengthSq() < 0.01) {
      currentOffset.set(4, 6, 6);
    }
    currentOffset.setLength(clampedLen);
    desiredTarget.current.copy(targetVec);
    desiredPos.current.copy(targetVec).add(currentOffset);
    isTransitioning.current = true;
  }, [focusPoint, camera]);

  // One-tap Zoom In / Zoom Out / Reset controls (mobile & desktop friendly)
  useEffect(() => {
    if (!zoomCommand) return;
    const controls = controlsRef.current;
    if (zoomCommand.type === "reset") {
      desiredPos.current.copy(FULL_HOUSE_CAMERA.position);
      desiredTarget.current.copy(FULL_HOUSE_CAMERA.target);
      isTransitioning.current = true;
      return;
    }
    const target = controls ? controls.target.clone() : FULL_HOUSE_CAMERA.target.clone();
    const offset = camera.position.clone().sub(target);
    const factor = zoomCommand.type === "in" ? 0.68 : 1.45;
    const nextDist = THREE.MathUtils.clamp(offset.length() * factor, 1.8, 90);
    offset.setLength(nextDist);
    desiredTarget.current.copy(target);
    desiredPos.current.copy(target).add(offset);
    isTransitioning.current = true;
  }, [zoomCommand, camera]);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (controls) {
      if (isTransitioning.current) {
        const alpha = 1 - Math.exp(-7 * delta);
        camera.position.lerp(desiredPos.current, alpha);
        controls.target.lerp(desiredTarget.current, alpha);

        if (
          camera.position.distanceTo(desiredPos.current) < 0.06 &&
          controls.target.distanceTo(desiredTarget.current) < 0.06
        ) {
          camera.position.copy(desiredPos.current);
          controls.target.copy(desiredTarget.current);
          isTransitioning.current = false;
        }
      }
      controls.update();
    }

    if (onCameraMove && controls && state.clock.elapsedTime - lastReport.current > 0.12) {
      lastReport.current = state.clock.elapsedTime;
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      const angle = Math.atan2(dir.x, -dir.z);
      onCameraMove({ x: camera.position.x, z: camera.position.z, yaw: angle });
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      rotateSpeed={0.75}
      zoomSpeed={0.95}
      panSpeed={0.85}
      zoomToCursor
      touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
      autoRotate={autoRotate}
      autoRotateSpeed={1.6}
      minDistance={1.5}
      maxDistance={95}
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
  showTerrace = false,
  showCompass = true,
  showMep = false,
  showSecurity = false,
  showHuman = true,
  humanRoom = "hall",
  activeFloor = "first",
  timeOfDay = "day",
  sunHour = 12,
  walkMode = false,
  measureMode = false,
  measurePoints = [],
  onAddMeasurePoint,
  roomLights = {},
  onToggleLight,
  focusedRoom = "all",
  zoomCommand = null,
  autoRotate = false,
  onCameraMove,
  selectedFurnitureId,
  onSelectFurniture,
  onMoveFurniture
}) {
  const isNight = timeOfDay === "night";
  // Compute Sun Path from 6 AM (East +X) to 6 PM (West -X)
  const sunAngle = ((sunHour - 6) / 12) * Math.PI;
  const sunX = Math.cos(sunAngle) * 48;
  const sunY = Math.max(8, Math.sin(sunAngle) * 46);
  const sunZ = 18;
  const isGoldenHour = sunHour < 8.5 || sunHour > 16.5;
  const sunColor = isNight ? "#64748b" : isGoldenHour ? "#ffcf87" : "#ffffff";
  const [draggingId, setDraggingId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, z: 0 });
  const [focusPoint, setFocusPoint] = useState(null);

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
    let localX = event.point.x - HOUSE_OFFSET_X + dragOffset.x;
    let localZ = event.point.z + dragOffset.z;

    // Magnetic Wall Snapping within 0.6 ft of room edges
    const item = config.furniture.find((f) => f.id === draggingId);
    const room = item ? config.rooms[item.room] : null;
    if (item && room) {
      const halfW = (Math.abs(Math.sin(item.rotation)) > 0.7 ? item.d : item.w) / 2;
      const halfD = (Math.abs(Math.sin(item.rotation)) > 0.7 ? item.w : item.d) / 2;
      const minX = room.x - room.width / 2 + 0.25 + halfW;
      const maxX = room.x + room.width / 2 - 0.25 - halfW;
      const minZ = room.z - room.depth / 2 + 0.25 + halfD;
      const maxZ = room.z + room.depth / 2 - 0.25 - halfD;
      if (Math.abs(localX - minX) < 0.6) localX = minX;
      if (Math.abs(localX - maxX) < 0.6) localX = maxX;
      if (Math.abs(localZ - minZ) < 0.6) localZ = minZ;
      if (Math.abs(localZ - maxZ) < 0.6) localZ = maxZ;
    }

    onMoveFurniture(draggingId, Math.round(localX * 2) / 2, Math.round(localZ * 2) / 2);
  };

  let measureLabel = null;
  if (measurePoints.length === 2) {
    const [p1, p2] = measurePoints;
    const dist = Math.hypot(p2[0] - p1[0], p2[2] - p1[2]);
    const ft = Math.floor(dist);
    const inches = Math.round((dist - ft) * 12);
    measureLabel = {
      pos: [(p1[0] + p2[0]) / 2, 1.4, (p1[2] + p2[2]) / 2],
      text: `${ft}' ${inches}"`
    };
  }

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      gl={{ preserveDrawingBuffer: true, antialias: true }}
      camera={{ position: [6, 46, 42], fov: 44 }}
      style={{ background: isNight ? "#070b12" : "#171e28", touchAction: "none" }}
      onPointerMissed={() => {
        if (!draggingId) onSelectFurniture(null);
      }}
    >
      <ambientLight intensity={isNight ? 0.2 : 0.7} color={isNight ? "#93c5fd" : "#fff7ed"} />
      <directionalLight
        position={[sunX, sunY, sunZ]}
        intensity={isNight ? 0.25 : 1.35}
        color={sunColor}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <Environment preset={isNight ? "night" : "apartment"} />

      <group
        position={[HOUSE_OFFSET_X, 0, 0]}
        onDoubleClick={(e) => {
          if (walkMode || measureMode) return;
          e.stopPropagation();
          setFocusPoint({ x: e.point.x, y: e.point.y, z: e.point.z, seq: Date.now() });
        }}
      >
        {activeFloor === "ground" && <GroundFloorInterior showLabels={showLabels} />}

        {/* First Floor Plan elevated to y = 10 above Ground Floor */}
        {activeFloor !== "ground" && (
          <group position={[0, FIRST_FLOOR_Y, 0]}>
            {Object.entries(config.rooms).map(([key, room]) => (
              <RoomBox
                key={key}
                roomKey={key}
                room={room}
                wallHeight={config.wallHeight}
                showLabels={showLabels}
                showCeiling={showCeiling}
                showHuman={showHuman}
                humanRoom={humanRoom}
                isLightOn={roomLights[key] ?? true}
                isNight={isNight}
                onToggleLight={onToggleLight}
                cabinetColor={config.kitchenCabinetColor || "#3c4045"}
                openingOffsets={config.openingOffsets || {}}
              />
            ))}

            {config.furniture.map((item) => (
              <FurnitureItem
                key={item.id}
                item={item}
                isViewMode={isViewMode || measureMode}
                isSelected={selectedFurnitureId === item.id}
                isDragging={draggingId === item.id}
                hasCollision={!isViewMode && checkFurnitureCollision(item, config.furniture)}
                onStartDrag={handleStartDrag}
              />
            ))}

            {/* Click-to-Measure Tape Overlay */}
            {measureMode && (
              <mesh
                position={[0, FLOOR_TOP_Y + 0.02, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                onClick={(e) => {
                  e.stopPropagation();
                  const lx = Math.round((e.point.x - HOUSE_OFFSET_X) * 4) / 4;
                  const lz = Math.round(e.point.z * 4) / 4;
                  onAddMeasurePoint?.([lx, FLOOR_TOP_Y + 0.2, lz]);
                }}
              >
                <planeGeometry args={[60, 60]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              </mesh>
            )}

            {measurePoints.map((pt, idx) => (
              <mesh key={`mp-${idx}`} position={pt}>
                <sphereGeometry args={[0.25, 12, 12]} />
                <meshBasicMaterial color="#facc15" />
              </mesh>
            ))}

            {measurePoints.length === 2 && (
              <Line points={measurePoints} color="#facc15" lineWidth={3} />
            )}

            {measureLabel && (
              <Text
                position={measureLabel.pos}
                rotation={[-Math.PI / 2, 0, 0]}
                fontSize={0.95}
                color="#facc15"
                anchorX="center"
                anchorY="middle"
              >
                {measureLabel.text}
              </Text>
            )}

            {/* Custom User-Added Partitions / Openings */}
            {(config.customWalls || []).map((cw) =>
              cw.kind === "partition" ? (
                <WallSegment
                  key={cw.id}
                  position={[cw.x, config.wallHeight / 2, cw.z]}
                  size={[cw.width, config.wallHeight, 0.4]}
                  color={cw.color || "#efeae1"}
                />
              ) : (
                <WallWithOpenings
                  key={cw.id}
                  wallLength={cw.width}
                  wallHeight={config.wallHeight}
                  wallThickness={0.4}
                  position={[cw.x, 0, cw.z]}
                  rotation={[0, cw.rotation || 0, 0]}
                  openings={[
                    cw.kind === "window"
                      ? { type: "window", offset: 0, width: Math.min(3.6, cw.width - 0.6), height: 4.8, sillHeight: 2.2 }
                      : { type: "door", offset: 0, width: Math.min(2.8, cw.width - 0.4), height: 7.2 }
                  ]}
                />
              )
            )}

            {showMep && <MepOverlay />}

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
        )}

        {showFrontElevation && (
          <FrontElevation isNight={isNight} hideGroundShell={activeFloor === "ground"} />
        )}
        {(showTerrace || activeFloor === "terrace") && <TerraceLevel />}
        {showCompass && <CompassRose />}
        {showSecurity && <SecurityOverlay />}
      </group>

      {walkMode ? (
        <WalkThroughControls onCameraMove={onCameraMove} />
      ) : (
        <CameraRig
          config={config}
          focusedRoom={focusedRoom}
          focusPoint={focusPoint}
          zoomCommand={zoomCommand}
          autoRotate={autoRotate && !draggingId}
          onCameraMove={onCameraMove}
        />
      )}
    </Canvas>
  );
}
