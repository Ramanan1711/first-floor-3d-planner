import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line, Text } from "@react-three/drei";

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

export function WindowFrame({
  position,
  rotation = [0, 0, 0],
  width = 6,
  height = 5.5,
  sillHeight,
  showDimensions = false
}) {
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

      {/* Vertical Mullions */}
      {[-width * 0.25, 0, width * 0.25].map((x, idx) => (
        <mesh key={idx} position={[x, 0, 0]}>
          <boxGeometry args={[0.14, height - 0.3, 0.18]} />
          <meshStandardMaterial color="#7d563a" roughness={0.5} />
        </mesh>
      ))}

      {/* Glass Pane */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[width - 0.3, height - 0.3]} />
        <meshStandardMaterial
          color="#a8cde0"
          transparent
          opacity={0.22}
          roughness={0.08}
          metalness={0.15}
          depthWrite={false}
          side={2}
        />
      </mesh>

      {/* Visual Architectural Dimension Lines (Width, Height, Sill) */}
      {showDimensions && (
        <group position={[0, 0, 0.28]}>
          {/* Width Dimension Line above Window */}
          <Line points={[[-width / 2, height / 2 + 0.45, 0], [width / 2, height / 2 + 0.45, 0]]} color="#facc15" lineWidth={2} />
          <Text position={[0, height / 2 + 0.85, 0]} fontSize={0.52} color="#facc15" anchorX="center" anchorY="middle">
            {`${width}' W`}
          </Text>
          {/* Height Dimension Line beside Window */}
          <Line points={[[width / 2 + 0.45, -height / 2, 0], [width / 2 + 0.45, height / 2, 0]]} color="#facc15" lineWidth={2} />
          <Text position={[width / 2 + 1.15, 0, 0]} fontSize={0.5} color="#facc15" anchorX="center" anchorY="middle">
            {`${height}' H`}
          </Text>
          {/* Sill Height Label */}
          {sillHeight !== undefined && (
            <Text position={[0, -height / 2 - 0.5, 0]} fontSize={0.44} color="#93c5fd" anchorX="center" anchorY="middle">
              {`Sill ${sillHeight}'`}
            </Text>
          )}
        </group>
      )}
    </group>
  );
}

export function SlidingGlassDoor({
  position,
  rotation = [0, 0, 0],
  width = 4.4,
  height = 7.4,
  defaultOpen = true
}) {
  const [isOpen, setIsOpen] = React.useState(defaultOpen);
  const frameThick = 0.22;
  const panelW = (width - frameThick * 2) / 2 + 0.1;
  const panelH = height - frameThick * 2;
  const slideOffset = isOpen ? panelW * 0.72 : 0;

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={(e) => {
        e.stopPropagation();
        setIsOpen((prev) => !prev);
      }}
    >
      {/* Outer Track Frame */}
      <mesh castShadow position={[0, height / 2 - frameThick / 2, 0]}>
        <boxGeometry args={[width, frameThick, 0.34]} />
        <meshStandardMaterial color="#5c402c" roughness={0.5} />
      </mesh>
      <mesh castShadow position={[0, -height / 2 + frameThick / 2, 0]}>
        <boxGeometry args={[width, frameThick, 0.34]} />
        <meshStandardMaterial color="#5c402c" roughness={0.5} />
      </mesh>
      <mesh castShadow position={[-width / 2 + frameThick / 2, 0, 0]}>
        <boxGeometry args={[frameThick, height, 0.34]} />
        <meshStandardMaterial color="#5c402c" roughness={0.5} />
      </mesh>
      <mesh castShadow position={[width / 2 - frameThick / 2, 0, 0]}>
        <boxGeometry args={[frameThick, height, 0.34]} />
        <meshStandardMaterial color="#5c402c" roughness={0.5} />
      </mesh>

      {/* Fixed Glass Panel (Left) */}
      <group position={[-(width - frameThick * 2) / 4, 0, -0.05]}>
        <mesh>
          <planeGeometry args={[panelW, panelH]} />
          <meshStandardMaterial
            color="#c5e6f5"
            transparent
            opacity={0.24}
            roughness={0.08}
            metalness={0.15}
            depthWrite={false}
          />
        </mesh>
        {/* Slim Vertical Stiles */}
        <mesh position={[-panelW / 2 + 0.05, 0, 0]}>
          <boxGeometry args={[0.1, panelH, 0.08]} />
          <meshStandardMaterial color="#6e4b32" roughness={0.45} />
        </mesh>
        <mesh position={[panelW / 2 - 0.05, 0, 0]}>
          <boxGeometry args={[0.1, panelH, 0.08]} />
          <meshStandardMaterial color="#6e4b32" roughness={0.45} />
        </mesh>
      </group>

      {/* Sliding Glass Panel (Right, slides left when open) */}
      <group position={[(width - frameThick * 2) / 4 - slideOffset, 0, 0.05]}>
        <mesh>
          <planeGeometry args={[panelW, panelH]} />
          <meshStandardMaterial
            color="#c5e6f5"
            transparent
            opacity={0.24}
            roughness={0.08}
            metalness={0.15}
            depthWrite={false}
          />
        </mesh>
        {/* Slim Vertical Stiles */}
        <mesh position={[-panelW / 2 + 0.05, 0, 0]}>
          <boxGeometry args={[0.1, panelH, 0.08]} />
          <meshStandardMaterial color="#6e4b32" roughness={0.45} />
        </mesh>
        <mesh position={[panelW / 2 - 0.05, 0, 0]}>
          <boxGeometry args={[0.1, panelH, 0.08]} />
          <meshStandardMaterial color="#6e4b32" roughness={0.45} />
        </mesh>
        {/* Sliding Handle */}
        <mesh position={[-panelW / 2 + 0.16, -0.4, 0.07]}>
          <boxGeometry args={[0.06, 0.7, 0.06]} />
          <meshStandardMaterial color="#d1d5db" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

export function SecurityBalconyDoor({
  position,
  rotation = [0, 0, 0],
  width = 4.4,
  height = 7.4,
  defaultOpen = false
}) {
  const [isOpen, setIsOpen] = React.useState(defaultOpen);
  const frameThick = 0.2;
  const innerW = width - frameThick * 2;
  const sideWinW = innerW * 0.34;
  const doorW = innerW - sideWinW - 0.14;
  const doorH = height - frameThick * 2;

  return (
    <group position={position} rotation={rotation}>
      {/* Heavy Steel Security Outer Frame */}
      <mesh castShadow position={[0, height / 2 - frameThick / 2, 0]}>
        <boxGeometry args={[width, frameThick, 0.42]} />
        <meshStandardMaterial color="#272b30" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[0, -height / 2 + frameThick / 2, 0]}>
        <boxGeometry args={[width, frameThick, 0.42]} />
        <meshStandardMaterial color="#272b30" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[-width / 2 + frameThick / 2, 0, 0]}>
        <boxGeometry args={[frameThick, height, 0.42]} />
        <meshStandardMaterial color="#272b30" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[width / 2 - frameThick / 2, 0, 0]}>
        <boxGeometry args={[frameThick, height, 0.42]} />
        <meshStandardMaterial color="#272b30" metalness={0.65} roughness={0.35} />
      </mesh>
      {/* Center Steel Mullion Post */}
      <mesh castShadow position={[-innerW / 2 + sideWinW + 0.07, 0, 0]}>
        <boxGeometry args={[0.14, doorH, 0.42]} />
        <meshStandardMaterial color="#272b30" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* Left Fixed Laminated Window with Steel Security Grille */}
      <group position={[-innerW / 2 + sideWinW / 2, 0, 0]}>
        <mesh>
          <planeGeometry args={[sideWinW, doorH]} />
          <meshStandardMaterial
            color="#b7d5e5"
            transparent
            opacity={0.28}
            roughness={0.1}
            depthWrite={false}
            side={2}
          />
        </mesh>
        {/* Horizontal Security Bars */}
        {[-2.4, -1.2, 0, 1.2, 2.4].map((y, idx) => (
          <mesh key={`hbar-${idx}`} castShadow position={[0, y, 0]}>
            <boxGeometry args={[sideWinW, 0.08, 0.1]} />
            <meshStandardMaterial color="#1f2328" metalness={0.75} roughness={0.3} />
          </mesh>
        ))}
        {/* Vertical Security Bars */}
        {[-sideWinW * 0.25, sideWinW * 0.25].map((x, idx) => (
          <mesh key={`vbar-${idx}`} castShadow position={[x, 0, 0]}>
            <boxGeometry args={[0.08, doorH, 0.1]} />
            <meshStandardMaterial color="#1f2328" metalness={0.75} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Right Solid Reinforced Steel-Core Wood Security Door (click to open/close outward onto balcony) */}
      <group
        position={[innerW / 2, 0, 0]}
        rotation={[0, isOpen ? -0.95 : 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
      >
        <mesh castShadow position={[-doorW / 2, 0, 0]}>
          <boxGeometry args={[doorW, doorH, 0.22]} />
          <meshStandardMaterial color="#4a3323" roughness={0.5} metalness={0.15} />
        </mesh>
        {/* Reinforced Steel Trim Strip */}
        <mesh position={[-doorW + 0.12, 0, 0]}>
          <boxGeometry args={[0.14, doorH, 0.25]} />
          <meshStandardMaterial color="#272b30" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Multi-Point Deadbolt + Lever Handle */}
        <mesh position={[-doorW + 0.24, 0.35, 0.14]}>
          <boxGeometry args={[0.14, 0.26, 0.08]} />
          <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[-doorW + 0.24, 0.0, 0.16]}>
          <boxGeometry args={[0.32, 0.08, 0.1]} />
          <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[-doorW + 0.24, 0.0, -0.16]}>
          <boxGeometry args={[0.32, 0.08, 0.1]} />
          <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

export function OpenDoor({
  position,
  rotation = [0, 0, 0],
  width = 2.8,
  height = 7.2,
  defaultOpen = true,
  doorColor = "#8f6a4a",
  hingeSide = "left",
  doorStyle = "standard"
}) {
  const [isOpen, setIsOpen] = React.useState(defaultOpen);

  if (doorStyle === "carvedVasakal") {
    // 7' x 7' Traditional Carved Teakwood Vasakal / Main Entrance Frame
    const totalW = width; // 7.0'
    const totalH = height; // 7.0'
    const baseH = 0.34;
    const pedW = 1.02;
    const pedH = 1.55;
    const pedD = 0.88;
    const jambW = 0.82;
    const clearW = totalW - pedW * 2 - jambW * 2; // ~3.32' clear doorway
    const clearH = 5.45;
    const crownH = totalH - clearH; // ~1.55' ornate top crown
    const teakMain = "#b8742c";
    const teakLight = "#cc883b";
    const teakDeep = "#854c16";
    const leafW = clearW / 2;
    const openAngle = isOpen ? 1.05 : 0;

    return (
      <group position={position} rotation={rotation}>
        {/* Bottom Solid Threshold Sill */}
        <mesh castShadow receiveShadow position={[0, baseH / 2, 0]}>
          <boxGeometry args={[totalW + 0.3, baseH, pedD + 0.12]} />
          <meshStandardMaterial color={teakMain} roughness={0.44} />
        </mesh>

        {/* Left & Right Outer Pedestals + Spiral Pillars + Multi-Tiered Carved Jambs */}
        {[-1, 1].map((side) => {
          const pedX = side * (totalW / 2 - pedW / 2);
          const jambX = side * (clearW / 2 + jambW / 2);
          const pillarH = clearH - baseH - pedH;
          return (
            <group key={`vasakal-side-${side}`}>
              {/* Carved Pedestal Block */}
              <mesh castShadow receiveShadow position={[pedX, baseH + pedH / 2, 0]}>
                <boxGeometry args={[pedW, pedH, pedD]} />
                <meshStandardMaterial color={teakMain} roughness={0.44} />
              </mesh>
              {/* Pedestal Recessed Relief Frame (front & back) */}
              {[-1, 1].map((fz) => (
                <group key={`ped-face-${fz}`} position={[pedX, baseH + pedH / 2, fz * (pedD / 2 + 0.01)]}>
                  <mesh>
                    <boxGeometry args={[pedW * 0.72, pedH * 0.74, 0.03]} />
                    <meshStandardMaterial color={teakDeep} roughness={0.55} />
                  </mesh>
                  <mesh position={[0, 0, fz * 0.018]}>
                    <boxGeometry args={[pedW * 0.42, pedH * 0.54, 0.03]} />
                    <meshStandardMaterial color={teakLight} roughness={0.42} />
                  </mesh>
                </group>
              ))}

              {/* Twisted / Spiral Column */}
              <group position={[pedX, baseH + pedH + pillarH / 2, 0]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.24, 0.27, pillarH, 16]} />
                  <meshStandardMaterial color={teakLight} roughness={0.4} />
                </mesh>
                {/* Spiral / Ringed Fluting Accents */}
                {Array.from({ length: 9 }).map((_, ri) => {
                  const ry = -pillarH / 2 + 0.28 + ri * ((pillarH - 0.56) / 8);
                  return (
                    <mesh key={`ring-${ri}`} position={[0, ry, 0]} rotation={[0.35, ri * 0.4, 0]}>
                      <torusGeometry args={[0.255, 0.045, 8, 16]} />
                      <meshStandardMaterial color={teakDeep} roughness={0.48} />
                    </mesh>
                  );
                })}
                {/* Column Base & Capital Collars */}
                <mesh position={[0, -pillarH / 2 + 0.14, 0]}>
                  <cylinderGeometry args={[0.34, 0.38, 0.28, 16]} />
                  <meshStandardMaterial color={teakMain} roughness={0.45} />
                </mesh>
                <mesh position={[0, pillarH / 2 - 0.14, 0]}>
                  <cylinderGeometry args={[0.36, 0.32, 0.28, 16]} />
                  <meshStandardMaterial color={teakMain} roughness={0.45} />
                </mesh>
              </group>

              {/* 3-Tiered Carved Inner Jamb */}
              <mesh castShadow receiveShadow position={[jambX, baseH + (clearH - baseH) / 2, 0]}>
                <boxGeometry args={[jambW, clearH - baseH, 0.72]} />
                <meshStandardMaterial color={teakMain} roughness={0.45} />
              </mesh>
              {/* Stepped Vertical Relief Bands */}
              {[0.18, 0, -0.18].map((bx, bi) => (
                <mesh
                  key={`band-${bi}`}
                  position={[jambX + side * bx, baseH + (clearH - baseH) / 2, 0]}
                >
                  <boxGeometry args={[0.16, clearH - baseH - 0.12, 0.78 - bi * 0.04]} />
                  <meshStandardMaterial color={bi % 2 === 0 ? teakLight : teakDeep} roughness={0.46} />
                </mesh>
              ))}
            </group>
          );
        })}

        {/* Inner Carved Lintel Beam above Doorway */}
        <mesh castShadow receiveShadow position={[0, clearH + 0.22, 0]}>
          <boxGeometry args={[totalW - pedW * 2 + 0.4, 0.44, 0.74]} />
          <meshStandardMaterial color={teakMain} roughness={0.44} />
        </mesh>

        {/* Grand Carved Arch Crown / Thoranam Header (Gajalakshmi + Elephants + Rosettes) */}
        <group position={[0, clearH + crownH / 2, 0]}>
          {/* Main Crown Beam */}
          <mesh castShadow receiveShadow position={[0, 0.05, 0]}>
            <boxGeometry args={[totalW + 0.35, crownH * 0.72, 0.86]} />
            <meshStandardMaterial color={teakMain} roughness={0.42} />
          </mesh>
          {/* Stepped Arched Top Crest */}
          <mesh castShadow position={[0, crownH * 0.38, 0]}>
            <boxGeometry args={[totalW * 0.68, crownH * 0.36, 0.78]} />
            <meshStandardMaterial color={teakLight} roughness={0.4} />
          </mesh>
          <mesh castShadow position={[0, crownH * 0.54, 0]}>
            <boxGeometry args={[totalW * 0.32, crownH * 0.24, 0.72]} />
            <meshStandardMaterial color={teakLight} roughness={0.38} />
          </mesh>
          {/* Center Medallion & Flanking Elephant Reliefs (front & back) */}
          {[-1, 1].map((fz) => (
            <group key={`crown-face-${fz}`} position={[0, 0.06, fz * 0.45]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.42, 0.42, 0.08, 16]} />
                <meshStandardMaterial color={teakLight} roughness={0.4} />
              </mesh>
              {[-1.35, 1.35].map((ex, ei) => (
                <mesh key={`el-${ei}`} position={[ex, 0.02, 0]}>
                  <boxGeometry args={[0.85, 0.52, 0.06]} />
                  <meshStandardMaterial color={teakDeep} roughness={0.5} />
                </mesh>
              ))}
              {/* Corner Lotus Rosettes */}
              {[-totalW / 2 + 0.25, totalW / 2 - 0.25].map((rx, ri) => (
                <mesh key={`ros-${ri}`} position={[rx, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.26, 0.26, 0.07, 12]} />
                  <meshStandardMaterial color={teakLight} roughness={0.42} />
                </mesh>
              ))}
            </group>
          ))}
        </group>

        {/* Double Teakwood Door Leaves Inside Clear Opening (click to toggle open/closed) */}
        {[-1, 1].map((side) => {
          const hingeX = side * (clearW / 2);
          const leafCenterX = -side * (leafW / 2);
          const leafH = clearH - baseH;
          return (
            <group
              key={`vasakal-leaf-${side}`}
              position={[hingeX, baseH, 0]}
              rotation={[0, side * openAngle, 0]}
              onClick={(e) => {
                e.stopPropagation();
                setIsOpen((prev) => !prev);
              }}
            >
              <mesh castShadow position={[leafCenterX, leafH / 2, 0]}>
                <boxGeometry args={[leafW - 0.03, leafH, 0.14]} />
                <meshStandardMaterial color="#6e3f1d" roughness={0.45} />
              </mesh>
              {/* Brass Knob */}
              <mesh position={[leafCenterX - side * (leafW * 0.34), 2.9, 0.1]}>
                <sphereGeometry args={[0.09, 10, 10]} />
                <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} />
              </mesh>
              <mesh position={[leafCenterX - side * (leafW * 0.34), 2.9, -0.1]}>
                <sphereGeometry args={[0.09, 10, 10]} />
                <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.2} />
              </mesh>
            </group>
          );
        })}
      </group>
    );
  }

  const jambThick = 0.16;
  const leafWidth = width - jambThick * 2;
  const leafHeight = height - jambThick;
  const isRightHinge = hingeSide === "right";
  const hingeX = isRightHinge ? width / 2 - jambThick : -width / 2 + jambThick;
  const leafCenterX = isRightHinge ? -leafWidth / 2 : leafWidth / 2;
  const handleX = isRightHinge ? -leafWidth + 0.3 : leafWidth - 0.3;
  const openAngle = isRightHinge ? -0.95 : 0.95;

  const isFlutedWalnut = doorStyle === "flutedWalnut";
  const isModernBath = doorStyle === "modernStripeBath";
  const jambColor = isFlutedWalnut ? "#3d2415" : isModernBath ? "#eef0f3" : "#5c402c";
  const slabColor = isFlutedWalnut ? "#4e2e1c" : isModernBath ? "#6b5f52" : doorColor;

  const renderModernBathFace = (faceZ, dir) => {
    const bandW = leafWidth * 0.24;
    const bandX = leafWidth / 2 - bandW / 2;
    const woodW = leafWidth - bandW;
    const woodX = -bandW / 2;
    const groupYs = [leafHeight * 0.2, leafHeight * 0.5, leafHeight * 0.8];
    const lineOffsets = [-0.065, 0, 0.065];
    return (
      <group position={[leafCenterX, leafHeight / 2, faceZ]}>
        {/* Full-height charcoal-black vertical band */}
        <mesh position={[bandX, 0, dir * 0.008]}>
          <boxGeometry args={[bandW, leafHeight, 0.012]} />
          <meshStandardMaterial color="#1e2226" roughness={0.55} />
        </mesh>
        {/* Vertical cream accent stripe inside charcoal band */}
        <mesh position={[bandX, 0, dir * 0.015]}>
          <boxGeometry args={[0.09, leafHeight * 0.86, 0.008]} />
          <meshStandardMaterial color="#e8e2d5" roughness={0.35} />
        </mesh>
        {/* 3 sets of triple horizontal cream inlay stripes across woodgrain section */}
        {groupYs.map((gy, gi) =>
          lineOffsets.map((dy, li) => (
            <mesh
              key={`mb-stripe-${gi}-${li}`}
              position={[woodX, gy - leafHeight / 2 + dy, dir * 0.012]}
            >
              <boxGeometry args={[woodW, 0.032, 0.008]} />
              <meshStandardMaterial color="#e8e2d5" roughness={0.35} />
            </mesh>
          ))
        )}
      </group>
    );
  };

  // Dimensions for the fluted walnut inlay panel (matches uploaded reference)
  const innerW = leafWidth * 0.68;
  const innerH = leafHeight * 0.76;
  const panelCenterY = leafHeight * 0.51;
  const band = Math.min(leafWidth * 0.125, 0.3);
  const centerW = innerW - band * 2;
  const centerH = innerH - band;
  const grooveCount = 5;

  const renderFlutedFace = (faceZ, dir) => (
    <group position={[leafCenterX, panelCenterY, faceZ]}>
      {/* Outer dark inlay border */}
      <mesh position={[0, 0, dir * 0.004]}>
        <boxGeometry args={[innerW + 0.04, innerH + 0.04, 0.008]} />
        <meshStandardMaterial color="#1b110c" roughness={0.6} />
      </mesh>
      {/* Top golden-teak fluted bar */}
      <mesh position={[0, innerH / 2 - band / 2, dir * 0.01]}>
        <boxGeometry args={[innerW, band, 0.012]} />
        <meshStandardMaterial color="#b47239" roughness={0.48} />
      </mesh>
      {/* Horizontal flutes on top bar */}
      {Array.from({ length: grooveCount }).map((_, i) => {
        const gy = innerH / 2 - (band / (grooveCount + 1)) * (i + 1);
        return (
          <mesh key={`tg-${i}`} position={[0, gy, dir * 0.017]}>
            <boxGeometry args={[innerW - 0.04, 0.014, 0.005]} />
            <meshStandardMaterial color="#4a2a16" roughness={0.7} />
          </mesh>
        );
      })}
      {/* Left & Right golden-teak fluted bars */}
      {[-1, 1].map((side) => (
        <group key={`sb-${side}`} position={[side * (innerW / 2 - band / 2), -band / 2, 0]}>
          <mesh position={[0, 0, dir * 0.01]}>
            <boxGeometry args={[band, innerH - band, 0.012]} />
            <meshStandardMaterial color="#b47239" roughness={0.48} />
          </mesh>
          {Array.from({ length: grooveCount }).map((_, i) => {
            const gx = -band / 2 + (band / (grooveCount + 1)) * (i + 1);
            return (
              <mesh key={`sg-${side}-${i}`} position={[gx, 0, dir * 0.017]}>
                <boxGeometry args={[0.014, innerH - band - 0.02, 0.005]} />
                <meshStandardMaterial color="#4a2a16" roughness={0.7} />
              </mesh>
            );
          })}
        </group>
      ))}
      {/* Inner dark inlay frame around center walnut panel */}
      <mesh position={[0, -band / 2, dir * 0.01]}>
        <boxGeometry args={[centerW + 0.03, centerH + 0.02, 0.01]} />
        <meshStandardMaterial color="#1b110c" roughness={0.6} />
      </mesh>
      {/* Center rich walnut panel */}
      <mesh position={[0, -band / 2, dir * 0.014]}>
        <boxGeometry args={[centerW - 0.02, centerH - 0.02, 0.01]} />
        <meshStandardMaterial color="#5b3622" roughness={0.42} />
      </mesh>
    </group>
  );

  return (
    <group position={position} rotation={rotation}>
      {/* Top Header Trim */}
      <mesh position={[0, height - jambThick / 2, 0]}>
        <boxGeometry args={[width, jambThick, 0.5]} />
        <meshStandardMaterial color={jambColor} roughness={0.6} />
      </mesh>
      {/* Left Jamb */}
      <mesh position={[-width / 2 + jambThick / 2, height / 2, 0]}>
        <boxGeometry args={[jambThick, height, 0.5]} />
        <meshStandardMaterial color={jambColor} roughness={0.6} />
      </mesh>
      {/* Right Jamb */}
      <mesh position={[width / 2 - jambThick / 2, height / 2, 0]}>
        <boxGeometry args={[jambThick, height, 0.5]} />
        <meshStandardMaterial color={jambColor} roughness={0.6} />
      </mesh>

      {/* Hinged Door Leaf (click to toggle open/closed) */}
      <group
        position={[hingeX, 0, 0]}
        rotation={[0, isOpen ? openAngle : 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
      >
        <mesh castShadow position={[leafCenterX, leafHeight / 2, 0]}>
          <boxGeometry args={[leafWidth, leafHeight, 0.14]} />
          <meshStandardMaterial color={slabColor} roughness={isFlutedWalnut ? 0.44 : 0.55} />
        </mesh>

        {isFlutedWalnut && renderFlutedFace(0.07, 1)}
        {isFlutedWalnut && renderFlutedFace(-0.07, -1)}
        {isModernBath && renderModernBathFace(0.07, 1)}
        {isModernBath && renderModernBathFace(-0.07, -1)}

        {/* Brass / Chrome Handle */}
        <mesh position={[handleX, 3.4, 0.1]}>
          <sphereGeometry args={[0.1, 10, 10]} />
          <meshStandardMaterial
            color={isModernBath ? "#cbd5e1" : "#d4af37"}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[handleX, 3.4, -0.1]}>
          <sphereGeometry args={[0.1, 10, 10]} />
          <meshStandardMaterial
            color={isModernBath ? "#cbd5e1" : "#d4af37"}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
      </group>
    </group>
  );
}

export function WallTV({ position, rotation = [0, 0, 0], width = 3.8, luxury = false }) {
  if (luxury) {
    const marbleW = width + 1.4;
    const panelH = 7.6;
    const sideW = 1.4;
    const consoleW = marbleW + sideW * 1.4;

    return (
      <group position={position} rotation={rotation}>
        {/* Center White Marble Feature Backdrop */}
        <mesh castShadow receiveShadow position={[0, panelH / 2 + 0.8, 0.04]}>
          <boxGeometry args={[marbleW, panelH, 0.14]} />
          <meshStandardMaterial color="#f5f2ec" roughness={0.2} metalness={0.05} />
        </mesh>

        {/* Warm Recessed LED Cove Strips Flanking Marble Panel */}
        {[-marbleW / 2 - 0.04, marbleW / 2 + 0.04].map((lx, idx) => (
          <mesh key={`led-${idx}`} position={[lx, panelH / 2 + 0.8, 0.12]}>
            <boxGeometry args={[0.07, panelH, 0.06]} />
            <meshStandardMaterial
              color="#fff3d6"
              emissive="#ffcf70"
              emissiveIntensity={1.3}
            />
          </mesh>
        ))}
        {/* Top LED Strip */}
        <mesh position={[0, panelH + 0.84, 0.12]}>
          <boxGeometry args={[marbleW + sideW * 2, 0.07, 0.06]} />
          <meshStandardMaterial
            color="#fff3d6"
            emissive="#ffcf70"
            emissiveIntensity={1.1}
          />
        </mesh>

        {/* Left & Right Fluted/Paneled Beige-Wood Side Wings */}
        {[-marbleW / 2 - sideW / 2 - 0.08, marbleW / 2 + sideW / 2 + 0.08].map((sx, sideIdx) => (
          <group key={`wing-${sideIdx}`} position={[sx, panelH / 2 + 0.8, 0.02]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[sideW, panelH, 0.1]} />
              <meshStandardMaterial color="#d9ccb8" roughness={0.65} />
            </mesh>
            {[-0.4, 0, 0.4].map((gx, gIdx) => (
              <mesh key={`groove-${gIdx}`} position={[gx, 0, 0.06]}>
                <boxGeometry args={[0.06, panelH - 0.4, 0.04]} />
                <meshStandardMaterial color="#b59e80" roughness={0.5} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Gold Trim Frame around Marble Backdrop */}
        <mesh position={[0, panelH / 2 + 0.8, 0.12]}>
          <boxGeometry args={[marbleW - 0.15, 0.04, 0.02]} />
          <meshStandardMaterial color="#c8a96e" metalness={0.8} roughness={0.25} />
        </mesh>

        {/* Large Slim-Bezel Flatscreen TV */}
        <mesh castShadow position={[0, 4.4, 0.2]}>
          <boxGeometry args={[width + 0.6, 2.7, 0.12]} />
          <meshStandardMaterial color="#11141a" roughness={0.15} metalness={0.45} />
        </mesh>

        {/* Floating White Marble Media Console */}
        <mesh castShadow receiveShadow position={[0, 0.72, 0.58]}>
          <boxGeometry args={[consoleW, 0.95, 1.15]} />
          <meshStandardMaterial color="#f2efe9" roughness={0.22} />
        </mesh>
        {/* Console Drawer Seams */}
        {[-consoleW * 0.25, 0, consoleW * 0.25].map((dx, idx) => (
          <mesh key={`seam-${idx}`} position={[dx, 0.72, 1.16]}>
            <boxGeometry args={[0.03, 0.85, 0.02]} />
            <meshStandardMaterial color="#c8c2b8" />
          </mesh>
        ))}
        {/* Under-Console Warm LED Strip */}
        <mesh position={[0, 0.22, 0.55]}>
          <boxGeometry args={[consoleW - 0.4, 0.05, 0.9]} />
          <meshStandardMaterial
            color="#fff3d6"
            emissive="#ffcf70"
            emissiveIntensity={0.9}
          />
        </mesh>

        {/* Black Soundbar on Console */}
        <mesh castShadow position={[0, 1.28, 0.65]}>
          <boxGeometry args={[width * 0.65, 0.18, 0.26]} />
          <meshStandardMaterial color="#1b1e24" roughness={0.3} metalness={0.3} />
        </mesh>
      </group>
    );
  }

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

export function StaircaseDetails({ width, depth, doorOffset = 4.1, doorWidth = 7.0 }) {
  const flightSteps = 6;
  const landingW = 2.4;
  const startX = -width / 2 + landingW;
  const frameLeftX = doorOffset - doorWidth / 2;
  const flightLen = Math.max(4.5, frameLeftX - 0.1 - startX);
  const stepRun = flightLen / flightSteps;
  const midRise = 3.2;
  const topRise = 6.4;
  const stepRise1 = midRise / flightSteps;
  const stepRise2 = (topRise - midRise) / flightSteps;
  const flightD = 2.1;

  return (
    <group>
      {/* Flight 1: Climbs leftward (-X) along the south side up to the left landing */}
      {Array.from({ length: flightSteps }).map((_, i) => {
        const h = (i + 1) * stepRise1;
        const x = startX + flightLen - i * stepRun - stepRun / 2;
        return (
          <mesh key={`f1-${i}`} castShadow receiveShadow position={[x, h / 2, 1.25]}>
            <boxGeometry args={[stepRun + 0.04, h, flightD]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#b8b2aa" : "#aba49c"} roughness={0.75} />
          </mesh>
        );
      })}

      {/* Left-Side Turn Landing */}
      <mesh
        castShadow
        receiveShadow
        position={[-width / 2 + landingW / 2 + 0.2, midRise / 2, 0]}
      >
        <boxGeometry args={[landingW, midRise, depth - 1.2]} />
        <meshStandardMaterial color="#b3aca4" roughness={0.75} />
      </mesh>

      {/* Flight 2: Turns on the left and climbs rightward (+X) up toward the Hall */}
      {Array.from({ length: flightSteps }).map((_, i) => {
        const h = midRise + (i + 1) * stepRise2;
        const x = startX + i * stepRun + stepRun / 2;
        return (
          <mesh key={`f2-${i}`} castShadow receiveShadow position={[x, h / 2, -1.25]}>
            <boxGeometry args={[stepRun + 0.04, h, flightD]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#c2bcb4" : "#b5aea6"} roughness={0.75} />
          </mesh>
        );
      })}

      {/* Center Handrail between Flight 1 and Flight 2 */}
      <mesh
        castShadow
        position={[startX + flightLen / 2, midRise / 2 + 1.3, 0]}
        rotation={[0, 0, -Math.atan2(midRise, flightLen)]}
      >
        <boxGeometry args={[Math.hypot(flightLen, midRise), 0.12, 0.12]} />
        <meshStandardMaterial color="#2f3338" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh
        castShadow
        position={[startX + flightLen / 2, (midRise + topRise) / 2 + 1.3, -0.15]}
        rotation={[0, 0, Math.atan2(topRise - midRise, flightLen)]}
      >
        <boxGeometry args={[Math.hypot(flightLen, topRise - midRise), 0.12, 0.12]} />
        <meshStandardMaterial color="#2f3338" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Woven Entry Doormat */}
      <mesh receiveShadow position={[width * 0.2, 0.18, depth / 2 - 1.1]}>
        <boxGeometry args={[2.8, 0.08, 1.4]} />
        <meshStandardMaterial color="#7a5836" roughness={0.95} />
      </mesh>
    </group>
  );
}

export function KitchenDetails({ width, depth, cabinetColor = "#3c4045" }) {
  const counterH = 2.8;
  const counterD = 2.1;

  return (
    <group>
      {/* 1. North-East Prep Counter (clear of Dining-to-Kitchen door on the left) */}
      <mesh castShadow receiveShadow position={[2.2, counterH / 2, -depth / 2 + 1.3]}>
        <boxGeometry args={[width - 4.8, counterH, counterD]} />
        <meshStandardMaterial color={cabinetColor} roughness={0.5} />
      </mesh>
      <mesh receiveShadow position={[2.2, counterH + 0.08, -depth / 2 + 1.3]}>
        <boxGeometry args={[width - 4.7, 0.16, counterD + 0.1]} />
        <meshStandardMaterial color="#d4d7db" roughness={0.25} />
      </mesh>

      {/* 2. East Wall Cooking Counter (below East Window) */}
      <mesh castShadow receiveShadow position={[width / 2 - 1.1, counterH / 2, 0]}>
        <boxGeometry args={[2.0, counterH, depth - 5.2]} />
        <meshStandardMaterial color={cabinetColor} roughness={0.5} />
      </mesh>
      <mesh receiveShadow position={[width / 2 - 1.1, counterH + 0.08, 0]}>
        <boxGeometry args={[2.1, 0.16, depth - 5.1]} />
        <meshStandardMaterial color="#202326" roughness={0.2} />
      </mesh>

      {/* 4-Burner Induction Cooktop on East Counter */}
      <mesh position={[width / 2 - 1.1, counterH + 0.18, -0.5]}>
        <boxGeometry args={[1.4, 0.05, 2.4]} />
        <meshStandardMaterial color="#111315" roughness={0.15} metalness={0.3} />
      </mesh>
      {[
        [-0.3, -0.55],
        [0.3, -0.55],
        [-0.3, 0.55],
        [0.3, 0.55]
      ].map(([ox, oz], idx) => (
        <mesh
          key={`burner-${idx}`}
          position={[width / 2 - 1.1 + ox, counterH + 0.21, -0.5 + oz]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.16, 0.22, 18]} />
          <meshBasicMaterial color="#4b5563" />
        </mesh>
      ))}

      {/* 3. South Front Sink Counter (centered under South Window, clear of Washing Machine bay on SW) */}
      <mesh castShadow receiveShadow position={[1.3, counterH / 2, depth / 2 - 1.15]}>
        <boxGeometry args={[width - 3.0, counterH, counterD]} />
        <meshStandardMaterial color={cabinetColor} roughness={0.5} />
      </mesh>
      <mesh receiveShadow position={[1.3, counterH + 0.08, depth / 2 - 1.15]}>
        <boxGeometry args={[width - 2.9, 0.16, counterD + 0.1]} />
        <meshStandardMaterial color="#202326" roughness={0.2} />
      </mesh>

      {/* Double Stainless Sink + Swan-Neck Faucet (aligned under Front Window) */}
      <mesh position={[1.25, counterH + 0.17, depth / 2 - 1.15]}>
        <boxGeometry args={[2.2, 0.06, 1.35]} />
        <meshStandardMaterial color="#b4bcc4" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[1.25, counterH + 0.55, depth / 2 - 1.65]}>
        <cylinderGeometry args={[0.06, 0.06, 0.75, 8]} />
        <meshStandardMaterial color="#d1d5db" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh position={[1.25, counterH + 0.9, depth / 2 - 1.45]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.45, 8]} />
        <meshStandardMaterial color="#d1d5db" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Countertop Over Washing Machine Bay (SW Left Corner) */}
      <mesh receiveShadow position={[-width / 2 + 1.4, counterH + 0.08, depth / 2 - 1.15]}>
        <boxGeometry args={[2.6, 0.16, counterD + 0.1]} />
        <meshStandardMaterial color="#202326" roughness={0.2} />
      </mesh>

      {/* 4. West Wall Appliance Zone (Double-Door Fridge + Tall Microwave/Pantry Tower) */}
      {/* Double-Door Stainless Refrigerator */}
      <group position={[-width / 2 + 1.3, 0, 0.2]}>
        <mesh castShadow receiveShadow position={[0, 3.1, 0]}>
          <boxGeometry args={[2.2, 6.2, 2.8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.55} roughness={0.28} />
        </mesh>
        {/* Center Door Seam */}
        <mesh position={[1.11, 3.1, 0]}>
          <boxGeometry args={[0.03, 6.0, 0.05]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        {/* Vertical Handles */}
        <mesh position={[1.15, 3.2, -0.22]}>
          <boxGeometry args={[0.06, 2.4, 0.06]} />
          <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[1.15, 3.2, 0.22]}>
          <boxGeometry args={[0.06, 2.4, 0.06]} />
          <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Water/Ice Dispenser Panel */}
        <mesh position={[1.11, 3.5, -0.75]}>
          <boxGeometry args={[0.04, 1.0, 0.65]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} />
        </mesh>
      </group>

      {/* 5. Overhead Wall Cabinets (North-East & East Wall above Cooktop) */}
      <mesh castShadow receiveShadow position={[2.2, 7.6, -depth / 2 + 0.9]}>
        <boxGeometry args={[width - 4.8, 2.4, 1.3]} />
        <meshStandardMaterial color={cabinetColor} roughness={0.5} />
      </mesh>
      {/* East Upper Cabinets (flanking East Window) */}
      <mesh castShadow receiveShadow position={[width / 2 - 0.8, 7.6, -4.2]}>
        <boxGeometry args={[1.3, 2.4, 2.6]} />
        <meshStandardMaterial color={cabinetColor} roughness={0.5} />
      </mesh>
      <mesh castShadow receiveShadow position={[width / 2 - 0.8, 7.6, 4.2]}>
        <boxGeometry args={[1.3, 2.4, 2.6]} />
        <meshStandardMaterial color={cabinetColor} roughness={0.5} />
      </mesh>

      {/* Stainless & Glass Range Hood / Chimney above Cooktop */}
      <group position={[width / 2 - 1.1, 6.2, -0.5]}>
        <mesh castShadow position={[0, 1.6, 0.4]}>
          <boxGeometry args={[0.7, 2.6, 0.7]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh castShadow position={[0, 0.2, 0]}>
          <boxGeometry args={[1.8, 0.22, 2.5]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.65} roughness={0.2} />
        </mesh>
      </group>

      {/* Countertop Microwave on North-East Prep Counter */}
      <group position={[2.8, counterH + 0.62, -depth / 2 + 1.3]}>
        <mesh castShadow>
          <boxGeometry args={[1.5, 0.9, 1.1]} />
          <meshStandardMaterial color="#1f2937" roughness={0.3} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.56]}>
          <boxGeometry args={[1.0, 0.65, 0.04]} />
          <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.5} />
        </mesh>
      </group>

      {/* Wall-Mounted Water Purifier near South Sink */}
      <mesh castShadow position={[3.0, 4.8, depth / 2 - 0.45]}>
        <boxGeometry args={[0.9, 1.4, 0.6]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.25} />
      </mesh>
    </group>
  );
}

export function BathroomDetails({ width, depth, mirrorSide = "left", vanityWall = "side", exhaustSide = "north" }) {
  if (vanityWall === "north") {
    const vanityX = width / 2 - 1.8;
    const vanityZ = -depth / 2 + 0.8;
    const toiletX = -width / 2 + 4.4;

    return (
      <group>
        {/* Vanity Cabinet (Right side of 10' North wall, directly opposite entrance door) */}
        <mesh castShadow receiveShadow position={[vanityX, 1.3, vanityZ]}>
          <boxGeometry args={[2.6, 2.3, 1.4]} />
          <meshStandardMaterial color="#a68c6e" roughness={0.6} />
        </mesh>
        {/* Vanity Countertop */}
        <mesh position={[vanityX, 2.52, vanityZ]}>
          <boxGeometry args={[2.7, 0.16, 1.5]} />
          <meshStandardMaterial color="#f5f3ef" roughness={0.2} />
        </mesh>
        {/* Ceramic Wash Basin & Chrome Faucet */}
        <mesh castShadow position={[vanityX, 2.7, vanityZ + 0.08]}>
          <cylinderGeometry args={[0.55, 0.42, 0.24, 18]} />
          <meshStandardMaterial color="#ffffff" roughness={0.15} />
        </mesh>
        <mesh position={[vanityX, 2.9, vanityZ - 0.38]}>
          <cylinderGeometry args={[0.04, 0.04, 0.38, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[vanityX, 3.06, vanityZ - 0.22]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.34, 10]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Mirror (mounted on North wall directly facing the entrance door) */}
        <mesh position={[vanityX, 4.35, -depth / 2 + 0.25]}>
          <boxGeometry args={[2.2, 2.5, 0.08]} />
          <meshStandardMaterial color="#b8d0e0" metalness={0.8} roughness={0.1} />
        </mesh>

        {/* Vanity Soap Dispenser & Cup */}
        <mesh position={[vanityX - 0.9, 2.78, vanityZ - 0.1]}>
          <cylinderGeometry args={[0.1, 0.12, 0.35, 10]} />
          <meshStandardMaterial color="#d4af37" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[vanityX - 0.62, 2.74, vanityZ - 0.1]}>
          <cylinderGeometry args={[0.1, 0.09, 0.28, 10]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>

        {/* Walk-in Glass Shower Partition (Left / West end) */}
        <mesh position={[-width / 2 + 3.0, 3.6, -0.3]}>
          <boxGeometry args={[0.1, 6.8, depth - 0.8]} />
          <meshStandardMaterial color="#cce2ee" transparent opacity={0.32} roughness={0.1} />
        </mesh>

        {/* Rain Showerhead & Chrome Arm */}
        <group position={[-width / 2 + 1.4, 7.2, -depth / 2 + 0.8]}>
          <mesh position={[0, 0, -0.35]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.9, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.08, 0.08]}>
            <cylinderGeometry args={[0.42, 0.42, 0.08, 16]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.15} />
          </mesh>
        </group>

        {/* Toilet (Center-left) */}
        <group position={[toiletX, 0.15, -depth / 2 + 1.1]}>
          <mesh castShadow position={[0, 0.65, 0]}>
            <cylinderGeometry args={[0.55, 0.45, 1.3, 14]} />
            <meshStandardMaterial color="#ffffff" roughness={0.2} />
          </mesh>
          <mesh castShadow position={[0, 1.4, -0.45]}>
            <boxGeometry args={[1.1, 1.3, 0.5]} />
            <meshStandardMaterial color="#ffffff" roughness={0.2} />
          </mesh>
        </group>

        {/* Chrome Towel Rack & Folded Towel on East Wall */}
        <group position={[width / 2 - 0.25, 3.2, 0.3]} rotation={[0, Math.PI / 2, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 1.6, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh castShadow position={[0, -0.45, -0.04]}>
            <boxGeometry args={[1.1, 0.9, 0.14]} />
            <meshStandardMaterial color="#e6dfd5" roughness={0.9} />
          </mesh>
        </group>

        {/* Wall-Mounted Exhaust Fan for Air Ventilation */}
        <group
          position={
            exhaustSide === "left"
              ? [-width / 2 + 0.24, 7.6, 0]
              : exhaustSide === "right"
                ? [width / 2 - 0.24, 7.6, 0]
                : [width / 2 - 1.2, 7.6, -depth / 2 + 0.24]
          }
          rotation={
            exhaustSide === "left"
              ? [0, Math.PI / 2, 0]
              : exhaustSide === "right"
                ? [0, -Math.PI / 2, 0]
                : [0, 0, 0]
          }
        >
          <mesh>
            <boxGeometry args={[0.9, 0.9, 0.12]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.34, 0.34, 0.06, 16]} />
            <meshStandardMaterial color="#475569" roughness={0.5} />
          </mesh>
        </group>
      </group>
    );
  }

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

      {/* Rain Showerhead & Chrome Arm */}
      <group position={[0, 7.2, -depth / 2 + 0.8]}>
        <mesh position={[0, 0, -0.35]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.9, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.08, 0.08]}>
          <cylinderGeometry args={[0.42, 0.42, 0.08, 16]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.15} />
        </mesh>
      </group>

      {/* Chrome Towel Rack & Folded Towel */}
      <group position={[toiletX, 3.2, depth / 2 - 0.3]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 1.6, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh castShadow position={[0, -0.45, -0.04]}>
          <boxGeometry args={[1.1, 0.9, 0.14]} />
          <meshStandardMaterial color="#e6dfd5" roughness={0.9} />
        </mesh>
      </group>

      {/* Vanity Soap Dispenser & Cup */}
      <mesh position={[vanityX, 2.78, -0.4]}>
        <cylinderGeometry args={[0.1, 0.12, 0.35, 10]} />
        <meshStandardMaterial color="#d4af37" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[vanityX, 2.74, -0.7]}>
        <cylinderGeometry args={[0.1, 0.09, 0.28, 10]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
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

      {/* Wall-Mounted Exhaust Fan for Air Ventilation */}
      <group position={[width / 2 - 1.2, 7.6, -depth / 2 + 0.24]}>
        <mesh>
          <boxGeometry args={[0.9, 0.9, 0.12]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.34, 0.34, 0.06, 16]} />
          <meshStandardMaterial color="#475569" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

function ChesterfieldSofa({ position = [0, 0, 0], rotation = [0, 0, 0], w = 3.6, d = 1.9 }) {
  const upholstery = "#9e7b5f";
  const tuftColor = "#7a5b42";
  const gold = "#d4af37";

  return (
    <group position={position} rotation={rotation}>
      {/* Turned Wood Legs with Gold Ferrules */}
      {[
        [-w / 2 + 0.25, 0.18, -d / 2 + 0.25],
        [w / 2 - 0.25, 0.18, -d / 2 + 0.25],
        [-w / 2 + 0.25, 0.18, d / 2 - 0.25],
        [w / 2 - 0.25, 0.18, d / 2 - 0.25]
      ].map(([lx, ly, lz], idx) => (
        <mesh key={`cleg-${idx}`} castShadow position={[lx, ly, lz]}>
          <cylinderGeometry args={[0.08, 0.05, 0.36, 10]} />
          <meshStandardMaterial color="#3b2a1e" roughness={0.5} />
        </mesh>
      ))}

      {/* Base Frame + Gold Trim */}
      <mesh castShadow receiveShadow position={[0, 0.52, 0]}>
        <boxGeometry args={[w - 0.1, 0.36, d - 0.1]} />
        <meshStandardMaterial color={upholstery} roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.36, d / 2 - 0.04]}>
        <boxGeometry args={[w - 0.12, 0.05, 0.04]} />
        <meshStandardMaterial color={gold} metalness={0.85} roughness={0.2} />
      </mesh>

      {/* Two Plush Seat Cushions */}
      {[-w * 0.18, w * 0.18].map((cx, idx) => (
        <mesh key={`cseat-${idx}`} castShadow receiveShadow position={[cx, 0.88, 0.1]}>
          <boxGeometry args={[w * 0.35, 0.38, d - 0.65]} />
          <meshStandardMaterial color="#b39074" roughness={0.8} />
        </mesh>
      ))}

      {/* Signature Even-Height Rolled Backrest */}
      <mesh castShadow receiveShadow position={[0, 1.32, -d / 2 + 0.28]}>
        <boxGeometry args={[w - 0.4, 1.25, 0.46]} />
        <meshStandardMaterial color={upholstery} roughness={0.75} />
      </mesh>
      <mesh castShadow position={[0, 1.92, -d / 2 + 0.28]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.24, 0.24, w - 0.2, 14]} />
        <meshStandardMaterial color={upholstery} roughness={0.75} />
      </mesh>

      {/* Rolled Chesterfield Armrests (same height as backrest) */}
      {[-w / 2 + 0.28, w / 2 - 0.28].map((ax, idx) => (
        <group key={`carm-${idx}`} position={[ax, 0, 0]}>
          <mesh castShadow receiveShadow position={[0, 1.25, 0]}>
            <boxGeometry args={[0.48, 1.2, d - 0.1]} />
            <meshStandardMaterial color={upholstery} roughness={0.75} />
          </mesh>
          <mesh castShadow position={[0, 1.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.26, 0.26, d - 0.08, 14]} />
            <meshStandardMaterial color={upholstery} roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Deep Tufted Buttons across Backrest */}
      {[-1.0, -0.5, 0, 0.5, 1.0].map((bx, idx) => (
        <React.Fragment key={`tuft-${idx}`}>
          <mesh position={[bx, 1.48, -d / 2 + 0.52]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial color={tuftColor} roughness={0.6} />
          </mesh>
          <mesh position={[bx + (idx % 2 === 0 ? 0.18 : -0.18), 1.18, -d / 2 + 0.52]}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshStandardMaterial color={tuftColor} roughness={0.6} />
          </mesh>
        </React.Fragment>
      ))}
    </group>
  );
}

export function BalconyDetails({ width, depth }) {
  const winW = Math.max(2.4, width - 0.9);
  const sofaW = Math.min(3.8, width - 0.7);
  return (
    <group>
      {/* Safety Grille Bars across Closed Balcony North Window */}
      <group position={[0, 5.7, -depth / 2 + 0.12]}>
        {[-1.6, 0, 1.6].map((y, idx) => (
          <mesh key={`bgrille-h-${idx}`} position={[0, y, 0]}>
            <boxGeometry args={[winW, 0.06, 0.08]} />
            <meshStandardMaterial color="#272b30" metalness={0.7} roughness={0.3} />
          </mesh>
        ))}
        {[-winW * 0.3, 0, winW * 0.3].map((x, idx) => (
          <mesh key={`bgrille-v-${idx}`} position={[x, 0, 0]}>
            <boxGeometry args={[0.06, 4.9, 0.08]} />
            <meshStandardMaterial color="#272b30" metalness={0.7} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Balcony Corner Plants */}
      <PottedPlant position={[-width / 2 + 0.7, 0.15, -depth / 2 + 0.8]} scale={1.1} />
      <PottedPlant position={[width / 2 - 0.7, 0.15, -depth / 2 + 0.8]} scale={0.95} />

      {/* Luxe Grace Chesterfield Luxo Sofa + Gold-Framed Marble Side Table */}
      <group position={[0, 0.15, 0.1]}>
        <ChesterfieldSofa position={[0, 0, -0.55]} w={sofaW} d={1.85} />
        <group position={[width * 0.28, 0, 0.95]}>
          <mesh castShadow position={[0, 1.15, 0]}>
            <cylinderGeometry args={[0.45, 0.45, 0.08, 16]} />
            <meshStandardMaterial color="#f5f2ec" roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <cylinderGeometry args={[0.06, 0.08, 1.14, 10]} />
            <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function SecurityOverlay() {
  const cameras = [
    { pos: [1.2, 9.2, 25.4], rot: [0.45, 0.25, 0] }, // Front Left Porch
    { pos: [18.2, 9.2, 25.4], rot: [0.45, -0.3, 0] }, // Front Right Gate
    { pos: [-7.5, 19.2, -16.8], rot: [0.5, 0.4, 0] }, // Master Balcony
    { pos: [18.5, 19.2, -16.8], rot: [0.5, -0.4, 0] } // Bed 2 Balcony
  ];

  return (
    <group>
      {/* CCTV Cameras + Coverage FOV Cones */}
      {cameras.map((cam, idx) => (
        <group key={`cctv-${idx}`} position={cam.pos} rotation={cam.rot}>
          <mesh castShadow>
            <boxGeometry args={[0.36, 0.28, 0.65]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.36]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.12, 12]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
          {/* Semi-transparent FOV Cone */}
          <mesh position={[0, 0, 4.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[2.8, 8.0, 16, 1, true]} />
            <meshBasicMaterial color="#22c55e" transparent opacity={0.14} side={2} depthWrite={false} />
          </mesh>
        </group>
      ))}

      {/* Smart Video Doorbell at Main Hall Entrance */}
      <group position={[3.6, 14.5, 15.75]}>
        <mesh>
          <boxGeometry args={[0.24, 0.55, 0.1]} />
          <meshStandardMaterial color="#111827" roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.12, 0.06]}>
          <cylinderGeometry args={[0.06, 0.06, 0.03, 12]} rotation={[Math.PI / 2, 0, 0]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.6} />
        </mesh>
      </group>

      {/* Staircase Step-Edge Motion Lights */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={`step-led-${i}`} position={[-4.5 + i * 1.4, 10.6 + i * 0.52, 19.75]}>
          <boxGeometry args={[0.9, 0.06, 0.08]} />
          <meshStandardMaterial color="#fff3d6" emissive="#ffcf70" emissiveIntensity={1.8} />
        </mesh>
      ))}
    </group>
  );
}

export function DummyHuman({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  // ~5'8" (5.7 ft) human scale reference figure
  const skin = "#e0b694";
  const shirt = "#3b82f6";
  const pants = "#1e293b";

  return (
    <group position={position} rotation={rotation}>
      {/* Left & Right Legs + Shoes */}
      {[-0.22, 0.22].map((lx, idx) => (
        <group key={`leg-${idx}`} position={[lx, 0, 0]}>
          <mesh castShadow position={[0, 0.12, 0.08]}>
            <boxGeometry args={[0.26, 0.24, 0.45]} />
            <meshStandardMaterial color="#111827" roughness={0.6} />
          </mesh>
          <mesh castShadow position={[0, 1.5, 0]}>
            <cylinderGeometry args={[0.16, 0.13, 2.55, 12]} />
            <meshStandardMaterial color={pants} roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Torso */}
      <mesh castShadow position={[0, 3.65, 0]}>
        <boxGeometry args={[0.95, 1.75, 0.5]} />
        <meshStandardMaterial color={shirt} roughness={0.7} />
      </mesh>

      {/* Left & Right Arms */}
      {[-0.62, 0.62].map((ax, idx) => (
        <mesh key={`arm-${idx}`} castShadow position={[ax, 3.55, 0]}>
          <cylinderGeometry args={[0.12, 0.1, 1.65, 10]} />
          <meshStandardMaterial color={shirt} roughness={0.7} />
        </mesh>
      ))}

      {/* Neck & Head */}
      <mesh castShadow position={[0, 4.65, 0]}>
        <cylinderGeometry args={[0.14, 0.15, 0.25, 10]} />
        <meshStandardMaterial color={skin} roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0, 5.15, 0]}>
        <sphereGeometry args={[0.38, 16, 16]} />
        <meshStandardMaterial color={skin} roughness={0.6} />
      </mesh>
      {/* Hair */}
      <mesh position={[0, 5.32, -0.04]}>
        <sphereGeometry args={[0.39, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color="#1f2937" roughness={0.8} />
      </mesh>
    </group>
  );
}

export function FalseCeiling({ width, depth, wallHeight, isLightOn = true, isNight = false }) {
  const y = wallHeight - 0.25;
  const border = Math.min(1.2, width * 0.18, depth * 0.18);
  const innerW = Math.max(1, width - border * 2);
  const innerD = Math.max(1, depth - border * 2);
  const ceilingColor = "#f5f1ea";
  const ledIntensity = isLightOn ? (isNight ? 2.2 : 1.4) : 0;
  const ledColor = isLightOn ? "#fff3d6" : "#52525b";

  return (
    <group position={[0, y, 0]}>
      {/* Perimeter Tray False Ceiling (keeps center open for cutaway visibility) */}
      <mesh receiveShadow position={[0, 0, -depth / 2 + border / 2]}>
        <boxGeometry args={[width, 0.22, border]} />
        <meshStandardMaterial color={ceilingColor} roughness={0.6} />
      </mesh>
      <mesh receiveShadow position={[0, 0, depth / 2 - border / 2]}>
        <boxGeometry args={[width, 0.22, border]} />
        <meshStandardMaterial color={ceilingColor} roughness={0.6} />
      </mesh>
      <mesh receiveShadow position={[-width / 2 + border / 2, 0, 0]}>
        <boxGeometry args={[border, 0.22, innerD]} />
        <meshStandardMaterial color={ceilingColor} roughness={0.6} />
      </mesh>
      <mesh receiveShadow position={[width / 2 - border / 2, 0, 0]}>
        <boxGeometry args={[border, 0.22, innerD]} />
        <meshStandardMaterial color={ceilingColor} roughness={0.6} />
      </mesh>

      {/* Warm LED Profile Light Strips along Inner Cove Edge */}
      <mesh position={[0, -0.06, -innerD / 2]}>
        <boxGeometry args={[innerW, 0.08, 0.08]} />
        <meshStandardMaterial color={ledColor} emissive="#ffcf70" emissiveIntensity={ledIntensity} />
      </mesh>
      <mesh position={[0, -0.06, innerD / 2]}>
        <boxGeometry args={[innerW, 0.08, 0.08]} />
        <meshStandardMaterial color={ledColor} emissive="#ffcf70" emissiveIntensity={ledIntensity} />
      </mesh>
      <mesh position={[-innerW / 2, -0.06, 0]}>
        <boxGeometry args={[0.08, 0.08, innerD]} />
        <meshStandardMaterial color={ledColor} emissive="#ffcf70" emissiveIntensity={ledIntensity} />
      </mesh>
      <mesh position={[innerW / 2, -0.06, 0]}>
        <boxGeometry args={[0.08, 0.08, innerD]} />
        <meshStandardMaterial color={ledColor} emissive="#ffcf70" emissiveIntensity={ledIntensity} />
      </mesh>

      {/* Recessed Corner Downlights */}
      {[
        [-width / 2 + border * 0.5, -depth / 2 + border * 0.5],
        [width / 2 - border * 0.5, -depth / 2 + border * 0.5],
        [-width / 2 + border * 0.5, depth / 2 - border * 0.5],
        [width / 2 - border * 0.5, depth / 2 - border * 0.5]
      ].map(([lx, lz], idx) => (
        <mesh key={`spot-${idx}`} position={[lx, -0.12, lz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.04, 12]} />
          <meshStandardMaterial color={ledColor} emissive="#ffd580" emissiveIntensity={ledIntensity} />
        </mesh>
      ))}

      {/* Active Warm Room Point Light in Night Mode */}
      {isLightOn && isNight && (
        <pointLight position={[0, -1.2, 0]} color="#ffd580" intensity={16} distance={18} decay={2} />
      )}
    </group>
  );
}

function ElectricalPlate({
  position,
  rotation = [0, 0, 0],
  type = "outlet",
  isLightOn = true,
  onToggleLight
}) {
  const isSwitch = type === "switch";
  const plateW = isSwitch ? 0.55 : 0.42;
  const plateH = isSwitch ? 0.38 : 0.34;

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={
        isSwitch && onToggleLight
          ? (e) => {
              e.stopPropagation();
              onToggleLight();
            }
          : undefined
      }
      onPointerOver={
        isSwitch && onToggleLight
          ? (e) => {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
            }
          : undefined
      }
      onPointerOut={
        isSwitch && onToggleLight
          ? () => {
              document.body.style.cursor = "auto";
            }
          : undefined
      }
    >
      {/* Faceplate */}
      <mesh>
        <boxGeometry args={[plateW, plateH, 0.05]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
      {isSwitch ? (
        <>
          {/* 3 Rocker Switches */}
          {[-0.14, 0, 0.14].map((sx, idx) => (
            <mesh key={idx} position={[sx, 0, 0.03]}>
              <boxGeometry args={[0.08, 0.18, 0.03]} />
              <meshStandardMaterial color={isLightOn ? "#cbd5e1" : "#64748b"} roughness={0.4} />
            </mesh>
          ))}
          {/* Indicator LED (Green when ON, Red/Dim when OFF) */}
          <mesh position={[0.21, 0.11, 0.03]}>
            <boxGeometry args={[0.04, 0.04, 0.02]} />
            <meshStandardMaterial
              color={isLightOn ? "#22c55e" : "#ef4444"}
              emissive={isLightOn ? "#22c55e" : "#ef4444"}
              emissiveIntensity={isLightOn ? 1.5 : 0.5}
            />
          </mesh>
        </>
      ) : (
        <>
          {/* Socket & Switch */}
          <mesh position={[-0.08, 0, 0.03]}>
            <boxGeometry args={[0.14, 0.16, 0.02]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
          <mesh position={[0.1, 0, 0.03]}>
            <boxGeometry args={[0.08, 0.16, 0.03]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
          </mesh>
        </>
      )}
    </group>
  );
}

export function RoomElectrical({ roomKey, width, depth, isLightOn = true, onToggleLight }) {
  const wallIn = 0.24;
  const handleToggle = onToggleLight ? () => onToggleLight(roomKey) : undefined;

  switch (roomKey) {
    case "hall":
      return (
        <group>
          <ElectricalPlate
            type="switch"
            isLightOn={isLightOn}
            onToggleLight={handleToggle}
            position={[width / 2 - 2.2, 4.2, depth / 2 - wallIn]}
            rotation={[0, Math.PI, 0]}
          />
          <ElectricalPlate type="outlet" position={[-2.0, 2.2, -depth / 2 + wallIn]} />
          <ElectricalPlate
            type="outlet"
            position={[-width / 2 + wallIn, 1.6, 5.5]}
            rotation={[0, Math.PI / 2, 0]}
          />
        </group>
      );
    case "dining":
      return (
        <group>
          <ElectricalPlate
            type="switch"
            isLightOn={isLightOn}
            onToggleLight={handleToggle}
            position={[width / 2 - wallIn, 4.2, 3.0]}
            rotation={[0, -Math.PI / 2, 0]}
          />
          <ElectricalPlate type="outlet" position={[0, 1.6, -depth / 2 + wallIn]} />
        </group>
      );
    case "kitchen":
      return (
        <group>
          <ElectricalPlate
            type="switch"
            isLightOn={isLightOn}
            onToggleLight={handleToggle}
            position={[-width / 2 + 0.5, 4.2, -depth / 2 + wallIn]}
          />
          <ElectricalPlate
            type="outlet"
            position={[-width / 2 + wallIn, 2.4, 0.2]}
            rotation={[0, Math.PI / 2, 0]}
          />
          <ElectricalPlate
            type="outlet"
            position={[width / 2 - wallIn, 3.6, -2.5]}
            rotation={[0, -Math.PI / 2, 0]}
          />
          <ElectricalPlate
            type="outlet"
            position={[-1.5, 3.8, depth / 2 - wallIn]}
            rotation={[0, Math.PI, 0]}
          />
          <ElectricalPlate
            type="outlet"
            position={[-width / 2 + 1.4, 3.2, depth / 2 - wallIn]}
            rotation={[0, Math.PI, 0]}
          />
        </group>
      );
    case "masterBedroom":
      return (
        <group>
          <ElectricalPlate
            type="switch"
            isLightOn={isLightOn}
            onToggleLight={handleToggle}
            position={[width / 2 - 0.6, 4.2, depth / 2 - wallIn]}
            rotation={[0, Math.PI, 0]}
          />
          <ElectricalPlate
            type="outlet"
            position={[-width / 2 + wallIn, 2.2, -3.5]}
            rotation={[0, Math.PI / 2, 0]}
          />
          <ElectricalPlate
            type="outlet"
            position={[-width / 2 + wallIn, 2.2, 3.5]}
            rotation={[0, Math.PI / 2, 0]}
          />
          <ElectricalPlate
            type="outlet"
            position={[width / 2 - wallIn, 2.5, 0]}
            rotation={[0, -Math.PI / 2, 0]}
          />
        </group>
      );
    case "bedroom2":
      return (
        <group>
          <ElectricalPlate
            type="switch"
            isLightOn={isLightOn}
            onToggleLight={handleToggle}
            position={[-width / 2 + wallIn, 4.2, 3.2]}
            rotation={[0, Math.PI / 2, 0]}
          />
          <ElectricalPlate
            type="outlet"
            position={[width / 2 - wallIn, 2.2, -3.5]}
            rotation={[0, -Math.PI / 2, 0]}
          />
          <ElectricalPlate
            type="outlet"
            position={[width / 2 - wallIn, 2.2, 3.5]}
            rotation={[0, -Math.PI / 2, 0]}
          />
          <ElectricalPlate
            type="outlet"
            position={[-width / 2 + wallIn, 2.5, 0]}
            rotation={[0, Math.PI / 2, 0]}
          />
        </group>
      );
    case "masterBath":
    case "bed2Bath":
      return (
        <group>
          <ElectricalPlate
            type="switch"
            isLightOn={isLightOn}
            onToggleLight={handleToggle}
            position={[0, 4.2, depth / 2 - wallIn]}
            rotation={[0, Math.PI, 0]}
          />
          <ElectricalPlate
            type="outlet"
            position={[
              roomKey === "masterBath" ? -width / 2 + wallIn : width / 2 - wallIn,
              3.4,
              1.9
            ]}
            rotation={[0, roomKey === "masterBath" ? Math.PI / 2 : -Math.PI / 2, 0]}
          />
        </group>
      );
    case "staircase":
      return (
        <group>
          <ElectricalPlate
            type="switch"
            isLightOn={isLightOn}
            onToggleLight={handleToggle}
            position={[width / 2 - 0.6, 4.2, -depth / 2 + wallIn]}
          />
        </group>
      );
    default:
      return null;
  }
}

export function Curtains({ position, rotation = [0, 0, 0], span = 8, height = 8.4, color = "#d8cfc2" }) {
  const panelW = 1.4;
  return (
    <group position={position} rotation={rotation}>
      {/* Curtain Rod */}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0, height / 2 + 0.15, 0]}>
        <cylinderGeometry args={[0.05, 0.05, span + 1.2, 10]} />
        <meshStandardMaterial color="#3c4045" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Left & Right Pleated Curtain Panels */}
      {[-span / 2 - 0.25, span / 2 + 0.25].map((cx, idx) => (
        <mesh key={`curt-${idx}`} castShadow position={[cx, 0, 0]}>
          <boxGeometry args={[panelW, height, 0.22]} />
          <meshStandardMaterial color={color} roughness={0.92} />
        </mesh>
      ))}
    </group>
  );
}

export function WallArt({ position, rotation = [0, 0, 0], width = 2.6, height = 1.8, accent = "#b89f82" }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow>
        <boxGeometry args={[width, height, 0.08]} />
        <meshStandardMaterial color="#3c3228" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[width - 0.24, height - 0.24, 0.03]} />
        <meshStandardMaterial color="#f5f2eb" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.07]}>
        <boxGeometry args={[width * 0.55, height * 0.5, 0.02]} />
        <meshStandardMaterial color={accent} roughness={0.6} />
      </mesh>
    </group>
  );
}

function Chandelier({ position, isLightOn = true, isNight = false }) {
  const glow = isLightOn ? (isNight ? 2.2 : 1.3) : 0;
  return (
    <group position={position}>
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 1.6, 8]} />
        <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.1, 0.06, 10, 28]} />
        <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 1.1, -0.05, Math.sin(a) * 1.1]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshStandardMaterial
              color={isLightOn ? "#fff7e6" : "#64748b"}
              emissive="#ffcf70"
              emissiveIntensity={glow}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function CeilingFan({ position, isLightOn = true, isNight = false }) {
  const bladesRef = useRef(null);
  useFrame((_, delta) => {
    if (bladesRef.current && isLightOn) {
      bladesRef.current.rotation.y += delta * 2.8;
    }
  });
  const glow = isLightOn ? (isNight ? 1.8 : 1.0) : 0;

  return (
    <group position={position}>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 1.1, 8]} />
        <meshStandardMaterial color="#4b5563" metalness={0.6} roughness={0.3} />
      </mesh>
      <group ref={bladesRef}>
        <mesh>
          <cylinderGeometry args={[0.35, 0.35, 0.22, 16]} />
          <meshStandardMaterial color="#d4af37" metalness={0.75} roughness={0.25} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
            <mesh castShadow position={[1.1, 0, 0]}>
              <boxGeometry args={[1.8, 0.05, 0.34]} />
              <meshStandardMaterial color="#7a5338" roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>
      <mesh position={[0, -0.15, 0]}>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshStandardMaterial
          color={isLightOn ? "#fff7e6" : "#64748b"}
          emissive="#ffcf70"
          emissiveIntensity={glow}
        />
      </mesh>
    </group>
  );
}

function PendantLight({ position, isLightOn = true, isNight = false }) {
  const glow = isLightOn ? (isNight ? 2.0 : 1.2) : 0;
  return (
    <group position={position}>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.8, 8]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      <mesh castShadow>
        <coneGeometry args={[0.38, 0.45, 16, 1, true]} />
        <meshStandardMaterial color="#25282c" metalness={0.5} roughness={0.35} side={2} />
      </mesh>
      <mesh position={[0, -0.1, 0]}>
        <sphereGeometry args={[0.12, 10, 10]} />
        <meshStandardMaterial
          color={isLightOn ? "#fff7e6" : "#64748b"}
          emissive="#ffcf70"
          emissiveIntensity={glow}
        />
      </mesh>
    </group>
  );
}

export function RoomCeilingFixtures({ roomKey, wallHeight, isLightOn = true, isNight = false }) {
  const y = wallHeight - 1.2;
  switch (roomKey) {
    case "hall":
      return (
        <group>
          <Chandelier position={[-1.5, y, 2.0]} isLightOn={isLightOn} isNight={isNight} />
          <CeilingFan position={[-1.5, y, -4.5]} isLightOn={isLightOn} isNight={isNight} />
          <CeilingFan position={[-1.5, y, 8.2]} isLightOn={isLightOn} isNight={isNight} />
        </group>
      );
    case "dining":
      return (
        <group>
          <Chandelier position={[0, y, 1.8]} isLightOn={isLightOn} isNight={isNight} />
          <CeilingFan position={[0, y, -2.2]} isLightOn={isLightOn} isNight={isNight} />
        </group>
      );
    case "masterBedroom":
    case "bedroom2":
      return <CeilingFan position={[0, y, 0]} isLightOn={isLightOn} isNight={isNight} />;
    case "kitchen":
      return (
        <group>
          <PendantLight position={[1.2, y, -4.2]} isLightOn={isLightOn} isNight={isNight} />
          <PendantLight position={[1.2, y, 2.2]} isLightOn={isLightOn} isNight={isNight} />
          <CeilingFan position={[-0.6, y, -1.0]} isLightOn={isLightOn} isNight={isNight} />
        </group>
      );
    default:
      return null;
  }
}

export function SplitAC({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow>
        <boxGeometry args={[2.8, 0.85, 0.65]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.25} />
      </mesh>
      {/* Air Vent Louver */}
      <mesh position={[0, -0.28, 0.28]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[2.5, 0.12, 0.1]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>
      {/* Digital Temp Display */}
      <mesh position={[0.95, 0, 0.33]}>
        <boxGeometry args={[0.32, 0.18, 0.02]} />
        <meshStandardMaterial color="#0f172a" emissive="#38bdf8" emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

export function PoojaNiche({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Wood Frame */}
      <mesh castShadow receiveShadow position={[0, 3.2, 0]}>
        <boxGeometry args={[2.6, 6.4, 0.7]} />
        <meshStandardMaterial color="#6e472b" roughness={0.55} />
      </mesh>
      {/* Backlit Inner Panel */}
      <mesh position={[0, 3.6, 0.28]}>
        <boxGeometry args={[2.1, 4.4, 0.1]} />
        <meshStandardMaterial color="#fff3d6" emissive="#ffcf70" emissiveIntensity={0.85} />
      </mesh>
      {/* Altar Shelf */}
      <mesh castShadow position={[0, 2.2, 0.45]}>
        <boxGeometry args={[2.3, 0.18, 0.6]} />
        <meshStandardMaterial color="#8f6a4a" roughness={0.5} />
      </mesh>
      {/* Brass Bell / Lamp */}
      <mesh position={[0, 2.5, 0.5]}>
        <cylinderGeometry args={[0.12, 0.18, 0.4, 12]} />
        <meshStandardMaterial color="#d4af37" metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function CompassRose({ position = [-12, 0.3, 32] }) {
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.6, 2.9, 36]} />
        <meshBasicMaterial color="#93c5fd" side={2} />
      </mesh>
      <Line points={[[0, 0.05, -2.5], [0, 0.05, 2.5]]} color="#ef4444" lineWidth={2} />
      <Line points={[[-2.5, 0.05, 0], [2.5, 0.05, 0]]} color="#cbd5e1" lineWidth={2} />
      <Text position={[0, 0.1, -3.5]} rotation={[-Math.PI / 2, 0, 0]} fontSize={1.1} color="#ef4444" anchorX="center" anchorY="middle">
        N
      </Text>
      <Text position={[0, 0.1, 3.5]} rotation={[-Math.PI / 2, 0, 0]} fontSize={1.0} color="#e2e8f0" anchorX="center" anchorY="middle">
        S
      </Text>
      <Text position={[3.5, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={1.0} color="#e2e8f0" anchorX="center" anchorY="middle">
        E
      </Text>
      <Text position={[-3.5, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={1.0} color="#e2e8f0" anchorX="center" anchorY="middle">
        W
      </Text>
    </group>
  );
}

export function MepOverlay() {
  // Coordinates relative to First Floor (y = 0..10)
  const coldWaterLines = [
    // Main riser up the spine wall (x = 8) to Master Bath, Bed 2 Bath, and Kitchen
    [[8, 0.6, -21], [8, 0.6, 23.5], [14.7, 0.6, 23.5]],
    [[8, 0.6, 23.5], [9.5, 0.6, 23.5]], // Washing Machine
    [[8, 0.6, -19], [1.5, 0.6, -19]], // Master Bath
    [[8, 0.6, -19], [12.5, 0.6, -19]] // Bed 2 Bath
  ];
  const hotWaterLines = [
    [[2.5, 3.8, -21.2], [2.5, 1.2, -19], [-2.0, 1.2, -19]], // Master Bath Geyser
    [[11.5, 3.8, -21.2], [11.5, 1.2, -19], [14.0, 1.2, -19]] // Bed 2 Bath Geyser
  ];
  const electricalConduits = [
    // Hall switchboard -> ceiling & AC
    [[5.8, 4.2, 15.2], [5.8, 9.6, 15.2], [-1.5, 9.6, 7.5]],
    [[-1.5, 9.6, 7.5], [-7.5, 8.2, -2.2]], // Hall AC
    // Master Bedroom switchboard -> fan & AC
    [[7.4, 4.2, -5.8], [7.4, 9.6, -5.8], [0, 9.6, -11]],
    [[0, 9.6, -11], [7.4, 8.2, -14.2]],
    // Bedroom 2 switchboard -> fan & AC
    [[8.3, 4.2, -5.3], [8.3, 9.6, -5.3], [13.5, 9.6, -8.5]],
    // Kitchen switchboard -> pendants & appliances
    [[8.5, 4.2, 9.8], [8.5, 9.6, 9.8], [14.7, 9.6, 16.5]]
  ];

  return (
    <group>
      {coldWaterLines.map((pts, i) => (
        <Line key={`cw-${i}`} points={pts} color="#38bdf8" lineWidth={3} />
      ))}
      {hotWaterLines.map((pts, i) => (
        <Line key={`hw-${i}`} points={pts} color="#fb923c" lineWidth={3} />
      ))}
      {electricalConduits.map((pts, i) => (
        <Line key={`el-${i}`} points={pts} color="#facc15" lineWidth={2.5} dashed dashSize={0.6} gapSize={0.3} />
      ))}
    </group>
  );
}
