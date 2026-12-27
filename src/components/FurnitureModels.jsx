import React, { Component, Suspense } from "react";
import { useGLTF } from "@react-three/drei";

class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function GltfModel({ url, w, d }) {
  const { scene } = useGLTF(url);
  const cloned = React.useMemo(() => scene.clone(), [scene]);
  return <primitive object={cloned} scale={[w / 4, 1, d / 4]} />;
}

function Nightstand({ position }) {
  return (
    <group position={position}>
      {/* Stand */}
      <mesh castShadow receiveShadow position={[0, 0.75, 0]}>
        <boxGeometry args={[1.2, 1.5, 1.2]} />
        <meshStandardMaterial color="#7b5a42" roughness={0.6} />
      </mesh>
      {/* Lamp Base */}
      <mesh castShadow position={[0, 1.65, 0]}>
        <cylinderGeometry args={[0.16, 0.22, 0.3, 12]} />
        <meshStandardMaterial color="#c4a47c" roughness={0.4} />
      </mesh>
      {/* Lamp Shade with Warm Glow */}
      <mesh castShadow position={[0, 2.05, 0]}>
        <cylinderGeometry args={[0.28, 0.38, 0.55, 16]} />
        <meshStandardMaterial
          color="#fff4e0"
          emissive="#ffcf87"
          emissiveIntensity={0.45}
          roughness={0.6}
        />
      </mesh>
    </group>
  );
}

function BedModel({ w, d, hasNightstands, hasRug }) {
  const frameH = 0.45;
  const mattressH = 0.45;
  const headboardH = 2.2;

  return (
    <group>
      {/* Area Rug */}
      {hasRug && (
        <mesh receiveShadow position={[0, 0.02, 0.8]}>
          <boxGeometry args={[w + 2.4, 0.04, d + 2.2]} />
          <meshStandardMaterial color="#cfc5b8" roughness={0.95} />
        </mesh>
      )}

      {/* Bed Frame */}
      <mesh castShadow receiveShadow position={[0, frameH / 2, 0]}>
        <boxGeometry args={[w, frameH, d]} />
        <meshStandardMaterial color="#6e4f3a" roughness={0.6} />
      </mesh>

      {/* Headboard */}
      <mesh castShadow receiveShadow position={[0, headboardH / 2, -d / 2 + 0.15]}>
        <boxGeometry args={[w + 0.3, headboardH, 0.32]} />
        <meshStandardMaterial color="#8f7864" roughness={0.7} />
      </mesh>

      {/* Mattress */}
      <mesh castShadow receiveShadow position={[0, frameH + mattressH / 2, 0.1]}>
        <boxGeometry args={[w - 0.3, mattressH, d - 0.45]} />
        <meshStandardMaterial color="#f5f1ea" roughness={0.8} />
      </mesh>

      {/* Blanket / Duvet */}
      <mesh castShadow receiveShadow position={[0, frameH + mattressH + 0.06, d * 0.16]}>
        <boxGeometry args={[w - 0.25, 0.16, d * 0.58]} />
        <meshStandardMaterial color="#b8aa92" roughness={0.85} />
      </mesh>

      {/* Accent Throw Runner */}
      <mesh castShadow position={[0, frameH + mattressH + 0.13, d * 0.35]}>
        <boxGeometry args={[w - 0.22, 0.06, d * 0.18]} />
        <meshStandardMaterial color="#8a7965" roughness={0.9} />
      </mesh>

      {/* Two Pillows */}
      <mesh castShadow position={[-w * 0.22, frameH + mattressH + 0.16, -d / 2 + 0.9]}>
        <boxGeometry args={[w * 0.36, 0.25, 0.9]} />
        <meshStandardMaterial color="#ffffff" roughness={0.7} />
      </mesh>
      <mesh castShadow position={[w * 0.22, frameH + mattressH + 0.16, -d / 2 + 0.9]}>
        <boxGeometry args={[w * 0.36, 0.25, 0.9]} />
        <meshStandardMaterial color="#ffffff" roughness={0.7} />
      </mesh>

      {/* Nightstands + Lamps */}
      {hasNightstands && (
        <>
          <Nightstand position={[-w / 2 - 0.85, 0, -d / 2 + 0.8]} />
          <Nightstand position={[w / 2 + 0.85, 0, -d / 2 + 0.8]} />
        </>
      )}
    </group>
  );
}

function SofaModel({ w, d, isChaise, isUShape }) {
  const seatH = 0.88;
  const backH = 2.0;
  const armW = 0.52;
  const innerW = Math.max(1, w - armW * 2);

  if (isUShape) {
    const sideLen = 6.2;
    const sideD = Math.min(3.0, w * 0.25);
    return (
      <group>
        {/* Back Main Section (4 seats) */}
        <mesh castShadow receiveShadow position={[0, 0.35, 0]}>
          <boxGeometry args={[w, 0.45, d]} />
          <meshStandardMaterial color="#685b4f" roughness={0.7} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, seatH, 0.15]}>
          <boxGeometry args={[w - 0.3, 0.55, d - 0.5]} />
          <meshStandardMaterial color="#d4c7b8" roughness={0.85} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, backH / 2 + 0.2, -d / 2 + 0.3]}>
          <boxGeometry args={[w, backH - 0.4, 0.58]} />
          <meshStandardMaterial color="#c4b5a3" roughness={0.85} />
        </mesh>

        {/* Left Wing (3 seats) */}
        <group position={[-w / 2 + sideD / 2, 0, d / 2 + sideLen / 2]}>
          <mesh castShadow receiveShadow position={[0, 0.35, 0]}>
            <boxGeometry args={[sideD, 0.45, sideLen]} />
            <meshStandardMaterial color="#685b4f" roughness={0.7} />
          </mesh>
          <mesh castShadow receiveShadow position={[0.15, seatH, 0]}>
            <boxGeometry args={[sideD - 0.5, 0.55, sideLen - 0.2]} />
            <meshStandardMaterial color="#d4c7b8" roughness={0.85} />
          </mesh>
          <mesh castShadow receiveShadow position={[-sideD / 2 + 0.3, backH / 2 + 0.2, 0]}>
            <boxGeometry args={[0.58, backH - 0.4, sideLen]} />
            <meshStandardMaterial color="#c4b5a3" roughness={0.85} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.95, sideLen / 2 - 0.26]}>
            <boxGeometry args={[sideD, 1.3, 0.52]} />
            <meshStandardMaterial color="#c4b5a3" roughness={0.8} />
          </mesh>
        </group>

        {/* Right Wing (3 seats) */}
        <group position={[w / 2 - sideD / 2, 0, d / 2 + sideLen / 2]}>
          <mesh castShadow receiveShadow position={[0, 0.35, 0]}>
            <boxGeometry args={[sideD, 0.45, sideLen]} />
            <meshStandardMaterial color="#685b4f" roughness={0.7} />
          </mesh>
          <mesh castShadow receiveShadow position={[-0.15, seatH, 0]}>
            <boxGeometry args={[sideD - 0.5, 0.55, sideLen - 0.2]} />
            <meshStandardMaterial color="#d4c7b8" roughness={0.85} />
          </mesh>
          <mesh castShadow receiveShadow position={[sideD / 2 - 0.3, backH / 2 + 0.2, 0]}>
            <boxGeometry args={[0.58, backH - 0.4, sideLen]} />
            <meshStandardMaterial color="#c4b5a3" roughness={0.85} />
          </mesh>
          <mesh castShadow receiveShadow position={[0, 0.95, sideLen / 2 - 0.26]}>
            <boxGeometry args={[sideD, 1.3, 0.52]} />
            <meshStandardMaterial color="#c4b5a3" roughness={0.8} />
          </mesh>
        </group>

        {/* Throw Pillows along U-Sectional */}
        {[-w * 0.28, 0, w * 0.28].map((px, idx) => (
          <mesh
            key={`upillow-${idx}`}
            castShadow
            position={[px, seatH + 0.45, -d / 2 + 0.72]}
            rotation={[0.2, (idx - 1) * 0.15, 0]}
          >
            <boxGeometry args={[0.8, 0.7, 0.25]} />
            <meshStandardMaterial color={idx % 2 === 0 ? "#a67c52" : "#b98b5b"} roughness={0.8} />
          </mesh>
        ))}
      </group>
    );
  }

  return (
    <group>
      {/* Base */}
      <mesh castShadow receiveShadow position={[0, 0.35, 0]}>
        <boxGeometry args={[w, 0.45, d]} />
        <meshStandardMaterial color="#685b4f" roughness={0.7} />
      </mesh>

      {/* Seat Cushions */}
      <mesh castShadow receiveShadow position={[0, seatH, 0.15]}>
        <boxGeometry args={[innerW, 0.55, d - 0.5]} />
        <meshStandardMaterial color="#d4c7b8" roughness={0.85} />
      </mesh>

      {/* L-Shaped Chaise Extension */}
      {isChaise && (
        <mesh castShadow receiveShadow position={[-w / 2 + 1.4, seatH, d / 2 + 1.1]}>
          <boxGeometry args={[2.6, 0.55, 2.4]} />
          <meshStandardMaterial color="#d4c7b8" roughness={0.85} />
        </mesh>
      )}

      {/* Backrest */}
      <mesh castShadow receiveShadow position={[0, backH / 2 + 0.2, -d / 2 + 0.3]}>
        <boxGeometry args={[w, backH - 0.4, 0.58]} />
        <meshStandardMaterial color="#c4b5a3" roughness={0.85} />
      </mesh>

      {/* Left & Right Armrests */}
      <mesh castShadow receiveShadow position={[-w / 2 + armW / 2, 0.95, 0]}>
        <boxGeometry args={[armW, 1.3, d]} />
        <meshStandardMaterial color="#c4b5a3" roughness={0.8} />
      </mesh>
      <mesh castShadow receiveShadow position={[w / 2 - armW / 2, 0.95, 0]}>
        <boxGeometry args={[armW, 1.3, d]} />
        <meshStandardMaterial color="#c4b5a3" roughness={0.8} />
      </mesh>

      {/* Accent Pillows */}
      <mesh castShadow position={[-innerW * 0.34, seatH + 0.45, -d / 2 + 0.72]} rotation={[0.2, 0.25, 0]}>
        <boxGeometry args={[0.8, 0.7, 0.25]} />
        <meshStandardMaterial color="#a67c52" roughness={0.8} />
      </mesh>
      <mesh castShadow position={[innerW * 0.34, seatH + 0.45, -d / 2 + 0.72]} rotation={[0.2, -0.25, 0]}>
        <boxGeometry args={[0.8, 0.7, 0.25]} />
        <meshStandardMaterial color="#b98b5b" roughness={0.8} />
      </mesh>
    </group>
  );
}

function ArmchairModel({ w, d }) {
  return (
    <group>
      {/* Seat */}
      <mesh castShadow receiveShadow position={[0, 0.65, 0.1]}>
        <boxGeometry args={[w * 0.85, 0.65, d * 0.8]} />
        <meshStandardMaterial color="#cbbba8" roughness={0.85} />
      </mesh>
      {/* Backrest */}
      <mesh castShadow receiveShadow position={[0, 1.25, -d * 0.36]}>
        <boxGeometry args={[w, 1.5, 0.45]} />
        <meshStandardMaterial color="#baa894" roughness={0.85} />
      </mesh>
      {/* Armrests */}
      <mesh castShadow position={[-w * 0.42, 1.0, 0]}>
        <boxGeometry args={[0.38, 1.1, d * 0.85]} />
        <meshStandardMaterial color="#baa894" roughness={0.85} />
      </mesh>
      <mesh castShadow position={[w * 0.42, 1.0, 0]}>
        <boxGeometry args={[0.38, 1.1, d * 0.85]} />
        <meshStandardMaterial color="#baa894" roughness={0.85} />
      </mesh>
    </group>
  );
}

function CoffeeTableModel({ w, d, hasRug }) {
  return (
    <group>
      {/* Textured Living Area Rug */}
      {hasRug && (
        <mesh receiveShadow position={[0, 0.02, 0]}>
          <boxGeometry args={[9.2, 0.05, 8.6]} />
          <meshStandardMaterial color="#a99985" roughness={0.98} />
        </mesh>
      )}
      {/* Marble Top */}
      <mesh castShadow receiveShadow position={[0, 1.05, 0]}>
        <boxGeometry args={[w, 0.16, d]} />
        <meshStandardMaterial color="#f2efe9" roughness={0.25} />
      </mesh>
      {/* Base */}
      <mesh castShadow position={[0, 0.5, 0]}>
        <boxGeometry args={[w * 0.72, 0.95, d * 0.68]} />
        <meshStandardMaterial color="#594a3c" roughness={0.6} />
      </mesh>
      {/* Centerpiece */}
      <mesh castShadow position={[0.3, 1.22, 0]}>
        <cylinderGeometry args={[0.25, 0.2, 0.25, 12]} />
        <meshStandardMaterial color="#4e6b48" roughness={0.7} />
      </mesh>
    </group>
  );
}

function WardrobeModel({ w, d, isLuxuryVanity = false }) {
  if (isLuxuryVanity) {
    const h = 8.4;
    const vanityW = w * 0.26;
    const wardW = w - vanityW;
    const vanityX = -w / 2 + vanityW / 2;
    const wardX = -w / 2 + vanityW + wardW / 2;
    const bayW = wardW / 3;
    const loftH = 2.0;
    const mainH = h - loftH;
    const taupe = "#9b8c7e";
    const cream = "#ebe4d8";
    const gold = "#d4af37";

    return (
      <group>
        {/* === LEFT VANITY & BACKLIT MIRROR BAY === */}
        <group position={[vanityX, 0, 0]}>
          {/* Back & Left Frame */}
          <mesh castShadow receiveShadow position={[0, h / 2, -d / 2 + 0.1]}>
            <boxGeometry args={[vanityW, h, 0.2]} />
            <meshStandardMaterial color={taupe} roughness={0.6} />
          </mesh>
          <mesh castShadow receiveShadow position={[-vanityW / 2 + 0.08, h / 2, 0]}>
            <boxGeometry args={[0.16, h, d]} />
            <meshStandardMaterial color={taupe} roughness={0.6} />
          </mesh>
          {/* Top Canopy with Recessed Spotlight */}
          <mesh castShadow position={[0, h - 0.15, 0]}>
            <boxGeometry args={[vanityW, 0.3, d]} />
            <meshStandardMaterial color={taupe} roughness={0.6} />
          </mesh>
          <mesh position={[0, h - 0.31, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.12, 0.12, 0.04, 12]} />
            <meshStandardMaterial color="#fff7e6" emissive="#ffd580" emissiveIntensity={1.6} />
          </mesh>

          {/* Full-Height Mirror + Warm LED Backlight Frame */}
          <mesh position={[0, 5.4, -d / 2 + 0.24]}>
            <boxGeometry args={[vanityW - 0.36, 5.2, 0.05]} />
            <meshStandardMaterial color="#cfe0ea" metalness={0.85} roughness={0.1} />
          </mesh>
          {/* LED Strip Frame */}
          <mesh position={[0, 8.0, -d / 2 + 0.24]}>
            <boxGeometry args={[vanityW - 0.28, 0.06, 0.06]} />
            <meshStandardMaterial color="#fff3d6" emissive="#ffcf70" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[-vanityW / 2 + 0.22, 5.4, -d / 2 + 0.24]}>
            <boxGeometry args={[0.06, 5.2, 0.06]} />
            <meshStandardMaterial color="#fff3d6" emissive="#ffcf70" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[vanityW / 2 - 0.14, 5.4, -d / 2 + 0.24]}>
            <boxGeometry args={[0.06, 5.2, 0.06]} />
            <meshStandardMaterial color="#fff3d6" emissive="#ffcf70" emissiveIntensity={1.6} />
          </mesh>

          {/* Floating Vanity Counter & Drawer */}
          <mesh castShadow receiveShadow position={[0, 2.55, 0.05]}>
            <boxGeometry args={[vanityW - 0.16, 0.42, d - 0.1]} />
            <meshStandardMaterial color="#c4b8aa" roughness={0.5} />
          </mesh>
          <mesh receiveShadow position={[0, 2.8, 0.05]}>
            <boxGeometry args={[vanityW - 0.14, 0.1, d - 0.08]} />
            <meshStandardMaterial color="#f5f2ec" roughness={0.2} />
          </mesh>
          {/* Under-Counter LED Glow */}
          <mesh position={[0, 2.31, -0.1]}>
            <boxGeometry args={[vanityW - 0.3, 0.05, d * 0.5]} />
            <meshStandardMaterial color="#fff3d6" emissive="#ffcf70" emissiveIntensity={1.3} />
          </mesh>

          {/* Left 3-Drawer Side Pedestal */}
          <mesh castShadow receiveShadow position={[-vanityW * 0.26, 1.0, 0.05]}>
            <boxGeometry args={[vanityW * 0.42, 2.0, d - 0.16]} />
            <meshStandardMaterial color="#afa294" roughness={0.55} />
          </mesh>
          {[0.45, 1.0, 1.55].map((dy, idx) => (
            <mesh key={`vdraw-${idx}`} position={[-vanityW * 0.26, dy, d / 2 - 0.02]}>
              <boxGeometry args={[vanityW * 0.22, 0.05, 0.05]} />
              <meshStandardMaterial color={gold} metalness={0.85} roughness={0.2} />
            </mesh>
          ))}

          {/* Round Tufted Pouf Stool with Gold Base Ring */}
          <group position={[vanityW * 0.2, 0, 0.12]}>
            <mesh castShadow position={[0, 0.72, 0]}>
              <cylinderGeometry args={[0.42, 0.42, 1.3, 18]} />
              <meshStandardMaterial color="#dfd4c6" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.07, 0]}>
              <cylinderGeometry args={[0.43, 0.43, 0.14, 18]} />
              <meshStandardMaterial color={gold} metalness={0.85} roughness={0.2} />
            </mesh>
          </group>
        </group>

        {/* === RIGHT 3-BAY LUXURY WARDROBE === */}
        <group position={[wardX, 0, 0]}>
          {/* Main Wardrobe Body Frame */}
          <mesh castShadow receiveShadow position={[0, h / 2, -0.04]}>
            <boxGeometry args={[wardW, h, d - 0.08]} />
            <meshStandardMaterial color={taupe} roughness={0.55} />
          </mesh>

          {/* 3 Bays */}
          {[0, 1, 2].map((bayIdx) => {
            const bx = -wardW / 2 + bayW / 2 + bayIdx * bayW;
            const doorW = bayW / 2 - 0.05;
            const isCenter = bayIdx === 1;
            const lowerDoorH = isCenter ? mainH - 1.7 : mainH - 0.16;
            const lowerDoorY = isCenter ? 1.7 + lowerDoorH / 2 : lowerDoorH / 2 + 0.08;

            return (
              <group key={`bay-${bayIdx}`} position={[bx, 0, d / 2 - 0.02]}>
                {/* Upper Loft Doors */}
                {[-bayW / 4, bayW / 4].map((dx, dIdx) => (
                  <group key={`loft-${dIdx}`} position={[dx, mainH + loftH / 2, 0]}>
                    <mesh castShadow>
                      <boxGeometry args={[doorW, loftH - 0.14, 0.08]} />
                      <meshStandardMaterial color={cream} roughness={0.45} />
                    </mesh>
                    {/* Gold Loft Handle */}
                    <mesh position={[dIdx === 0 ? doorW * 0.35 : -doorW * 0.35, 0, 0.06]}>
                      <boxGeometry args={[0.04, 0.75, 0.04]} />
                      <meshStandardMaterial color={gold} metalness={0.85} roughness={0.2} />
                    </mesh>
                  </group>
                ))}

                {/* Main Lower Doors (alternating Cream & Fluted Wood) */}
                {[-bayW / 4, bayW / 4].map((dx, dIdx) => {
                  const isFluted = (bayIdx === 0 && dIdx === 1) || (bayIdx === 2 && dIdx === 0);
                  return (
                    <group key={`door-${dIdx}`} position={[dx, lowerDoorY, 0]}>
                      <mesh castShadow>
                        <boxGeometry args={[doorW, lowerDoorH, 0.08]} />
                        <meshStandardMaterial color={isFluted ? "#8e7f71" : cream} roughness={0.5} />
                      </mesh>
                      {/* Vertical Fluted Slats */}
                      {isFluted &&
                        [-0.3, -0.15, 0, 0.15, 0.3].map((fx, fIdx) => (
                          <mesh key={`slat-${fIdx}`} position={[fx * doorW, 0, 0.05]}>
                            <boxGeometry args={[0.05, lowerDoorH - 0.1, 0.03]} />
                            <meshStandardMaterial color="#78695c" roughness={0.6} />
                          </mesh>
                        ))}
                      {/* Long Vertical Gold Handle */}
                      <mesh position={[dIdx === 0 ? doorW * 0.36 : -doorW * 0.36, 0, 0.07]}>
                        <boxGeometry args={[0.045, lowerDoorH * 0.45, 0.05]} />
                        <meshStandardMaterial color={gold} metalness={0.85} roughness={0.2} />
                      </mesh>
                    </group>
                  );
                })}

                {/* Center Bay Bottom 2 Drawers */}
                {isCenter &&
                  [0.45, 1.25].map((dy, drIdx) => (
                    <group key={`cdraw-${drIdx}`} position={[0, dy, 0]}>
                      <mesh castShadow>
                        <boxGeometry args={[bayW - 0.1, 0.72, 0.08]} />
                        <meshStandardMaterial color="#a69788" roughness={0.5} />
                      </mesh>
                      <mesh position={[0, 0, 0.06]}>
                        <boxGeometry args={[0.6, 0.045, 0.04]} />
                        <meshStandardMaterial color={gold} metalness={0.85} roughness={0.2} />
                      </mesh>
                    </group>
                  ))}
              </group>
            );
          })}
        </group>
      </group>
    );
  }

  const h = 6.8;
  return (
    <group>
      <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color="#9c7c5b" roughness={0.55} />
      </mesh>
      {/* Door Seam */}
      <mesh position={[0, h / 2, d / 2 + 0.01]}>
        <boxGeometry args={[0.05, h - 0.2, 0.02]} />
        <meshStandardMaterial color="#5c4632" />
      </mesh>
    </group>
  );
}

function StudyDeskModel({ w, d }) {
  const deskH = 2.4;
  return (
    <group>
      {/* Desk Top */}
      <mesh castShadow receiveShadow position={[0, deskH, 0]}>
        <boxGeometry args={[w, 0.16, d]} />
        <meshStandardMaterial color="#d8c8b4" roughness={0.45} />
      </mesh>
      {/* Side Pedestal & Legs */}
      <mesh castShadow position={[-w / 2 + 0.55, deskH / 2, 0]}>
        <boxGeometry args={[0.9, deskH, d - 0.1]} />
        <meshStandardMaterial color="#5c4636" roughness={0.55} />
      </mesh>
      <mesh castShadow position={[w / 2 - 0.15, deskH / 2, 0]}>
        <boxGeometry args={[0.14, deskH, d - 0.1]} />
        <meshStandardMaterial color="#3c4045" metalness={0.4} />
      </mesh>
      {/* Monitor */}
      <mesh castShadow position={[0, deskH + 0.75, -d / 2 + 0.3]}>
        <boxGeometry args={[1.6, 1.0, 0.08]} />
        <meshStandardMaterial color="#111827" roughness={0.2} />
      </mesh>
      {/* Office Chair */}
      <group position={[0, 0, d / 2 + 0.75]}>
        <mesh castShadow position={[0, 1.2, 0]}>
          <boxGeometry args={[1.2, 0.2, 1.2]} />
          <meshStandardMaterial color="#334155" roughness={0.7} />
        </mesh>
        <mesh castShadow position={[0, 1.95, 0.5]}>
          <boxGeometry args={[1.1, 1.3, 0.18]} />
          <meshStandardMaterial color="#334155" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 1.1, 8]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} />
        </mesh>
      </group>
    </group>
  );
}

function Chair({ position, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Seat */}
      <mesh castShadow position={[0, 1.0, 0]}>
        <boxGeometry args={[1.1, 0.18, 1.1]} />
        <meshStandardMaterial color="#cbbba8" roughness={0.6} />
      </mesh>
      {/* Backrest */}
      <mesh castShadow position={[0, 1.65, -0.48]}>
        <boxGeometry args={[1.1, 1.2, 0.16]} />
        <meshStandardMaterial color="#b5a28c" roughness={0.6} />
      </mesh>
      {/* Legs */}
      {[
        [-0.45, 0.5, -0.45],
        [0.45, 0.5, -0.45],
        [-0.45, 0.5, 0.45],
        [0.45, 0.5, 0.45]
      ].map((pos, idx) => (
        <mesh key={idx} castShadow position={pos}>
          <boxGeometry args={[0.12, 1.0, 0.12]} />
          <meshStandardMaterial color="#4a3b32" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function TableModel({ w, d }) {
  const tableH = 1.9;
  const legOffsetX = w / 2 - 0.25;
  const legOffsetZ = d / 2 - 0.25;
  const isDining = w >= 5;

  return (
    <group>
      {/* Tabletop */}
      <mesh castShadow receiveShadow position={[0, tableH, 0]}>
        <boxGeometry args={[w, 0.22, d]} />
        <meshStandardMaterial color="#f0ece6" roughness={0.35} />
      </mesh>

      {/* Centerpiece Tray */}
      <mesh castShadow position={[0, tableH + 0.16, 0]}>
        <boxGeometry args={[1.6, 0.12, 0.55]} />
        <meshStandardMaterial color="#b69870" roughness={0.5} />
      </mesh>

      {/* Four Legs */}
      {[
        [-legOffsetX, tableH / 2, -legOffsetZ],
        [legOffsetX, tableH / 2, -legOffsetZ],
        [-legOffsetX, tableH / 2, legOffsetZ],
        [legOffsetX, tableH / 2, legOffsetZ]
      ].map((pos, idx) => (
        <mesh key={idx} castShadow position={pos}>
          <boxGeometry args={[0.22, tableH, 0.22]} />
          <meshStandardMaterial color="#5c4636" roughness={0.5} />
        </mesh>
      ))}

      {/* 6 Dining Chairs */}
      {isDining && (
        <>
          <Chair position={[-w * 0.24, 0, -d / 2 - 0.6]} rotation={0} />
          <Chair position={[w * 0.24, 0, -d / 2 - 0.6]} rotation={0} />
          <Chair position={[-w * 0.24, 0, d / 2 + 0.6]} rotation={Math.PI} />
          <Chair position={[w * 0.24, 0, d / 2 + 0.6]} rotation={Math.PI} />
          <Chair position={[-w / 2 - 0.6, 0, 0]} rotation={Math.PI / 2} />
          <Chair position={[w / 2 + 0.6, 0, 0]} rotation={-Math.PI / 2} />
        </>
      )}
    </group>
  );
}

function ApplianceModel({ w, d }) {
  const h = 2.4;

  return (
    <group>
      {/* Main Body */}
      <mesh castShadow receiveShadow position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color="#cfd6de" roughness={0.3} metalness={0.25} />
      </mesh>

      {/* Top Control Strip */}
      <mesh position={[0, h - 0.25, d / 2 + 0.02]}>
        <boxGeometry args={[w - 0.15, 0.35, 0.05]} />
        <meshStandardMaterial color="#2b3138" roughness={0.4} />
      </mesh>

      {/* Control Dial */}
      <mesh position={[0, h - 0.25, d / 2 + 0.06]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.06, 16]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.5} roughness={0.2} />
      </mesh>

      {/* Front Drum Door */}
      <mesh position={[0, h * 0.42, d / 2 + 0.03]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[Math.min(w, d) * 0.32, Math.min(w, d) * 0.32, 0.08, 24]} />
        <meshStandardMaterial color="#1f2937" roughness={0.2} metalness={0.6} />
      </mesh>
    </group>
  );
}

export default function FurnitureModel({ item }) {
  const procedural = (() => {
    switch (item.type) {
      case "bed":
        return (
          <BedModel
            w={item.w}
            d={item.d}
            hasNightstands={item.hasNightstands}
            hasRug={item.hasRug}
          />
        );
      case "sofa":
        return <SofaModel w={item.w} d={item.d} isChaise={item.isChaise} isUShape={item.isUShape} />;
      case "armchair":
        return <ArmchairModel w={item.w} d={item.d} />;
      case "coffeeTable":
        return <CoffeeTableModel w={item.w} d={item.d} hasRug={item.hasRug} />;
      case "wardrobe":
        return <WardrobeModel w={item.w} d={item.d} isLuxuryVanity={item.isLuxuryVanity} />;
      case "studyDesk":
        return <StudyDeskModel w={item.w} d={item.d} />;
      case "table":
        return <TableModel w={item.w} d={item.d} />;
      case "appliance":
        return <ApplianceModel w={item.w} d={item.d} />;
      default:
        return (
          <mesh castShadow position={[0, 0.9, 0]}>
            <boxGeometry args={[item.w, 1.8, item.d]} />
            <meshStandardMaterial color="#cccccc" />
          </mesh>
        );
    }
  })();

  if (item.modelUrl) {
    return (
      <ModelErrorBoundary fallback={procedural}>
        <Suspense fallback={procedural}>
          <GltfModel url={item.modelUrl} w={item.w} d={item.d} />
        </Suspense>
      </ModelErrorBoundary>
    );
  }

  return procedural;
}
