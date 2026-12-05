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
    .map(([, r]) => {
      const rx = sx(r.x - r.width / 2);
      const ry = sy(r.z - r.depth / 2);
      const rw = (r.width / spanX) * svgW;
      const rh = (r.depth / spanZ) * svgH;
      const fontSize = rw < 95 ? 8.5 : 10.5;
      const subSize = rw < 95 ? 7.5 : 9.5;
      return `
        <rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="#f8fafc" stroke="#0f172a" stroke-width="2" />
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

  const rows = rooms
    .map(
      ([, r]) =>
        `<tr><td>${r.name}</td><td>${r.width}' × ${r.depth}'</td><td>${r.width * r.depth} sq.ft</td></tr>`
    )
    .join("");

  const html = `
    <!doctype html>
    <html>
      <head>
        <title>First Floor Architectural Blueprint</title>
        <style>
          @page { margin: 10mm; }
          * { box-sizing: border-box; }
          body { font-family: system-ui, -apple-system, sans-serif; margin: 16px; color: #0f172a; }
          h1 { margin: 0 0 4px; font-size: 18px; }
          p { margin: 0 0 10px; color: #475569; font-size: 12px; }
          .wrap {
            display: grid;
            grid-template-columns: minmax(0, 1fr) 250px;
            gap: 16px;
            align-items: start;
          }
          svg {
            width: 100%;
            height: auto;
            max-height: 78vh;
            display: block;
            border: 1px solid #94a3b8;
            background: #fff;
          }
          table { border-collapse: collapse; width: 100%; font-size: 11px; }
          th, td { border: 1px solid #cbd5e1; padding: 5px 7px; text-align: left; }
          th { background: #f1f5f9; }
          @media (max-width: 720px), print and (orientation: portrait) {
            .wrap { grid-template-columns: 1fr; gap: 10px; }
            svg { max-height: 148mm; max-width: 100%; margin: 0 auto; }
            table { font-size: 10px; }
            th, td { padding: 3px 6px; }
          }
          @media print {
            body { margin: 0; }
            button { display: none; }
            @media (orientation: landscape) {
              svg { max-height: 158mm; }
            }
          }
        </style>
      </head>
      <body>
        <h1>First Floor Plan — Contractor Blueprint</h1>
        <p>Total Built-up Area: <strong>${totalArea} sq.ft</strong> · Estimated Tiles (+10%): <strong>${tileSqFt} sq.ft</strong> · Wall Height: <strong>${config.wallHeight}'</strong></p>
        <button onclick="window.print()" style="margin-bottom:12px;padding:8px 14px;cursor:pointer;">Print / Save as PDF</button>
        <div class="wrap">
          <svg viewBox="0 0 ${svgW} ${svgH}" preserveAspectRatio="xMidYMid meet">
            ${roomRects}
            ${furnRects}
          </svg>
          <table>
            <thead><tr><th>Room</th><th>Dimensions</th><th>Area</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </body>
    </html>
  `;

  const win = window.open("", "_blank", "width=960,height=860");
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}
