import React, { useState } from "react";
import { initialHouseConfig } from "./data/houseConfig";
import HouseScene from "./components/HouseScene";
import ControlSidebar from "./components/ControlSidebar";

export default function App() {
  const [config, setConfig] = useState(initialHouseConfig);
  const [showLabels, setShowLabels] = useState(true);

  return (
    <div style={{ display: "flex", width: "100vw", height: "100vh", overflow: "hidden" }}>
      <ControlSidebar config={config} setConfig={setConfig} showLabels={showLabels} setShowLabels={setShowLabels} />
      <main style={{ flex: 1, height: "100%" }}>
        <HouseScene config={config} showLabels={showLabels} />
      </main>
    </div>
  );
}
