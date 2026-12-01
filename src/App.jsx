import React, { useState, useCallback } from "react";
import { initialHouseConfig } from "./data/houseConfig";
import HouseScene from "./components/HouseScene";
import ControlSidebar from "./components/ControlSidebar";

export default function App() {
  const [config, setConfig] = useState(initialHouseConfig);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedFurnitureId, setSelectedFurnitureId] = useState(null);

  const handleMoveFurniture = useCallback((id, x, z) => {
    setConfig((prev) => ({
      ...prev,
      furniture: prev.furniture.map((item) =>
        item.id === id ? { ...item, x, z } : item
      )
    }));
  }, []);

  const handleRotateFurniture = useCallback((id) => {
    setConfig((prev) => ({
      ...prev,
      furniture: prev.furniture.map((item) =>
        item.id === id ? { ...item, rotation: item.rotation + Math.PI / 4 } : item
      )
    }));
  }, []);

  const handleDeleteFurniture = useCallback((id) => {
    setConfig((prev) => ({
      ...prev,
      furniture: prev.furniture.filter((item) => item.id !== id)
    }));
    setSelectedFurnitureId((prev) => (prev === id ? null : prev));
  }, []);

  return (
    <div style={{ display: "flex", width: "100vw", height: "100vh", overflow: "hidden" }}>
      <ControlSidebar
        config={config}
        setConfig={setConfig}
        showLabels={showLabels}
        setShowLabels={setShowLabels}
        selectedFurnitureId={selectedFurnitureId}
        onSelectFurniture={setSelectedFurnitureId}
        onRotateFurniture={handleRotateFurniture}
        onDeleteFurniture={handleDeleteFurniture}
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
