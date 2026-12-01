import React, { useState } from "react";

export default function ControlSidebar({ config, setConfig, showLabels, setShowLabels }) {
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
    setConfig((prev) => ({
      ...prev,
      furniture: [
        ...prev.furniture,
        {
          id: `${newItemType}-${Date.now()}`,
          type: newItemType,
          room: selectedRoom,
          x: target.x,
          z: target.z,
          w: 4,
          d: 3,
          rotation: 0
        }
      ]
    }));
  };

  const currentRoom = config.rooms[selectedRoom];

  return (
    <aside style={{ width: "320px", padding: "20px", background: "#0d1117", color: "#fff", overflowY: "auto" }}>
      <h2 style={{ marginTop: 0 }}>3D Floor Plan Customizer</h2>

      <label style={{ display: "block", marginBottom: "12px" }}>
        <input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} /> Show Room Labels
      </label>

      <label style={{ display: "block", marginBottom: "6px" }}>Select Room to Edit:</label>
      <select
        value={selectedRoom}
        onChange={(e) => setSelectedRoom(e.target.value)}
        style={{ width: "100%", padding: "8px", marginBottom: "16px" }}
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
        style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
      >
        <option value="sofa">Sofa / Seating</option>
        <option value="bed">Bed</option>
        <option value="table">Table / Desk</option>
        <option value="appliance">Appliance / Unit</option>
      </select>
      <button
        onClick={addFurniture}
        style={{ width: "100%", padding: "10px", background: "#f2b84b", color: "#000", fontWeight: "bold", border: "none", cursor: "pointer" }}
      >
        + Place in {currentRoom.name}
      </button>
    </aside>
  );
}
