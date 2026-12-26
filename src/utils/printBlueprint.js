export const WINDOW_SCHEDULE = [
  { id: "W1", roomKey: "hall", room: "Hall", wall: "West", width: 6.25, height: 6.0, sill: 2.0, side: "west", offsetKey: "hallWindow", defaultOffset: -1 },
  { id: "W2", roomKey: "dining", room: "Dining", wall: "East", width: 6.25, height: 6.0, sill: 2.0, side: "east", offsetKey: "diningWindow", defaultOffset: 0 },
  { id: "W3", roomKey: "staircase", room: "Staircase", wall: "West", width: 3.8, height: 4.8, sill: 3.4, side: "west", offsetKey: "staircaseWindow", defaultOffset: 0 },
  { id: "W4", roomKey: "kitchen", room: "Kitchen (Front)", wall: "South", width: 4.0, height: 2.0, sill: 4.5, side: "south", defaultOffset: 1.25 },
  { id: "W5", roomKey: "kitchen", room: "Kitchen (Side)", wall: "East", width: 4.0, height: 2.0, sill: 4.5, side: "east", defaultOffset: 0 },
  { id: "W6", roomKey: "masterBedroom", room: "Master Bedroom", wall: "West", width: 4.0, height: 6.0, sill: 2.0, side: "west", defaultOffset: -1.1 },
  { id: "W7", roomKey: "bedroom2", room: "Bedroom 2", wall: "East", width: 4.0, height: 6.0, sill: 2.0, side: "east", defaultOffset: 0 },
  { id: "V1", roomKey: "masterBath", room: "Bathroom (Master)", wall: "North", width: 1.5, height: 2.0, sill: 6.4, side: "north", defaultOffset: 0 },
  { id: "V2", roomKey: "bed2Bath", room: "Bathroom (Bed 2)", wall: "North", width: 1.5, height: 2.0, sill: 6.4, side: "north", defaultOffset: 0 }
];

export function printContractorBlueprint(config) {
  const rooms = Object.entries(config.rooms);
  const totalArea = rooms.reduce((sum, [, r]) => sum + r.width * r.depth, 0);
  const tileSqFt = Math.ceil(totalArea * 1.1);

  const minX = -10;
  const minZ = -24;
  const spanX = 31;
  const spanZ = 51;
  const svgW = 540;
  const svgH = 740;
  const sx = (x) => ((x - minX) / spanX) * svgW;
  const sy = (z) => ((z - minZ) / spanZ) * svgH;

  const roomRects = rooms
    .map(([key, r]) => {
      const rx = sx(r.x - r.width / 2);
      const ry = sy(r.z - r.depth / 2);
      const rw = (r.width / spanX) * svgW;
      const rh = (r.depth / spanZ) * svgH;
      const fontSize = rw < 95 ? 8.5 : 10.5;
      const subSize = rw < 95 ? 7.5 : 9.5;

      // Draw walls individually so open-plan Dining<->Hall and Master Balcony archway match the 3D model
      const wallLines = [];
      // North wall
      if (key === "masterBedroom") {
        // Leave 4.8' open archway on the right side into Balcony (Master)
        const archLeft = sx(2.6);
        const archRight = sx(7.4);
        wallLines.push(`<line x1="${rx}" y1="${ry}" x2="${archLeft}" y2="${ry}" stroke="#0f172a" stroke-width="2" />`);
        wallLines.push(`<line x1="${archLeft}" y1="${ry}" x2="${archRight}" y2="${ry}" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,3" />`);
        wallLines.push(`<line x1="${archRight}" y1="${ry}" x2="${rx + rw}" y2="${ry}" stroke="#0f172a" stroke-width="2" />`);
      } else {
        wallLines.push(`<line x1="${rx}" y1="${ry}" x2="${rx + rw}" y2="${ry}" stroke="#0f172a" stroke-width="2" />`);
      }

      // South wall (skip solid wall on Balcony Master where archway opens into Master Bedroom)
      if (key !== "masterBalcony") {
        wallLines.push(`<line x1="${rx}" y1="${ry + rh}" x2="${rx + rw}" y2="${ry + rh}" stroke="#0f172a" stroke-width="2" />`);
      }

      // West wall (open-plan between Hall & Dining)
      if (key === "dining") {
        wallLines.push(`<line x1="${rx}" y1="${ry}" x2="${rx}" y2="${ry + rh}" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,3" />`);
      } else {
        wallLines.push(`<line x1="${rx}" y1="${ry}" x2="${rx}" y2="${ry + rh}" stroke="#0f172a" stroke-width="2" />`);
      }

      // East wall (open-plan on Hall along Dining, solid along Kitchen)
      if (key === "hall") {
        const diningSouthY = sy(config.rooms.dining ? config.rooms.dining.z + config.rooms.dining.depth / 2 : 8.5);
        wallLines.push(`<line x1="${rx + rw}" y1="${ry}" x2="${rx + rw}" y2="${diningSouthY}" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,3" />`);
        wallLines.push(`<line x1="${rx + rw}" y1="${diningSouthY}" x2="${rx + rw}" y2="${ry + rh}" stroke="#0f172a" stroke-width="2" />`);
      } else {
        wallLines.push(`<line x1="${rx + rw}" y1="${ry}" x2="${rx + rw}" y2="${ry + rh}" stroke="#0f172a" stroke-width="2" />`);
      }

      return `
        <rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="#f8fafc" stroke="none" />
        ${wallLines.join("")}
        <text x="${rx + rw / 2}" y="${ry + rh / 2 - 5}" text-anchor="middle" font-size="${fontSize}" font-weight="bold" fill="#0f172a">${r.name}</text>
        <text x="${rx + rw / 2}" y="${ry + rh / 2 + 9}" text-anchor="middle" font-size="${subSize}" fill="#475569">${r.width}' x ${r.depth}' (${r.width * r.depth} sq.ft)</text>
      `;
    })
    .join("");

  const furnRects = config.furniture
    .map((f) => {
      const fx = sx(f.x - f.w / 2);
      const fz = sy(f.z - f.d / 2);
      const fw = (f.w / spanX) * svgW;
      const fd = (f.d / spanZ) * svgH;
      return `<rect x="${fx}" y="${fz}" width="${fw}" height="${fd}" fill="rgba(59,130,246,0.12)" stroke="#2563eb" stroke-width="1" stroke-dasharray="3,2" />`;
    })
    .join("");

  const windowMarks = WINDOW_SCHEDULE.map((w) => {
    const r = config.rooms[w.roomKey];
    if (!r) return "";
    const off = (w.offsetKey && config.openingOffsets?.[w.offsetKey]) ?? w.defaultOffset;
    if (w.side === "west" || w.side === "east") {
      const wx = sx(w.side === "west" ? r.x - r.width / 2 : r.x + r.width / 2);
      const wy1 = sy(r.z + off - w.width / 2);
      const wy2 = sy(r.z + off + w.width / 2);
      const lx = w.side === "west" ? wx - 16 : wx + 16;
      return `
        <line x1="${wx}" y1="${wy1}" x2="${wx}" y2="${wy2}" stroke="#0284c7" stroke-width="5" />
        <text x="${lx}" y="${(wy1 + wy2) / 2}" text-anchor="middle" dominant-baseline="middle" font-size="8" font-weight="bold" fill="#0369a1">${w.id}</text>
      `;
    }
    const wy = sy(w.side === "north" ? r.z - r.depth / 2 : r.z + r.depth / 2);
    const wx1 = sx(r.x + off - w.width / 2);
    const wx2 = sx(r.x + off + w.width / 2);
    const ly = w.side === "north" ? wy - 8 : wy + 11;
    return `
      <line x1="${wx1}" y1="${wy}" x2="${wx2}" y2="${wy}" stroke="#0284c7" stroke-width="5" />
      <text x="${(wx1 + wx2) / 2}" y="${ly}" text-anchor="middle" font-size="8" font-weight="bold" fill="#0369a1">${w.id}</text>
    `;
  }).join("");

  const rows = rooms
    .map(
      ([, r]) =>
        `<tr><td>${r.name}</td><td>${r.width}' × ${r.depth}'</td><td>${r.width * r.depth} sq.ft</td></tr>`
    )
    .join("");

  const windowRows = WINDOW_SCHEDULE.map(
    (w) =>
      `<tr><td><strong>${w.id}</strong></td><td>${w.room} (${w.wall})</td><td>${w.width}' × ${w.height}'</td><td>${w.sill}' → ${(w.sill + w.height).toFixed(1)}'</td></tr>`
  ).join("");

  const html = `
    <!doctype html>
    <html>
      <head>
        <title>First Floor Architectural Blueprint</title>
        <style>
          @page { margin: 8mm; }
          * { box-sizing: border-box; }
          body { font-family: system-ui, -apple-system, sans-serif; margin: 14px; color: #0f172a; }
          h1 { margin: 0 0 4px; font-size: 17px; }
          p { margin: 0 0 10px; color: #475569; font-size: 12px; }
          .wrap {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 310px;
            gap: 14px;
            align-items: start;
          }
          .tables { display: flex; flex-direction: column; gap: 10px; }
          svg {
            width: 100%;
            height: auto;
            max-height: 80vh;
            display: block;
            border: 1px solid #94a3b8;
            background: #fff;
          }
          table { border-collapse: collapse; width: 100%; font-size: 10.5px; }
          th, td { border: 1px solid #cbd5e1; padding: 4px 6px; text-align: left; }
          th { background: #f1f5f9; }
          @media (max-width: 760px), print and (orientation: portrait) {
            .wrap { grid-template-columns: 1fr; gap: 8px; }
            svg { max-height: 125mm; max-width: 100%; margin: 0 auto; }
            .tables { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
            table { font-size: 9px; }
            th, td { padding: 2.5px 4px; }
          }
          @media print {
            body { margin: 0; }
            button { display: none; }
            @media (orientation: landscape) {
              svg { max-height: 165mm; }
              table { font-size: 9.5px; }
              th, td { padding: 3px 5px; }
            }
          }
        </style>
      </head>
      <body>
        <h1>First Floor Plan — Contractor Blueprint</h1>
        <p>Total Built-up Area: <strong>${totalArea} sq.ft</strong> · Estimated Tiles (+10%): <strong>${tileSqFt} sq.ft</strong> · Wall Height: <strong>${config.wallHeight}'</strong></p>
        <button onclick="window.print()" style="margin-bottom:10px;padding:7px 14px;cursor:pointer;">Print / Save as PDF</button>
        <div class="wrap">
          <svg viewBox="0 0 ${svgW} ${svgH}" preserveAspectRatio="xMidYMid meet">
            ${roomRects}
            ${furnRects}
            ${windowMarks}
          </svg>
          <div class="tables">
            <table>
              <thead><tr><th>Room</th><th>Size</th><th>Area</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
            <table>
              <thead><tr><th>ID</th><th>Window</th><th>W × H</th><th>Sill → Top</th></tr></thead>
              <tbody>${windowRows}</tbody>
            </table>
          </div>
        </div>
      </body>
    </html>
  `;

  const win = window.open("", "_blank", "width=1040,height=860");
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}
