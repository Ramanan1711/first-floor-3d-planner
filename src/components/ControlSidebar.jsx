import React, { useState } from "react";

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
  hasUnsavedChanges,
  lastSavedAt
}) {
  const [selectedRoom, setSelectedRoom] = useState("hall");
  const [newItemType, setNewItemType] = useState("sofa");

  const updateRoomSize = (dimension, value) => {
    setConfig((prev) => ({
      ...prev,
      rooms: {
        ...prev.rooms,
        [selectedRoom]: {
          ...prev.rooms[selectedRoom],
          [dimension]: Number(value)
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

  return (
    <aside
      style={{
        width: "320px",
        minWidth: "320px",
        flexShrink: 0,
        height: "100%",
        padding: "20px",
        background: "#0d1117",
        color: "#fff",
        borderRight: "1px solid #30363d",
        overflowY: "auto"
      }}
    >
      <h2 style={{ marginTop: 0, marginBottom: "10px" }}>3D Floor Plan Customizer</h2>

      <div style={{ display: "flex", gap: "6px", marginBottom: "12px" }}>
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

      <div style={{ marginBottom: "16px", padding: "10px", background: "#161b22", borderRadius: "6px", border: "1px solid #30363d" }}>
        <div style={{ display: "flex", gap: "8px", marginBottom: "6px" }}>
          <button
            onClick={onSave}
            style={{
              flex: 2,
              padding: "9px 10px",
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
              padding: "9px 8px",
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
        <div style={{ fontSize: "12px", color: hasUnsavedChanges ? "#f2b84b" : "#8b949e" }}>
          {hasUnsavedChanges ? "● Unsaved changes" : lastSavedAt || "No saved changes yet"}
        </div>
      </div>

      <label style={{ display: "block", marginBottom: "8px" }}>
        <input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} /> Show Room Labels
      </label>

      <label style={{ display: "block", marginBottom: "8px" }}>
        <input
          type="checkbox"
          checked={showFrontElevation}
          onChange={(e) => setShowFrontElevation(e.target.checked)}
        />{" "}
        Show Front Elevation
      </label>

      <label style={{ display: "block", marginBottom: "12px" }}>
        <input
          type="checkbox"
          checked={showCeiling}
          onChange={(e) => setShowCeiling(e.target.checked)}
        />{" "}
        Show False Ceiling
      </label>

      <div style={{ marginBottom: "14px", padding: "10px", background: "#161b22", borderRadius: "6px", border: "1px solid #30363d" }}>
        <label style={{ display: "block", marginBottom: "6px", fontSize: "13px", fontWeight: "bold" }}>
          360° Room View:
        </label>
        <div style={{ display: "flex", gap: "6px" }}>
          <select
            value={focusedRoom}
            onChange={(e) => setFocusedRoom(e.target.value)}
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

      <label style={{ display: "block", marginBottom: "6px" }}>Select Room to Edit:</label>
      <select
        value={selectedRoom}
        onChange={(e) => setSelectedRoom(e.target.value)}
        style={{
          width: "100%",
          padding: "8px",
          marginBottom: "16px",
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

      <div style={{ marginBottom: "16px" }}>
        <label>Width: {currentRoom.width} ft</label>
        <input
          type="range" min="4" max="30" value={currentRoom.width}
          onChange={(e) => updateRoomSize("width", e.target.value)}
          style={{ width: "100%" }}
        />
        <label>Depth: {currentRoom.depth} ft</label>
        <input
          type="range" min="4" max="30" value={currentRoom.depth}
          onChange={(e) => updateRoomSize("depth", e.target.value)}
          style={{ width: "100%" }}
        />
      </div>

      <hr style={{ borderColor: "#30363d", margin: "16px 0" }} />
      <h3>Add Interior Furniture</h3>
      <select
        value={newItemType}
        onChange={(e) => setNewItemType(e.target.value)}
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
        <option value="sofa">Sofa / Seating</option>
        <option value="armchair">Armchair</option>
        <option value="coffeeTable">Coffee Table</option>
        <option value="bed">Bed</option>
        <option value="wardrobe">Wardrobe</option>
        <option value="table">Dining Table / Desk</option>
        <option value="appliance">Appliance / Unit</option>
      </select>
      <button
        onClick={addFurniture}
        style={{ width: "100%", padding: "10px", background: "#f2b84b", color: "#000", fontWeight: "bold", border: "none", cursor: "pointer" }}
      >
        + Place in {currentRoom.name}
      </button>

      <hr style={{ borderColor: "#30363d", margin: "16px 0" }} />
      <h3>Selected Furniture</h3>
      {selectedItem ? (
        <div style={{ background: "#161b22", padding: "12px", borderRadius: "6px", border: "1px solid #30363d" }}>
          <div style={{ fontWeight: "bold", textTransform: "capitalize", marginBottom: "6px" }}>
            {selectedItem.type} ({selectedItem.id})
          </div>
          <div style={{ fontSize: "13px", color: "#8b949e", marginBottom: "10px" }}>
            Position: X {selectedItem.x} ft, Z {selectedItem.z} ft
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={() => onRotateFurniture(selectedItem.id)}
              style={{ flex: 1, padding: "8px", background: "#238636", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}
            >
              Rotate 45°
            </button>
            <button
              onClick={() => onDeleteFurniture(selectedItem.id)}
              style={{ flex: 1, padding: "8px", background: "#da3633", color: "#fff", border: "none", borderRadius: "4px", cursor: "pointer" }}
            >
              Delete
            </button>
          </div>
        </div>
      ) : (
        <p style={{ fontSize: "13px", color: "#8b949e", margin: 0 }}>
          Click and drag any furniture item in the 3D view to reposition it.
        </p>
      )}
    </aside>
  );
}
