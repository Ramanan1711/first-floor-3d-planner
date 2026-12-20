import React, { useState, useRef } from "react";

const WALL_SWATCHES = [
  { label: "Warm Cream", color: "#efeae1" },
  { label: "Soft Greige", color: "#d8d0c5" },
  { label: "Sage Mist", color: "#d4dfd4" },
  { label: "Sky Slate", color: "#cfd9e3" },
  { label: "Terracotta", color: "#e3c5b7" }
];

const FLOOR_PRESETS = [
  { label: "Cream Marble", color: "#e8dfd5", roughness: 0.25 },
  { label: "Warm Wood", color: "#b88b5a", roughness: 0.55 },
  { label: "Dark Slate", color: "#3a3d40", roughness: 0.7 },
  { label: "Light Tile", color: "#dcd7cf", roughness: 0.35 }
];

const CABINET_SWATCHES = [
  { label: "Charcoal", color: "#3c4045" },
  { label: "Walnut", color: "#6e4b32" },
  { label: "Sage", color: "#526658" },
  { label: "Navy", color: "#2c3e55" },
  { label: "Off-White", color: "#e5e0d6" }
];

export default function ControlSidebar({
  config,
  setConfig,
  mode,
  setMode,
  showLabels,
  setShowLabels,
  showFrontElevation,
  setShowFrontElevation,
  showCeiling,
  setShowCeiling,
  showTerrace,
  setShowTerrace,
  showCompass,
  setShowCompass,
  showMep,
  setShowMep,
  showSecurity,
  setShowSecurity,
  showHuman,
  setShowHuman,
  humanRoom,
  setHumanRoom,
  snapshots,
  onSaveSnapshot,
  onLoadSnapshot,
  tourActive,
  setTourActive,
  onShareLink,
  shareStatus,
  timeOfDay,
  setTimeOfDay,
  sunHour,
  setSunHour,
  activeFloor,
  setActiveFloor,
  onApplyPreset,
  measureMode,
  setMeasureMode,
  onClearMeasure,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  walkMode,
  setWalkMode,
  focusedRoom,
  setFocusedRoom,
  autoRotate,
  setAutoRotate,
  selectedFurnitureId,
  onSelectFurniture,
  onRotateFurniture,
  onDeleteFurniture,
  onSave,
  onReset,
  onScreenshot,
  onBlueprint,
  onExportJson,
  onImportJson,
  hasUnsavedChanges,
  lastSavedAt
}) {
  const [selectedRoom, setSelectedRoom] = useState("hall");
  const [newItemType, setNewItemType] = useState("sofa");
  const [showEstimator, setShowEstimator] = useState(false);
  const [showVastu, setShowVastu] = useState(false);
  const [tileRate, setTileRate] = useState(120);
  const [paintRate, setPaintRate] = useState(35);
  const [customKind, setCustomKind] = useState("partition");
  const [selectedOpening, setSelectedOpening] = useState("masterDoor");
  const fileInputRef = useRef(null);

  const OPENING_META = {
    hallDoor: { label: "Main Hall Door", min: -5, max: 6.2, def: 5.76 },
    masterDoor: { label: "Master Bedroom Door", min: -5, max: 6.2, def: 5.6 },
    bed2Door: { label: "Bedroom 2 Door", min: 2.5, max: 6.2, def: 5.2 },
    kitchenDoor: { label: "Kitchen Door", min: 1.8, max: 3.8, def: 3.3 },
    hallWindow: { label: "Hall Window", min: -4, max: 4, def: -1 },
    diningWindow: { label: "Dining Window", min: -1.5, max: 1.5, def: 0 },
    staircaseWindow: { label: "Staircase Window", min: -1, max: 1, def: 0 }
  };

  const applyRoomTemplate = (roomKey, template) => {
    setConfig((prev) => {
      const others = prev.furniture.filter((f) => f.room !== roomKey);
      let nextRoomFurn = [];
      if (roomKey === "hall" && template === "u10") {
        nextRoomFurn = [
          { id: "hall-sofa", type: "sofa", room: "hall", x: -2.0, z: 13.7, w: 11.5, d: 3.2, rotation: Math.PI, isUShape: true },
          { id: "hall-coffee-table", type: "coffeeTable", room: "hall", x: -2.0, z: 8.7, w: 4.0, d: 2.4, rotation: 0, hasRug: true }
        ];
      } else if (roomKey === "hall" && template === "lshape") {
        nextRoomFurn = [
          { id: "hall-sofa", type: "sofa", room: "hall", x: -2.5, z: 11.2, w: 8, d: 3.5, rotation: Math.PI, isChaise: true },
          { id: "hall-coffee-table", type: "coffeeTable", room: "hall", x: -2.5, z: 5.5, w: 3.6, d: 2.2, rotation: 0, hasRug: true },
          { id: "hall-armchair", type: "armchair", room: "hall", x: 2.5, z: 5.5, w: 2.4, d: 2.4, rotation: -Math.PI / 2 }
        ];
      } else if (roomKey === "bedroom2" && template === "king") {
        nextRoomFurn = [
          { id: "bed-2", type: "bed", room: "bedroom2", x: 15.9, z: -8.5, w: 6, d: 5.5, rotation: -Math.PI / 2, hasNightstands: true, hasRug: true },
          { id: "bed2-armchair", type: "armchair", room: "bedroom2", x: 13.45, z: -15.0, w: 2.3, d: 2.3, rotation: 0 },
          { id: "bed2-wardrobe", type: "wardrobe", room: "bedroom2", x: 15.3, z: -1.5, w: 7, d: 1.5, rotation: Math.PI, isLuxuryVanity: true }
        ];
      } else if (roomKey === "bedroom2" && template === "twin") {
        nextRoomFurn = [
          { id: "bed-2a", type: "bed", room: "bedroom2", x: 15.9, z: -11.8, w: 3.6, d: 5.5, rotation: -Math.PI / 2, hasRug: true },
          { id: "bed-2b", type: "bed", room: "bedroom2", x: 15.9, z: -6.2, w: 3.6, d: 5.5, rotation: -Math.PI / 2, hasRug: true },
          { id: "bed2-wardrobe", type: "wardrobe", room: "bedroom2", x: 15.3, z: -1.5, w: 7, d: 1.5, rotation: Math.PI, isLuxuryVanity: true }
        ];
      }
      return { ...prev, furniture: [...others, ...nextRoomFurn] };
    });
  };

  const updateRoomField = (field, value) => {
    setConfig((prev) => ({
      ...prev,
      rooms: {
        ...prev.rooms,
        [selectedRoom]: {
          ...prev.rooms[selectedRoom],
          [field]: value
        }
      }
    }));
  };

  const applyFloorPreset = (preset) => {
    setConfig((prev) => ({
      ...prev,
      rooms: {
        ...prev.rooms,
        [selectedRoom]: {
          ...prev.rooms[selectedRoom],
          floorColor: preset.color,
          floorRoughness: preset.roughness
        }
      }
    }));
  };

  const addFurniture = () => {
    const target = config.rooms[selectedRoom];
    const defaults = {
      sofa: { w: 7, d: 3.5 },
      armchair: { w: 2.3, d: 2.3 },
      coffeeTable: { w: 3.6, d: 2.2 },
      bed: { w: 6, d: 6 },
      wardrobe: { w: 5.5, d: 1.5 },
      studyDesk: { w: 3.6, d: 1.8 },
      table: { w: 5.5, d: 3.5 },
      appliance: { w: 2.2, d: 2.2 }
    };
    const dims = defaults[newItemType] || { w: 4, d: 3 };
    const newId = `${newItemType}-${Date.now()}`;

    setConfig((prev) => ({
      ...prev,
      furniture: [
        ...prev.furniture,
        {
          id: newId,
          type: newItemType,
          room: selectedRoom,
          x: target.x,
          z: target.z,
          w: dims.w,
          d: dims.d,
          rotation: 0
        }
      ]
    }));
    onSelectFurniture(newId);
  };

  const currentRoom = config.rooms[selectedRoom];
  const selectedItem = config.furniture.find((f) => f.id === selectedFurnitureId);

  // Live Area & Material Estimates
  const roomStats = Object.entries(config.rooms).map(([key, r]) => {
    const area = r.width * r.depth;
    const isBalcony = key === "masterBalcony" || key === "bed2Balcony";
    const wallArea = isBalcony ? 0 : Math.round(2 * (r.width + r.depth) * config.wallHeight * 0.85);
    return { key, name: r.name, area, wallArea, isBalcony };
  });
  const totalArea = roomStats.reduce((sum, r) => sum + r.area, 0);
  const indoorArea = roomStats.filter((r) => !r.isBalcony).reduce((sum, r) => sum + r.area, 0);
  const tileWithWastage = Math.ceil(totalArea * 1.1);
  const totalPaintSqFt = roomStats.reduce((sum, r) => sum + r.wallArea, 0);
  const paintLiters = Math.ceil((totalPaintSqFt * 2) / 110);

  return (
    <aside
      style={{
        width: "330px",
        minWidth: "330px",
        flexShrink: 0,
        height: "100%",
        padding: "18px",
        background: "#0d1117",
        color: "#fff",
        borderRight: "1px solid #30363d",
        overflowY: "auto"
      }}
    >
      <h2 style={{ marginTop: 0, marginBottom: "10px", fontSize: "19px" }}>3D Floor Plan Customizer</h2>

      {/* Mode Switcher */}
      <div style={{ display: "flex", gap: "6px", marginBottom: "10px" }}>
        <button
          onClick={() => setMode("view")}
          style={{
            flex: 1,
            padding: "8px",
            background: mode === "view" ? "#1f6feb" : "#21262d",
            color: "#fff",
            fontWeight: "bold",
            border: "1px solid #30363d",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          View Mode
        </button>
        <button
          onClick={() => setMode("edit")}
          style={{
            flex: 1,
            padding: "8px",
            background: mode === "edit" ? "#1f6feb" : "#21262d",
            color: "#fff",
            fontWeight: "bold",
            border: "1px solid #30363d",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          Edit Mode
        </button>
      </div>

      {/* Save, Reset, Undo & Redo */}
      <div style={{ marginBottom: "12px", padding: "10px", background: "#161b22", borderRadius: "6px", border: "1px solid #30363d" }}>
        <div style={{ display: "flex", gap: "6px", marginBottom: "6px" }}>
          <button
            onClick={onSave}
            style={{
              flex: 2,
              padding: "8px 10px",
              background: hasUnsavedChanges ? "#238636" : "#1f6feb",
              color: "#fff",
              fontWeight: "bold",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            {hasUnsavedChanges ? "Save Changes" : "Saved ✓"}
          </button>
          <button
            onClick={onReset}
            title="Reset to default floor plan"
            style={{
              flex: 1,
              padding: "8px",
              background: "#21262d",
              color: "#c9d1d9",
              border: "1px solid #30363d",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Reset
          </button>
        </div>
        <div style={{ display: "flex", gap: "6px", marginBottom: "6px" }}>
          <button
            onClick={onUndo}
            disabled={!canUndo}
            style={{
              flex: 1,
              padding: "5px",
              background: "#21262d",
              color: canUndo ? "#fff" : "#484f58",
              border: "1px solid #30363d",
              borderRadius: "4px",
              cursor: canUndo ? "pointer" : "not-allowed",
              fontSize: "12px"
            }}
          >
            ↩ Undo
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            style={{
              flex: 1,
              padding: "5px",
              background: "#21262d",
              color: canRedo ? "#fff" : "#484f58",
              border: "1px solid #30363d",
              borderRadius: "4px",
              cursor: canRedo ? "pointer" : "not-allowed",
              fontSize: "12px"
            }}
          >
            ↪ Redo
          </button>
          <button
            onClick={() => {
              setMeasureMode((m) => !m);
              if (measureMode) onClearMeasure();
            }}
            style={{
              flex: 1,
              padding: "5px",
              background: measureMode ? "#ca8a04" : "#21262d",
              color: "#fff",
              border: "1px solid #30363d",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "12px"
            }}
          >
            {measureMode ? "Done 📏" : "📏 Tape"}
          </button>
        </div>
        <div style={{ fontSize: "12px", color: hasUnsavedChanges ? "#f2b84b" : "#8b949e" }}>
          {hasUnsavedChanges ? "● Unsaved changes" : lastSavedAt || "No saved changes yet"}
        </div>
      </div>

      {/* Floor Switcher & Scene Presets */}
      <div style={{ display: "flex", gap: "6px", marginBottom: "10px" }}>
        <select
          value={activeFloor}
          onChange={(e) => setActiveFloor(e.target.value)}
          style={{
            flex: 1,
            padding: "6px",
            background: "#161b22",
            color: "#fff",
            border: "1px solid #30363d",
            borderRadius: "4px",
            fontSize: "12px"
          }}
        >
          <option value="ground">Ground Floor</option>
          <option value="first">First Floor</option>
          <option value="terrace">Terrace Roof</option>
        </select>
        <select
          defaultValue=""
          onChange={(e) => {
            if (e.target.value) onApplyPreset(e.target.value);
            e.target.value = "";
          }}
          style={{
            flex: 1,
            padding: "6px",
            background: "#161b22",
            color: "#fff",
            border: "1px solid #30363d",
            borderRadius: "4px",
            fontSize: "12px"
          }}
        >
          <option value="" disabled>Scene Presets</option>
          <option value="evening">Evening Party</option>
          <option value="movie">Movie Night</option>
          <option value="morning">Morning Breeze</option>
        </select>
      </div>

      {timeOfDay === "day" && (
        <div style={{ marginBottom: "10px", fontSize: "12px" }}>
          <label>Sun Time: {sunHour}:00</label>
          <input
            type="range"
            min="6"
            max="18"
            step="0.5"
            value={sunHour}
            onChange={(e) => setSunHour(Number(e.target.value))}
            style={{ width: "100%" }}
          />
        </div>
      )}

      {/* Lighting, Walk-Through & Toggles */}
      <div style={{ display: "flex", gap: "6px", marginBottom: "10px" }}>
        <button
          onClick={() => setTimeOfDay(timeOfDay === "day" ? "night" : "day")}
          style={{
            flex: 1,
            padding: "7px",
            background: timeOfDay === "night" ? "#312e81" : "#21262d",
            color: "#fff",
            border: "1px solid #30363d",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "13px"
          }}
        >
          {timeOfDay === "night" ? "🌙 Night Mode" : "☀️ Day Mode"}
        </button>
        <button
          onClick={() => setWalkMode((prev) => !prev)}
          style={{
            flex: 1,
            padding: "7px",
            background: walkMode ? "#0d9488" : "#21262d",
            color: "#fff",
            border: "1px solid #30363d",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "13px"
          }}
        >
          {walkMode ? "Exit Walk" : "🚶 Walk-Through"}
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", marginBottom: "12px", fontSize: "13px" }}>
        <label style={{ cursor: "pointer" }}>
          <input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} /> Labels
        </label>
        <label style={{ cursor: "pointer" }}>
          <input type="checkbox" checked={showCeiling} onChange={(e) => setShowCeiling(e.target.checked)} /> False Ceiling
        </label>
        <label style={{ cursor: "pointer" }}>
          <input type="checkbox" checked={showFrontElevation} onChange={(e) => setShowFrontElevation(e.target.checked)} /> Front Elevation
        </label>
        <label style={{ cursor: "pointer" }}>
          <input type="checkbox" checked={showTerrace} onChange={(e) => setShowTerrace(e.target.checked)} /> Terrace Roof
        </label>
        <label style={{ cursor: "pointer" }}>
          <input type="checkbox" checked={showCompass} onChange={(e) => setShowCompass(e.target.checked)} /> Compass
        </label>
        <label style={{ cursor: "pointer" }}>
          <input type="checkbox" checked={showMep} onChange={(e) => setShowMep(e.target.checked)} /> MEP X-Ray
        </label>
        <label style={{ cursor: "pointer" }}>
          <input type="checkbox" checked={showSecurity} onChange={(e) => setShowSecurity(e.target.checked)} /> 🔒 Security
        </label>
        <label style={{ cursor: "pointer" }}>
          <input type="checkbox" checked={showHuman} onChange={(e) => setShowHuman(e.target.checked)} /> 🧍 Human Scale
        </label>
      </div>

      {showHuman && (
        <div style={{ marginBottom: "10px", display: "flex", alignItems: "center", gap: "6px", fontSize: "12px" }}>
          <span>Human Room:</span>
          <select
            value={humanRoom}
            onChange={(e) => setHumanRoom(e.target.value)}
            style={{
              flex: 1,
              padding: "5px",
              background: "#161b22",
              color: "#fff",
              border: "1px solid #30363d",
              borderRadius: "4px",
              fontSize: "12px"
            }}
          >
            <option value="all">All Rooms</option>
            {Object.entries(config.rooms).map(([key, room]) => (
              <option key={key} value={key}>
                {room.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Design Snapshots (Option A / B / C) */}
      <div style={{ marginBottom: "10px", padding: "8px", background: "#161b22", borderRadius: "6px", border: "1px solid #30363d" }}>
        <div style={{ fontSize: "12px", fontWeight: "bold", marginBottom: "6px" }}>Design Snapshots (Compare):</div>
        <div style={{ display: "flex", gap: "4px" }}>
          {["Option A", "Option B", "Option C"].map((slot) => {
            const hasSlot = Boolean(snapshots?.[slot]);
            return (
              <div key={slot} style={{ flex: 1, display: "flex", flexDirection: "column", gap: "3px" }}>
                <button
                  onClick={() => onLoadSnapshot(slot)}
                  disabled={!hasSlot}
                  style={{
                    padding: "4px",
                    background: hasSlot ? "#1f6feb" : "#21262d",
                    color: hasSlot ? "#fff" : "#6e7681",
                    border: "1px solid #30363d",
                    borderRadius: "4px",
                    cursor: hasSlot ? "pointer" : "not-allowed",
                    fontSize: "11px"
                  }}
                >
                  {slot}
                </button>
                <button
                  onClick={() => onSaveSnapshot(slot)}
                  style={{
                    padding: "2px",
                    background: "#0d1117",
                    color: "#8b949e",
                    border: "1px solid #30363d",
                    borderRadius: "3px",
                    cursor: "pointer",
                    fontSize: "10px"
                  }}
                >
                  Save
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: "flex", gap: "6px", marginBottom: "10px" }}>
        <button
          onClick={() => setTourActive((t) => !t)}
          style={{
            flex: 1,
            padding: "6px",
            background: tourActive ? "#16a34a" : "#21262d",
            color: "#fff",
            border: "1px solid #30363d",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "12px"
          }}
        >
          {tourActive ? "⏹ Stop Tour" : "▶ Guided Tour"}
        </button>
        <button
          onClick={onShareLink}
          style={{
            flex: 1,
            padding: "6px",
            background: "#21262d",
            color: "#fff",
            border: "1px solid #30363d",
            borderRadius: "4px",
            cursor: "pointer",
            fontSize: "12px"
          }}
        >
          {shareStatus || "🔗 Share Link"}
        </button>
      </div>

      {/* 360 Room Camera */}
      <div style={{ marginBottom: "14px", padding: "10px", background: "#161b22", borderRadius: "6px", border: "1px solid #30363d" }}>
        <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "bold" }}>
          360° Room View:
        </label>
        <div style={{ display: "flex", gap: "6px" }}>
          <select
            value={focusedRoom}
            onChange={(e) => {
              setWalkMode(false);
              setFocusedRoom(e.target.value);
            }}
            style={{
              flex: 1,
              padding: "6px 8px",
              background: "#0d1117",
              color: "#fff",
              border: "1px solid #30363d",
              borderRadius: "4px"
            }}
          >
            <option value="all">Full House</option>
            {Object.entries(config.rooms).map(([key, room]) => (
              <option key={key} value={key}>
                {room.name}
              </option>
            ))}
          </select>
          <button
            onClick={() => setAutoRotate((prev) => !prev)}
            style={{
              padding: "6px 10px",
              background: autoRotate ? "#1f6feb" : "#21262d",
              color: "#fff",
              border: "1px solid #30363d",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            {autoRotate ? "Stop" : "360°"}
          </button>
        </div>
      </div>

      {/* Room Dimensions & Materials */}
      <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "bold" }}>
        Edit Room & Materials:
      </label>
      <select
        value={selectedRoom}
        onChange={(e) => setSelectedRoom(e.target.value)}
        style={{
          width: "100%",
          padding: "8px",
          marginBottom: "10px",
          background: "#161b22",
          color: "#fff",
          border: "1px solid #30363d",
          borderRadius: "4px"
        }}
      >
        {Object.entries(config.rooms).map(([key, room]) => (
          <option key={key} value={key}>{room.name}</option>
        ))}
      </select>

      <div style={{ marginBottom: "12px", fontSize: "13px" }}>
        <label>Width: {currentRoom.width} ft</label>
        <input
          type="range" min="4" max="30" value={currentRoom.width}
          onChange={(e) => updateRoomField("width", Number(e.target.value))}
          style={{ width: "100%" }}
        />
        <label>Depth: {currentRoom.depth} ft</label>
        <input
          type="range" min="4" max="30" value={currentRoom.depth}
          onChange={(e) => updateRoomField("depth", Number(e.target.value))}
          style={{ width: "100%" }}
        />

        {/* Wall Paint Picker */}
        <div style={{ marginTop: "8px" }}>
          <div style={{ marginBottom: "4px", color: "#c9d1d9" }}>Wall Paint:</div>
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            {WALL_SWATCHES.map((s) => (
              <button
                key={s.color}
                title={s.label}
                onClick={() => updateRoomField("wallColor", s.color)}
                style={{
                  width: "22px",
                  height: "22px",
                  borderRadius: "50%",
                  background: s.color,
                  border: (currentRoom.wallColor || "#efeae1") === s.color ? "2px solid #f2b84b" : "1px solid #4b5563",
                  cursor: "pointer"
                }}
              />
            ))}
            <input
              type="color"
              value={currentRoom.wallColor || "#efeae1"}
              onChange={(e) => updateRoomField("wallColor", e.target.value)}
              style={{ width: "28px", height: "22px", border: "none", background: "transparent", cursor: "pointer" }}
            />
          </div>
        </div>

        {/* Floor Finish Picker */}
        <div style={{ marginTop: "8px" }}>
          <div style={{ marginBottom: "4px", color: "#c9d1d9" }}>Floor Finish:</div>
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            {FLOOR_PRESETS.map((p) => (
              <button
                key={p.label}
                title={p.label}
                onClick={() => applyFloorPreset(p)}
                style={{
                  width: "22px",
                  height: "22px",
                  borderRadius: "4px",
                  background: p.color,
                  border: currentRoom.floorColor === p.color ? "2px solid #f2b84b" : "1px solid #4b5563",
                  cursor: "pointer"
                }}
              />
            ))}
            <input
              type="color"
              value={currentRoom.floorColor}
              onChange={(e) => updateRoomField("floorColor", e.target.value)}
              style={{ width: "28px", height: "22px", border: "none", background: "transparent", cursor: "pointer" }}
            />
          </div>
        </div>

        {/* Kitchen Cabinet Picker */}
        {selectedRoom === "kitchen" && (
          <div style={{ marginTop: "8px" }}>
            <div style={{ marginBottom: "4px", color: "#c9d1d9" }}>Kitchen Cabinets:</div>
            <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
              {CABINET_SWATCHES.map((c) => (
                <button
                  key={c.color}
                  title={c.label}
                  onClick={() => setConfig((prev) => ({ ...prev, kitchenCabinetColor: c.color }))}
                  style={{
                    width: "22px",
                    height: "22px",
                    borderRadius: "4px",
                    background: c.color,
                    border: (config.kitchenCabinetColor || "#3c4045") === c.color ? "2px solid #f2b84b" : "1px solid #4b5563",
                    cursor: "pointer"
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Room Layout Templates */}
        {(selectedRoom === "hall" || selectedRoom === "bedroom2") && (
          <div style={{ marginTop: "8px" }}>
            <div style={{ marginBottom: "4px", color: "#c9d1d9" }}>Layout Templates:</div>
            <div style={{ display: "flex", gap: "6px" }}>
              {selectedRoom === "hall" ? (
                <>
                  <button
                    onClick={() => applyRoomTemplate("hall", "u10")}
                    style={{ flex: 1, padding: "5px", background: "#21262d", color: "#fff", border: "1px solid #30363d", borderRadius: "4px", cursor: "pointer", fontSize: "11px" }}
                  >
                    10-Seater U-Sofa
                  </button>
                  <button
                    onClick={() => applyRoomTemplate("hall", "lshape")}
                    style={{ flex: 1, padding: "5px", background: "#21262d", color: "#fff", border: "1px solid #30363d", borderRadius: "4px", cursor: "pointer", fontSize: "11px" }}
                  >
                    L-Sofa + Chair
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => applyRoomTemplate("bedroom2", "king")}
                    style={{ flex: 1, padding: "5px", background: "#21262d", color: "#fff", border: "1px solid #30363d", borderRadius: "4px", cursor: "pointer", fontSize: "11px" }}
                  >
                    King Bed
                  </button>
                  <button
                    onClick={() => applyRoomTemplate("bedroom2", "twin")}
                    style={{ flex: 1, padding: "5px", background: "#21262d", color: "#fff", border: "1px solid #30363d", borderRadius: "4px", cursor: "pointer", fontSize: "11px" }}
                  >
                    Twin Beds
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <hr style={{ borderColor: "#30363d", margin: "12px 0" }} />
      <h3 style={{ margin: "0 0 8px", fontSize: "15px" }}>Add Interior Furniture</h3>
      <select
        value={newItemType}
        onChange={(e) => setNewItemType(e.target.value)}
        style={{
          width: "100%",
          padding: "7px",
          marginBottom: "8px",
          background: "#161b22",
          color: "#fff",
          border: "1px solid #30363d",
          borderRadius: "4px"
        }}
      >
        <option value="sofa">Sofa / Seating</option>
        <option value="armchair">Armchair</option>
        <option value="coffeeTable">Coffee Table</option>
        <option value="bed">Bed</option>
        <option value="wardrobe">Wardrobe</option>
        <option value="studyDesk">Study Desk & Chair</option>
        <option value="table">Dining Table / Desk</option>
        <option value="appliance">Appliance / Unit</option>
      </select>
      <button
        onClick={addFurniture}
        style={{ width: "100%", padding: "9px", background: "#f2b84b", color: "#000", fontWeight: "bold", border: "none", borderRadius: "4px", cursor: "pointer" }}
      >
        + Place in {currentRoom.name}
      </button>

      {/* Selected Furniture */}
      <hr style={{ borderColor: "#30363d", margin: "12px 0" }} />
      <h3 style={{ margin: "0 0 8px", fontSize: "15px" }}>Selected Furniture</h3>
      {selectedItem ? (
        <div style={{ background: "#161b22", padding: "10px", borderRadius: "6px", border: "1px solid #30363d" }}>
          <div style={{ fontWeight: "bold", textTransform: "capitalize", marginBottom: "4px", fontSize: "13px" }}>
            {selectedItem.type} ({selectedItem.id})
          </div>
          <div style={{ fontSize: "12px", color: "#8b949e", marginBottom: "8px" }}>
            Position: X {selectedItem.x} ft, Z {selectedItem.z} ft
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={() => onRotateFurniture(selectedItem.id)}
              style={{ flex: 1, padding: "7px", background: "#238636", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}
            >
              Rotate 45°
            </button>
            <button
              onClick={() => onDeleteFurniture(selectedItem.id)}
              style={{ flex: 1, padding: "7px", background: "#da3633", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}
            >
              Delete
            </button>
          </div>
        </div>
      ) : (
        <p style={{ fontSize: "12px", color: "#8b949e", margin: 0 }}>
          Click and drag any furniture item in the 3D view to reposition it.
        </p>
      )}

      {/* Area, Material & Budget Estimator */}
      <hr style={{ borderColor: "#30363d", margin: "12px 0" }} />
      <div style={{ background: "#161b22", padding: "10px", borderRadius: "6px", border: "1px solid #30363d" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: "bold", fontSize: "13px" }}>Area & Budget Estimator</span>
          <button
            onClick={() => setShowEstimator((prev) => !prev)}
            style={{ background: "transparent", color: "#58a6ff", border: "none", cursor: "pointer", fontSize: "12px" }}
          >
            {showEstimator ? "Hide" : "Details"}
          </button>
        </div>
        <div style={{ fontSize: "12px", color: "#c9d1d9", marginTop: "6px", lineHeight: 1.5 }}>
          <div>Built-up: <strong>{totalArea} sq.ft</strong> (Indoor {indoorArea} sq.ft)</div>
          <div>Tiles (+10%): <strong>{tileWithWastage} sq.ft</strong> · Paint: <strong>{paintLiters} L</strong></div>
          <div>
            Est. Budget:{" "}
            <strong style={{ color: "#4ade80" }}>
              ₹{(tileWithWastage * tileRate + totalPaintSqFt * paintRate + 350000).toLocaleString()}
            </strong>
          </div>
        </div>
        {showEstimator && (
          <div style={{ marginTop: "8px", borderTop: "1px solid #30363d", paddingTop: "6px", fontSize: "11px", color: "#8b949e" }}>
            <div style={{ display: "flex", gap: "6px", marginBottom: "6px" }}>
              <label style={{ flex: 1 }}>
                Tile ₹/sqft
                <input
                  type="number"
                  value={tileRate}
                  onChange={(e) => setTileRate(Number(e.target.value) || 0)}
                  style={{ width: "100%", background: "#0d1117", color: "#fff", border: "1px solid #30363d", padding: "3px" }}
                />
              </label>
              <label style={{ flex: 1 }}>
                Paint ₹/sqft
                <input
                  type="number"
                  value={paintRate}
                  onChange={(e) => setPaintRate(Number(e.target.value) || 0)}
                  style={{ width: "100%", background: "#0d1117", color: "#fff", border: "1px solid #30363d", padding: "3px" }}
                />
              </label>
            </div>
            {roomStats.map((r) => (
              <div key={r.key} style={{ display: "flex", justifyContent: "space-between", padding: "2px 0" }}>
                <span>{r.name}</span>
                <span>{r.area} sq.ft</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Vastu Check Panel */}
      <div style={{ marginTop: "10px", background: "#161b22", padding: "10px", borderRadius: "6px", border: "1px solid #30363d" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: "bold", fontSize: "13px" }}>Compass & Vastu Check</span>
          <button
            onClick={() => setShowVastu((v) => !v)}
            style={{ background: "transparent", color: "#58a6ff", border: "none", cursor: "pointer", fontSize: "12px" }}
          >
            {showVastu ? "Hide" : "Show"}
          </button>
        </div>
        {showVastu && (
          <div style={{ marginTop: "6px", fontSize: "11px", color: "#c9d1d9", lineHeight: 1.5 }}>
            <div>✓ <strong>Kitchen (SE)</strong>: Ideal Agni corner</div>
            <div>✓ <strong>Pooja Niche (E/NE)</strong>: East/North aligned</div>
            <div>• <strong>Master Bed (NW)</strong>: Headboard West-facing</div>
            <div>• <strong>Main Entry (S)</strong>: South staircase entrance</div>
          </div>
        )}
      </div>

      {/* Custom Walls & Openings */}
      <div style={{ marginTop: "10px", background: "#161b22", padding: "10px", borderRadius: "6px", border: "1px solid #30363d" }}>
        <div style={{ fontWeight: "bold", fontSize: "13px", marginBottom: "6px" }}>Custom Wall / Opening</div>
        <div style={{ display: "flex", gap: "6px" }}>
          <select
            value={customKind}
            onChange={(e) => setCustomKind(e.target.value)}
            style={{ flex: 1, padding: "5px", background: "#0d1117", color: "#fff", border: "1px solid #30363d", borderRadius: "4px", fontSize: "12px" }}
          >
            <option value="partition">Partition Wall</option>
            <option value="door">Custom Door</option>
            <option value="window">Custom Window</option>
          </select>
          <button
            onClick={() =>
              setConfig((prev) => ({
                ...prev,
                customWalls: [
                  ...(prev.customWalls || []),
                  { id: `cw-${Date.now()}`, kind: customKind, x: currentRoom.x, z: currentRoom.z, width: 5, rotation: 0 }
                ]
              }))
            }
            style={{ padding: "5px 10px", background: "#238636", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}
          >
            + Add
          </button>
        </div>
        {(config.customWalls || []).length > 0 && (
          <button
            onClick={() => setConfig((prev) => ({ ...prev, customWalls: (prev.customWalls || []).slice(0, -1) }))}
            style={{ marginTop: "6px", width: "100%", padding: "4px", background: "#21262d", color: "#f87171", border: "1px solid #30363d", borderRadius: "4px", cursor: "pointer", fontSize: "11px" }}
          >
            Remove Last Custom Wall ({config.customWalls.length})
          </button>
        )}
      </div>

      {/* Door / Window Position Slider */}
      <div style={{ marginTop: "10px", background: "#161b22", padding: "10px", borderRadius: "6px", border: "1px solid #30363d" }}>
        <div style={{ fontWeight: "bold", fontSize: "13px", marginBottom: "6px" }}>Slide Door / Window</div>
        <select
          value={selectedOpening}
          onChange={(e) => setSelectedOpening(e.target.value)}
          style={{ width: "100%", padding: "5px", marginBottom: "6px", background: "#0d1117", color: "#fff", border: "1px solid #30363d", borderRadius: "4px", fontSize: "12px" }}
        >
          {Object.entries(OPENING_META).map(([k, m]) => (
            <option key={k} value={k}>{m.label}</option>
          ))}
        </select>
        <input
          type="range"
          min={OPENING_META[selectedOpening].min}
          max={OPENING_META[selectedOpening].max}
          step="0.2"
          value={config.openingOffsets?.[selectedOpening] ?? OPENING_META[selectedOpening].def}
          onChange={(e) =>
            setConfig((prev) => ({
              ...prev,
              openingOffsets: {
                ...(prev.openingOffsets || {}),
                [selectedOpening]: Number(e.target.value)
              }
            }))
          }
          style={{ width: "100%" }}
        />
      </div>

      {/* Screenshot & Export / Import */}
      <div style={{ display: "flex", gap: "6px", marginTop: "12px" }}>
        <button
          onClick={onScreenshot}
          style={{ flex: 1, padding: "7px", background: "#21262d", color: "#fff", border: "1px solid #30363d", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}
        >
          📸 PNG
        </button>
        <button
          onClick={onBlueprint}
          style={{ flex: 1, padding: "7px", background: "#21262d", color: "#fff", border: "1px solid #30363d", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}
        >
          📐 Print
        </button>
        <button
          onClick={onExportJson}
          style={{ flex: 1, padding: "7px", background: "#21262d", color: "#fff", border: "1px solid #30363d", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}
        >
          ⬇ JSON
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          style={{ flex: 1, padding: "7px", background: "#21262d", color: "#fff", border: "1px solid #30363d", borderRadius: "4px", cursor: "pointer", fontSize: "12px" }}
        >
          ⬆ Import
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          style={{ display: "none" }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onImportJson(file);
            e.target.value = "";
          }}
        />
      </div>
    </aside>
  );
}
