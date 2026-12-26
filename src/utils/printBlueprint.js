export const WINDOW_SCHEDULE = [
  { id: "W1", roomKey: "hall", room: "Hall", wall: "West", width: 6.25, height: 6.0, sill: 1.0, side: "west", offsetKey: "hallWindow", defaultOffset: -1 },
  { id: "W2", roomKey: "dining", room: "Dining", wall: "East", width: 6.25, height: 6.0, sill: 1.0, side: "east", offsetKey: "diningWindow", defaultOffset: 0 },
  { id: "W3", roomKey: "staircase", room: "Staircase", wall: "West", width: 4.0, height: 6.0, sill: 1.0, side: "west", offsetKey: "staircaseWindow", defaultOffset: 0 },
  { id: "W4", roomKey: "kitchen", room: "Kitchen (Front)", wall: "South", width: 4.0, height: 2.0, sill: 5.0, side: "south", defaultOffset: 1.25 },
  { id: "W5", roomKey: "kitchen", room: "Kitchen (Side)", wall: "East", width: 4.0, height: 2.0, sill: 5.0, side: "east", defaultOffset: 0 },
  { id: "W6", roomKey: "masterBedroom", room: "Master Bedroom", wall: "West", width: 4.0, height: 6.0, sill: 1.0, side: "west", defaultOffset: -1.1 },
  { id: "W7", roomKey: "bedroom2", room: "Bedroom 2", wall: "East", width: 4.0, height: 6.0, sill: 1.0, side: "east", defaultOffset: 0 },
  { id: "W8", roomKey: "masterBalcony", room: "Balcony (Master)", wall: "North", width: 4.0, height: 6.0, sill: 1.0, side: "north", defaultOffset: 0 },
  { id: "V1", roomKey: "masterBath", room: "Bathroom (Master)", wall: "North", width: 1.5, height: 2.0, sill: 5.0, side: "north", defaultOffset: 0 },
  { id: "V2", roomKey: "bed2Bath", room: "Bathroom (Bed 2)", wall: "North", width: 1.5, height: 2.0, sill: 5.0, side: "north", defaultOffset: 0 }
];

export function printContractorBlueprint(config) {
  const rooms = Object.entries(config.rooms);
  const totalArea = rooms.reduce((sum, [, r]) => sum + r.width * r.depth, 0);
  const tileSqFt = Math.ceil(totalArea * 1.1);

  const minX = -12;
  const minZ = -24;
  const spanX = 35;
  const spanZ = 51;
  const svgW = 540;
  const svgH = 740;
  const sx = (x) => ((x - minX) / spanX) * svgW;
  const sy = (z) => ((z - minZ) / spanZ) * svgH;
  const fmtFt = (v) => `${Number((Math.round(v * 100) / 100).toFixed(2))}'`;

  const getWindowPlacement = (w) => {
    const r = config.rooms[w.roomKey];
    if (!r) return null;
    const off = (w.offsetKey && config.openingOffsets?.[w.offsetKey]) ?? w.defaultOffset;
    const isVert = w.side === "west" || w.side === "east";
    const wallLen = isVert ? r.depth : r.width;
    const startDist = wallLen / 2 + off - w.width / 2;
    const endDist = wallLen / 2 - off - w.width / 2;
    return {
      r,
      off,
      isVert,
      wallLen,
      startDist,
      endDist,
      startLabel: isVert ? "N" : "W",
      endLabel: isVert ? "S" : "E"
    };
  };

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
    const p = getWindowPlacement(w);
    if (!p) return "";
    const { r, off, isVert, startDist, endDist } = p;
    if (isVert) {
      const wx = sx(w.side === "west" ? r.x - r.width / 2 : r.x + r.width / 2);
      const wyStart = sy(r.z - r.depth / 2);
      const wyEnd = sy(r.z + r.depth / 2);
      const wy1 = sy(r.z + off - w.width / 2);
      const wy2 = sy(r.z + off + w.width / 2);
      const isWest = w.side === "west";
      const lx = isWest ? wx - 10 : wx + 10;
      const dimX = isWest ? wx - 22 : wx + 22;
      const textX = isWest ? dimX - 3 : dimX + 3;
      const anchor = isWest ? "end" : "start";
      const ticks = [wyStart, wy1, wy2, wyEnd]
        .map((y) => `<line x1="${dimX - 3}" y1="${y}" x2="${dimX + 3}" y2="${y}" stroke="#0369a1" stroke-width="0.9" />`)
        .join("");
      return `
        <line x1="${wx}" y1="${wy1}" x2="${wx}" y2="${wy2}" stroke="#0284c7" stroke-width="5" />
        <text x="${lx}" y="${(wy1 + wy2) / 2}" text-anchor="middle" dominant-baseline="middle" font-size="7.5" font-weight="bold" fill="#0369a1">${w.id}</text>
        <line x1="${dimX}" y1="${wyStart}" x2="${dimX}" y2="${wyEnd}" stroke="#0369a1" stroke-width="0.8" />
        ${ticks}
        <text x="${textX}" y="${(wyStart + wy1) / 2}" text-anchor="${anchor}" dominant-baseline="middle" font-size="6.8" fill="#0369a1">${fmtFt(startDist)}</text>
        <text x="${textX}" y="${(wy1 + wy2) / 2}" text-anchor="${anchor}" dominant-baseline="middle" font-size="6.8" font-weight="bold" fill="#0284c7">${fmtFt(w.width)}</text>
        <text x="${textX}" y="${(wy2 + wyEnd) / 2}" text-anchor="${anchor}" dominant-baseline="middle" font-size="6.8" fill="#0369a1">${fmtFt(endDist)}</text>
      `;
    }
    const wy = sy(w.side === "north" ? r.z - r.depth / 2 : r.z + r.depth / 2);
    const wxStart = sx(r.x - r.width / 2);
    const wxEnd = sx(r.x + r.width / 2);
    const wx1 = sx(r.x + off - w.width / 2);
    const wx2 = sx(r.x + off + w.width / 2);
    const isNorth = w.side === "north";
    const ly = isNorth ? wy - 7 : wy + 10;
    const dimY = isNorth ? wy - 19 : wy + 21;
    const textY = isNorth ? dimY - 4 : dimY + 8;
    const ticks = [wxStart, wx1, wx2, wxEnd]
      .map((x) => `<line x1="${x}" y1="${dimY - 3}" x2="${x}" y2="${dimY + 3}" stroke="#0369a1" stroke-width="0.9" />`)
      .join("");
    return `
      <line x1="${wx1}" y1="${wy}" x2="${wx2}" y2="${wy}" stroke="#0284c7" stroke-width="5" />
      <text x="${(wx1 + wx2) / 2}" y="${ly}" text-anchor="middle" font-size="7.5" font-weight="bold" fill="#0369a1">${w.id}</text>
      <line x1="${wxStart}" y1="${dimY}" x2="${wxEnd}" y2="${dimY}" stroke="#0369a1" stroke-width="0.8" />
      ${ticks}
      <text x="${(wxStart + wx1) / 2}" y="${textY}" text-anchor="middle" font-size="6.8" fill="#0369a1">${fmtFt(startDist)}</text>
      <text x="${(wx1 + wx2) / 2}" y="${textY}" text-anchor="middle" font-size="6.8" font-weight="bold" fill="#0284c7">${fmtFt(w.width)}</text>
      <text x="${(wx2 + wxEnd) / 2}" y="${textY}" text-anchor="middle" font-size="6.8" fill="#0369a1">${fmtFt(endDist)}</text>
    `;
  }).join("");

  const doorMarks = (() => {
    const rStair = config.rooms.staircase;
    const rHall = config.rooms.hall;
    const rMaster = config.rooms.masterBedroom;
    const rBed2 = config.rooms.bedroom2;
    const rKitchen = config.rooms.kitchen;
    const offs = config.openingOffsets || {};

    const doors = [
      // D1: Main Hall Entrance (Staircase North wall, swings North into Hall, right-hinged)
      rStair && {
        id: "D1",
        orientation: "h",
        x: rStair.x + (offs.hallDoor ?? rStair.width * 0.36),
        z: rStair.z - rStair.depth / 2,
        w: 3.2,
        hinge: "end",
        dir: -1
      },
      // D2: Master Bedroom Door (Hall North wall, swings North into Master Bedroom, right-hinged)
      rHall && {
        id: "D2",
        orientation: "h",
        x: rHall.x + (offs.masterDoor ?? rHall.width / 2 - 2.4),
        z: rHall.z - rHall.depth / 2,
        w: 2.8,
        hinge: "end",
        dir: -1
      },
      // D3: Bedroom 2 Door (Bed 2 West wall, swings East into Bed 2, right/south-hinged)
      rBed2 && {
        id: "D3",
        orientation: "v",
        x: rBed2.x - rBed2.width / 2,
        z: rBed2.z + (offs.bed2Door ?? 5.2),
        w: 2.8,
        hinge: "end",
        dir: 1
      },
      // D4: Kitchen Door (Kitchen North wall, swings South into Kitchen, left-hinged from Dining)
      rKitchen && {
        id: "D4",
        orientation: "h",
        x: rKitchen.x - (offs.kitchenDoor ?? rKitchen.width / 2 - 2.2),
        z: rKitchen.z - rKitchen.depth / 2,
        w: 2.8,
        hinge: "start",
        dir: 1
      },
      // D5: Master Bathroom Door (Master North wall, swings North into Bath)
      rMaster && {
        id: "D5",
        orientation: "h",
        x: rMaster.x + 0.4,
        z: rMaster.z - rMaster.depth / 2,
        w: 2.6,
        hinge: "start",
        dir: -1
      },
      // D6: Bed 2 Bathroom Door (Bed 2 North wall, swings North into Bath)
      rBed2 && {
        id: "D6",
        orientation: "h",
        x: rBed2.x + (rBed2.width / 2 - 2.4),
        z: rBed2.z - rBed2.depth / 2,
        w: 2.6,
        hinge: "start",
        dir: -1
      }
    ].filter(Boolean);

    return doors
      .map((d) => {
        if (d.orientation === "h") {
          const x1 = sx(d.x - d.w / 2);
          const x2 = sx(d.x + d.w / 2);
          const y = sy(d.z);
          const len = x2 - x1;
          const hx = d.hinge === "start" ? x1 : x2;
          const tipX = d.hinge === "start" ? hx + len * 0.58 : hx - len * 0.58;
          const tipY = y + d.dir * len * 0.81;
          const arcEndX = d.hinge === "start" ? x2 : x1;
          const sweep = (d.hinge === "start" && d.dir === -1) || (d.hinge === "end" && d.dir === 1) ? 0 : 1;
          return `
            <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#f8fafc" stroke-width="4" />
            <path d="M ${arcEndX} ${y} A ${len} ${len} 0 0 ${sweep} ${hx} ${y + d.dir * len}" fill="none" stroke="#b45309" stroke-width="1" stroke-dasharray="2,2" />
            <line x1="${hx}" y1="${y}" x2="${tipX}" y2="${tipY}" stroke="#78350f" stroke-width="2.5" />
            <text x="${(x1 + x2) / 2}" y="${y + d.dir * 12}" text-anchor="middle" font-size="7.5" font-weight="bold" fill="#78350f">${d.id}</text>
          `;
        }
        const x = sx(d.x);
        const y1 = sy(d.z - d.w / 2);
        const y2 = sy(d.z + d.w / 2);
        const len = y2 - y1;
        const hy = d.hinge === "start" ? y1 : y2;
        const tipX = x + d.dir * len * 0.81;
        const tipY = d.hinge === "start" ? hy + len * 0.58 : hy - len * 0.58;
        const arcEndY = d.hinge === "start" ? y2 : y1;
        const sweep = (d.hinge === "start" && d.dir === 1) || (d.hinge === "end" && d.dir === -1) ? 1 : 0;
        return `
          <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="#f8fafc" stroke-width="4" />
          <path d="M ${x} ${arcEndY} A ${len} ${len} 0 0 ${sweep} ${x + d.dir * len} ${hy}" fill="none" stroke="#b45309" stroke-width="1" stroke-dasharray="2,2" />
          <line x1="${x}" y1="${hy}" x2="${tipX}" y2="${tipY}" stroke="#78350f" stroke-width="2.5" />
          <text x="${x + d.dir * 12}" y="${(y1 + y2) / 2}" text-anchor="middle" dominant-baseline="middle" font-size="7.5" font-weight="bold" fill="#78350f">${d.id}</text>
        `;
      })
      .join("");
  })();

  const rows = rooms
    .map(
      ([, r]) =>
        `<tr><td>${r.name}</td><td>${r.width}' × ${r.depth}'</td><td>${r.width * r.depth} sq.ft</td></tr>`
    )
    .join("");

  const windowRows = WINDOW_SCHEDULE.map((w) => {
    const p = getWindowPlacement(w);
    const placement = p
      ? `${p.startLabel} ${fmtFt(p.startDist)} | ${fmtFt(w.width)} | ${fmtFt(p.endDist)} ${p.endLabel}`
      : "—";
    return `<tr><td><strong>${w.id}</strong></td><td>${w.room} (${w.wall})</td><td>${w.width}' × ${w.height}'</td><td>${w.sill}' → ${(w.sill + w.height).toFixed(1)}'</td><td>${placement}</td></tr>`;
  }).join("");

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
            grid-template-columns: minmax(0, 1fr) 340px;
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
            ${doorMarks}
          </svg>
          <div class="tables">
            <table>
              <thead><tr><th>Room</th><th>Size</th><th>Area</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
            <table>
              <thead><tr><th>ID</th><th>Window</th><th>W × H</th><th>Sill → Top</th><th>Placement (End | W | End)</th></tr></thead>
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
