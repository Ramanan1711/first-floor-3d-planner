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
  const [showLabels, setShowLabels] = useState(true);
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

  return (
    <div style={{ display: "flex", width: "100vw", height: "100vh", overflow: "hidden" }}>
      <ControlSidebar
        config={config}
        setConfig={updateConfig}
        showLabels={showLabels}
        setShowLabels={setShowLabels}
        selectedFurnitureId={selectedFurnitureId}
        onSelectFurniture={setSelectedFurnitureId}
        onRotateFurniture={handleRotateFurniture}
        onDeleteFurniture={handleDeleteFurniture}
        onSave={handleSave}
        onReset={handleReset}
        hasUnsavedChanges={hasUnsavedChanges}
        lastSavedAt={lastSavedAt}
      />
      <main style={{ flex: 1, height: "100%" }}>
        <HouseScene
          config={config}
          showLabels={showLabels}
          selectedFurnitureId={selectedFurnitureId}
          onSelectFurniture={setSelectedFurnitureId}
          onMoveFurniture={handleMoveFurniture}
        />
      </main>
    </div>
  );
}
