import React from "react";

const HOUSE_OFFSET_X = -6;

export default function MiniMap({
  rooms,
  focusedRoom,
  onSelectRoom,
  cameraPose,
  visible,
  onToggleVisible,
  isMobile = false
}) {
  if (!visible) {
    return (
      <button
        onClick={onToggleVisible}
        style={{
          position: "absolute",
          bottom: "14px",
          right: "14px",
          zIndex: 10,
          padding: "8px 12px",
          background: "rgba(13, 17, 23, 0.88)",
          color: "#fff",
          border: "1px solid #30363d",
          borderRadius: "8px",
          cursor: "pointer",
          fontSize: "12px"
        }}
      >
        Mini-Map
      </button>
    );
  }

  // World bounds: x [-10, 21] (31), z [-24, 27] (51)
  const minX = -10;
  const minZ = -24;
  const spanX = 31;
  const spanZ = 51;
  const svgW = isMobile ? 128 : 190;
  const svgH = isMobile ? 184 : 270;

  const toSvgX = (x) => ((x - minX) / spanX) * svgW;
  const toSvgY = (z) => ((z - minZ) / spanZ) * svgH;

  const camLocalX = cameraPose ? cameraPose.x - HOUSE_OFFSET_X : 0;
  const camLocalZ = cameraPose ? cameraPose.z : 10;
  const camX = Math.max(6, Math.min(svgW - 6, toSvgX(camLocalX)));
  const camY = Math.max(6, Math.min(svgH - 6, toSvgY(camLocalZ)));
  const yawDeg = cameraPose ? (cameraPose.yaw * 180) / Math.PI : 0;

  return (
    <div
      style={{
        position: "absolute",
        bottom: "16px",
        right: "16px",
        zIndex: 10,
        background: "rgba(13, 17, 23, 0.9)",
        backdropFilter: "blur(8px)",
        border: "1px solid #30363d",
        borderRadius: "10px",
        padding: "10px",
        color: "#fff",
        boxShadow: "0 8px 24px rgba(0,0,0,0.45)"
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
        <span style={{ fontSize: "12px", fontWeight: "bold", color: "#93c5fd" }}>2D Floor Mini-Map</span>
        <button
          onClick={onToggleVisible}
          style={{
            background: "transparent",
            color: "#8b949e",
            border: "none",
            cursor: "pointer",
            fontSize: "12px",
            padding: "0 4px"
          }}
        >
          Hide
        </button>
      </div>

      <svg width={svgW} height={svgH} style={{ display: "block", background: "#0b0f16", borderRadius: "6px" }}>
        {Object.entries(rooms).map(([key, room]) => {
          const rx = toSvgX(room.x - room.width / 2);
          const ry = toSvgY(room.z - room.depth / 2);
          const rw = (room.width / spanX) * svgW;
          const rh = (room.depth / spanZ) * svgH;
          const isFocused = focusedRoom === key;

          return (
            <g key={key} onClick={() => onSelectRoom(key)} style={{ cursor: "pointer" }}>
              <rect
                x={rx}
                y={ry}
                width={rw}
                height={rh}
                fill={room.floorColor}
                fillOpacity={isFocused ? 0.95 : 0.72}
                stroke={isFocused ? "#f2b84b" : "#1f2937"}
                strokeWidth={isFocused ? 2 : 1}
              />
              <text
                x={rx + rw / 2}
                y={ry + rh / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="6.5"
                fontWeight="bold"
                fill={key === "kitchen" ? "#f9fafb" : "#111827"}
                style={{ pointerEvents: "none" }}
              >
                {room.name.split(" ")[0]}
              </text>
            </g>
          );
        })}

        {/* Compass Directions */}
        <text x={svgW / 2} y={10} textAnchor="middle" fontSize="8" fontWeight="bold" fill="#ef4444">N</text>
        <text x={svgW / 2} y={svgH - 4} textAnchor="middle" fontSize="8" fontWeight="bold" fill="#94a3b8">S</text>
        <text x={svgW - 7} y={svgH / 2} textAnchor="middle" fontSize="8" fontWeight="bold" fill="#94a3b8">E</text>
        <text x={7} y={svgH / 2} textAnchor="middle" fontSize="8" fontWeight="bold" fill="#94a3b8">W</text>

        {/* Live Camera Indicator + Direction Cone */}
        <g transform={`translate(${camX}, ${camY}) rotate(${yawDeg})`} style={{ pointerEvents: "none" }}>
          <polygon points="0,0 -10,-22 10,-22" fill="rgba(59, 130, 246, 0.35)" />
          <circle cx="0" cy="0" r="4.5" fill="#3b82f6" stroke="#ffffff" strokeWidth="1.5" />
        </g>
      </svg>
    </div>
  );
}
