import React, { useState, useCallback } from "react";
import { initialHouseConfig } from "./data/houseConfig";
import HouseScene from "./components/HouseScene";
import ControlSidebar from "./components/ControlSidebar";

const STORAGE_KEY = "dream-house-floor-plan-v1";

function loadSavedConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialHouseConfig;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.rooms && Array.isArray(parsed.furniture)) {
      return parsed;
    }
  } catch {
    // Fall back to default config if stored data is corrupted or unavailable
  }
  return initialHouseConfig;
}

export default function App() {
  const [config, setConfig] = useState(loadSavedConfig);
  const [mode, setMode] = useState("view");
  const [showLabels, setShowLabels] = useState(true);
  const [showFrontElevation, setShowFrontElevation] = useState(true);
  const [showCeiling, setShowCeiling] = useState(true);
  const [focusedRoom, setFocusedRoom] = useState("all");
  const [autoRotate, setAutoRotate] = useState(false);
  const [selectedFurnitureId, setSelectedFurnitureId] = useState(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) ? "Loaded from saved layout" : null;
    } catch {
      return null;
    }
  });

  const updateConfig = useCallback((updater) => {
    setConfig((prev) => (typeof updater === "function" ? updater(prev) : updater));
    setHasUnsavedChanges(true);
  }, []);

  const handleSave = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      setHasUnsavedChanges(false);
      setLastSavedAt(`Saved at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`);
    } catch {
      setLastSavedAt("Save failed (storage unavailable)");
    }
  }, [config]);

  const handleReset = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setConfig(initialHouseConfig);
    setSelectedFurnitureId(null);
    setHasUnsavedChanges(false);
    setLastSavedAt("Reset to default layout");
  }, []);

  const handleMoveFurniture = useCallback(
    (id, x, z) => {
      updateConfig((prev) => ({
        ...prev,
        furniture: prev.furniture.map((item) =>
          item.id === id ? { ...item, x, z } : item
        )
      }));
    },
    [updateConfig]
  );

  const handleRotateFurniture = useCallback(
    (id) => {
      updateConfig((prev) => ({
        ...prev,
        furniture: prev.furniture.map((item) =>
          item.id === id ? { ...item, rotation: item.rotation + Math.PI / 4 } : item
        )
      }));
    },
    [updateConfig]
  );

  const handleDeleteFurniture = useCallback(
    (id) => {
      updateConfig((prev) => ({
        ...prev,
        furniture: prev.furniture.filter((item) => item.id !== id)
      }));
      setSelectedFurnitureId((prev) => (prev === id ? null : prev));
    },
    [updateConfig]
  );

  const isViewMode = mode === "view";

  return (
    <div style={{ position: "relative", display: "flex", width: "100vw", height: "100vh", overflow: "hidden" }}>
      {isViewMode ? (
        <div
          style={{
            position: "absolute",
            top: "16px",
            left: "16px",
            zIndex: 10,
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "10px 14px",
            background: "rgba(13, 17, 23, 0.88)",
            backdropFilter: "blur(8px)",
            color: "#fff",
            borderRadius: "8px",
            border: "1px solid #30363d"
          }}
        >
          <span style={{ fontWeight: "bold", fontSize: "14px", color: "#93c5fd" }}>View Mode</span>
          <label style={{ fontSize: "13px", cursor: "pointer" }}>
            <input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} /> Labels
          </label>
          <label style={{ fontSize: "13px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={showFrontElevation}
              onChange={(e) => setShowFrontElevation(e.target.checked)}
            />{" "}
            Front Elevation
          </label>
          <label style={{ fontSize: "13px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={showCeiling}
              onChange={(e) => setShowCeiling(e.target.checked)}
            />{" "}
            False Ceiling
          </label>
          <select
            value={focusedRoom}
            onChange={(e) => setFocusedRoom(e.target.value)}
            style={{
              padding: "5px 8px",
              background: "#161b22",
              color: "#fff",
              border: "1px solid #30363d",
              borderRadius: "4px",
              fontSize: "13px"
            }}
          >
            <option value="all">Full House</option>
            {Object.entries(config.rooms).map(([key, room]) => (
              <option key={key} value={key}>
                360° {room.name}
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
              cursor: "pointer",
              fontSize: "13px"
            }}
          >
            {autoRotate ? "Stop 360°" : "Auto 360°"}
          </button>
          <button
            onClick={() => setMode("edit")}
            style={{
              padding: "6px 12px",
              background: "#f2b84b",
              color: "#000",
              fontWeight: "bold",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Switch to Edit
          </button>
        </div>
      ) : (
        <ControlSidebar
          config={config}
          setConfig={updateConfig}
          mode={mode}
          setMode={setMode}
          showLabels={showLabels}
          setShowLabels={setShowLabels}
          showFrontElevation={showFrontElevation}
          setShowFrontElevation={setShowFrontElevation}
          showCeiling={showCeiling}
          setShowCeiling={setShowCeiling}
          focusedRoom={focusedRoom}
          setFocusedRoom={setFocusedRoom}
          autoRotate={autoRotate}
          setAutoRotate={setAutoRotate}
          selectedFurnitureId={selectedFurnitureId}
          onSelectFurniture={setSelectedFurnitureId}
          onRotateFurniture={handleRotateFurniture}
          onDeleteFurniture={handleDeleteFurniture}
          onSave={handleSave}
          onReset={handleReset}
          hasUnsavedChanges={hasUnsavedChanges}
          lastSavedAt={lastSavedAt}
        />
      )}
      <main style={{ flex: 1, minWidth: 0, height: "100%", position: "relative" }}>
        <HouseScene
          config={config}
          isViewMode={isViewMode}
          showLabels={showLabels}
          showFrontElevation={showFrontElevation}
          showCeiling={showCeiling}
          focusedRoom={focusedRoom}
          autoRotate={autoRotate}
          selectedFurnitureId={isViewMode ? null : selectedFurnitureId}
          onSelectFurniture={isViewMode ? () => {} : setSelectedFurnitureId}
          onMoveFurniture={handleMoveFurniture}
        />
      </main>
    </div>
  );
}
