import React, { useState, useCallback } from "react";
import { initialHouseConfig } from "./data/houseConfig";
import HouseScene from "./components/HouseScene";
import ControlSidebar from "./components/ControlSidebar";
import MiniMap from "./components/MiniMap";
import { printContractorBlueprint } from "./utils/printBlueprint";

const STORAGE_KEY = "dream-house-floor-plan-v1";
const SNAPSHOTS_KEY = "dream-house-snapshots-v1";

function loadSnapshots() {
  try {
    const raw = localStorage.getItem(SNAPSHOTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function loadSavedConfig() {
  try {
    if (window.location.hash.startsWith("#plan=")) {
      const encoded = window.location.hash.slice(6);
      const parsed = JSON.parse(decodeURIComponent(escape(atob(encoded))));
      if (parsed && parsed.rooms && Array.isArray(parsed.furniture)) {
        return parsed;
      }
    }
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

const TOUR_STOPS = ["hall", "dining", "kitchen", "masterBedroom", "bedroom2", "masterBalcony", "bed2Balcony"];

export default function App() {
  const [config, setConfig] = useState(loadSavedConfig);
  const [mode, setMode] = useState("view");
  const [showLabels, setShowLabels] = useState(true);
  const [showFrontElevation, setShowFrontElevation] = useState(true);
  const [showCeiling, setShowCeiling] = useState(true);
  const [showTerrace, setShowTerrace] = useState(false);
  const [showCompass, setShowCompass] = useState(true);
  const [showMep, setShowMep] = useState(false);
  const [showSecurity, setShowSecurity] = useState(false);
  const [showHuman, setShowHuman] = useState(true);
  const [humanRoom, setHumanRoom] = useState("hall");
  const [snapshots, setSnapshots] = useState(loadSnapshots);
  const [tourActive, setTourActive] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const [timeOfDay, setTimeOfDay] = useState("day");
  const [sunHour, setSunHour] = useState(12);
  const [activeFloor, setActiveFloor] = useState("first");
  const [walkMode, setWalkMode] = useState(false);
  const [measureMode, setMeasureMode] = useState(false);
  const [measurePoints, setMeasurePoints] = useState([]);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [roomLights, setRoomLights] = useState({});
  const [focusedRoom, setFocusedRoom] = useState("all");
  const [autoRotate, setAutoRotate] = useState(false);
  const [showMiniMap, setShowMiniMap] = useState(true);
  const [cameraPose, setCameraPose] = useState({ x: 6, z: 42, yaw: 0 });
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
    setConfig((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      setUndoStack((stack) => [...stack.slice(-29), prev]);
      setRedoStack([]);
      return next;
    });
    setHasUnsavedChanges(true);
  }, []);

  const handleUndo = useCallback(() => {
    setUndoStack((stack) => {
      if (stack.length === 0) return stack;
      const previous = stack[stack.length - 1];
      setConfig((curr) => {
        setRedoStack((r) => [...r, curr]);
        return previous;
      });
      setHasUnsavedChanges(true);
      return stack.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setRedoStack((stack) => {
      if (stack.length === 0) return stack;
      const next = stack[stack.length - 1];
      setConfig((curr) => {
        setUndoStack((u) => [...u, curr]);
        return next;
      });
      setHasUnsavedChanges(true);
      return stack.slice(0, -1);
    });
  }, []);

  const applyPreset = useCallback((preset) => {
    if (preset === "evening") {
      setTimeOfDay("night");
      setShowTerrace(true);
      setRoomLights({ hall: true, dining: true, kitchen: true, masterBedroom: true, bedroom2: true });
    } else if (preset === "movie") {
      setTimeOfDay("night");
      setShowTerrace(false);
      setRoomLights({ hall: false, dining: false, kitchen: false, masterBedroom: false, bedroom2: false });
    } else if (preset === "morning") {
      setTimeOfDay("day");
      setSunHour(8);
      setShowTerrace(false);
      setRoomLights({ hall: false, dining: false, kitchen: false, masterBedroom: false, bedroom2: false });
    }
  }, []);

  const handleAddMeasurePoint = useCallback((pt) => {
    setMeasurePoints((prev) => (prev.length >= 2 ? [pt] : [...prev, pt]));
  }, []);

  const handleToggleTour = useCallback(() => {
    setTourActive((prev) => {
      const next = !prev;
      if (next) {
        setWalkMode(false);
        setActiveFloor("first");
        setAutoRotate(true);
        setFocusedRoom(TOUR_STOPS[0]);
      }
      return next;
    });
  }, []);

  React.useEffect(() => {
    if (!tourActive) return undefined;
    let idx = 0;
    const timer = setInterval(() => {
      idx = (idx + 1) % TOUR_STOPS.length;
      setFocusedRoom(TOUR_STOPS[idx]);
    }, 4500);
    return () => clearInterval(timer);
  }, [tourActive]);

  const handleSaveSnapshot = useCallback(
    (slot) => {
      setSnapshots((prev) => {
        const next = { ...prev, [slot]: config };
        try {
          localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
      setLastSavedAt(`Saved ${slot}`);
    },
    [config]
  );

  const handleLoadSnapshot = useCallback(
    (slot) => {
      if (!snapshots[slot]) return;
      updateConfig(snapshots[slot]);
      setLastSavedAt(`Loaded ${slot}`);
    },
    [snapshots, updateConfig]
  );

  const handleShareLink = useCallback(() => {
    try {
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(config))));
      const nextHash = `#plan=${encoded}`;
      window.history.replaceState(null, "", nextHash);
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(window.location.href).catch(() => {});
      }
      setShareStatus("Link copied!");
      setTimeout(() => setShareStatus(""), 2500);
    } catch {
      setShareStatus("Share failed");
    }
  }, [config]);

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
    setRoomLights({});
    setSelectedFurnitureId(null);
    setHasUnsavedChanges(false);
    setLastSavedAt("Reset to default layout");
  }, []);

  const handleToggleLight = useCallback((roomKey) => {
    setRoomLights((prev) => ({
      ...prev,
      [roomKey]: !(prev[roomKey] ?? true)
    }));
  }, []);

  const handleScreenshot = useCallback(() => {
    const canvas = document.querySelector("canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `dream-house-${focusedRoom}-${timeOfDay}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }, [focusedRoom, timeOfDay]);

  const handleExportJson = useCallback(() => {
    const payload = JSON.stringify({ config, roomLights }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = "dream-house-plan.json";
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  }, [config, roomLights]);

  const handleImportJson = useCallback((file) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const nextConfig = parsed.config || parsed;
        if (nextConfig?.rooms && Array.isArray(nextConfig?.furniture)) {
          setConfig(nextConfig);
          if (parsed.roomLights) setRoomLights(parsed.roomLights);
          setHasUnsavedChanges(true);
          setLastSavedAt("Imported layout (click Save to keep)");
        }
      } catch {
        setLastSavedAt("Invalid JSON file");
      }
    };
    reader.readAsText(file);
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
            flexWrap: "wrap",
            alignItems: "center",
            gap: "10px",
            maxWidth: "calc(100vw - 32px)",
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
          <label style={{ fontSize: "13px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={showTerrace}
              onChange={(e) => setShowTerrace(e.target.checked)}
            />{" "}
            Terrace Roof
          </label>
          <label style={{ fontSize: "13px", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={showCompass}
              onChange={(e) => setShowCompass(e.target.checked)}
            />{" "}
            Compass
          </label>
          <label style={{ fontSize: "13px", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" }}>
            <input
              type="checkbox"
              checked={showHuman}
              onChange={(e) => setShowHuman(e.target.checked)}
            />
            <span>Human</span>
            {showHuman && (
              <select
                value={humanRoom}
                onChange={(e) => setHumanRoom(e.target.value)}
                style={{
                  padding: "3px 6px",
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
            )}
          </label>
          <button
            onClick={() => setShowMep((p) => !p)}
            style={{
              padding: "6px 10px",
              background: showMep ? "#0284c7" : "#21262d",
              color: "#fff",
              border: "1px solid #30363d",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "13px"
            }}
          >
            {showMep ? "MEP ON" : "MEP X-Ray"}
          </button>
          <button
            onClick={() => setShowSecurity((s) => !s)}
            style={{
              padding: "6px 10px",
              background: showSecurity ? "#15803d" : "#21262d",
              color: "#fff",
              border: "1px solid #30363d",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "13px"
            }}
          >
            {showSecurity ? "🔒 Security ON" : "🔒 Security"}
          </button>
          <button
            onClick={handleToggleTour}
            style={{
              padding: "6px 10px",
              background: tourActive ? "#16a34a" : "#21262d",
              color: "#fff",
              border: "1px solid #30363d",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "13px"
            }}
          >
            {tourActive ? "⏹ Stop Tour" : "▶ Tour"}
          </button>
          <button
            onClick={handleShareLink}
            style={{
              padding: "6px 10px",
              background: "#21262d",
              color: "#fff",
              border: "1px solid #30363d",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "13px"
            }}
          >
            {shareStatus || "🔗 Share"}
          </button>
          <select
            value={focusedRoom}
            onChange={(e) => {
              setWalkMode(false);
              setFocusedRoom(e.target.value);
            }}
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
            onClick={() => setTimeOfDay((prev) => (prev === "day" ? "night" : "day"))}
            style={{
              padding: "6px 10px",
              background: timeOfDay === "night" ? "#312e81" : "#21262d",
              color: "#fff",
              border: "1px solid #30363d",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "13px"
            }}
          >
            {timeOfDay === "night" ? "🌙 Night" : "☀️ Day"}
          </button>
          {timeOfDay === "day" && (
            <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px" }}>
              <span>Sun {sunHour}:00</span>
              <input
                type="range"
                min="6"
                max="18"
                step="0.5"
                value={sunHour}
                onChange={(e) => setSunHour(Number(e.target.value))}
                style={{ width: "75px" }}
              />
            </label>
          )}
          <select
            value={activeFloor}
            onChange={(e) => setActiveFloor(e.target.value)}
            style={{
              padding: "5px 8px",
              background: "#161b22",
              color: "#fff",
              border: "1px solid #30363d",
              borderRadius: "4px",
              fontSize: "13px"
            }}
          >
            <option value="ground">Ground Floor</option>
            <option value="first">First Floor</option>
            <option value="terrace">Terrace Roof</option>
          </select>
          <select
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) applyPreset(e.target.value);
              e.target.value = "";
            }}
            style={{
              padding: "5px 8px",
              background: "#161b22",
              color: "#fff",
              border: "1px solid #30363d",
              borderRadius: "4px",
              fontSize: "13px"
            }}
          >
            <option value="" disabled>Scene Presets</option>
            <option value="evening">Evening Party</option>
            <option value="movie">Movie Night</option>
            <option value="morning">Morning Breeze</option>
          </select>
          <button
            onClick={() => setWalkMode((prev) => !prev)}
            style={{
              padding: "6px 10px",
              background: walkMode ? "#0d9488" : "#21262d",
              color: "#fff",
              border: "1px solid #30363d",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "13px"
            }}
          >
            {walkMode ? "Exit Walk" : "🚶 Walk"}
          </button>
          <button
            onClick={handleScreenshot}
            style={{
              padding: "6px 10px",
              background: "#21262d",
              color: "#fff",
              border: "1px solid #30363d",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "13px"
            }}
          >
            📸 PNG
          </button>
          <button
            onClick={() => printContractorBlueprint(config)}
            style={{
              padding: "6px 10px",
              background: "#21262d",
              color: "#fff",
              border: "1px solid #30363d",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "13px"
            }}
          >
            📐 Blueprint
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
          showTerrace={showTerrace}
          setShowTerrace={setShowTerrace}
          showCompass={showCompass}
          setShowCompass={setShowCompass}
          showMep={showMep}
          setShowMep={setShowMep}
          showSecurity={showSecurity}
          setShowSecurity={setShowSecurity}
          showHuman={showHuman}
          setShowHuman={setShowHuman}
          humanRoom={humanRoom}
          setHumanRoom={setHumanRoom}
          snapshots={snapshots}
          onSaveSnapshot={handleSaveSnapshot}
          onLoadSnapshot={handleLoadSnapshot}
          tourActive={tourActive}
          setTourActive={handleToggleTour}
          onShareLink={handleShareLink}
          shareStatus={shareStatus}
          onBlueprint={() => printContractorBlueprint(config)}
          timeOfDay={timeOfDay}
          setTimeOfDay={setTimeOfDay}
          sunHour={sunHour}
          setSunHour={setSunHour}
          activeFloor={activeFloor}
          setActiveFloor={setActiveFloor}
          onApplyPreset={applyPreset}
          measureMode={measureMode}
          setMeasureMode={setMeasureMode}
          onClearMeasure={() => setMeasurePoints([])}
          canUndo={undoStack.length > 0}
          canRedo={redoStack.length > 0}
          onUndo={handleUndo}
          onRedo={handleRedo}
          walkMode={walkMode}
          setWalkMode={setWalkMode}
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
          onScreenshot={handleScreenshot}
          onExportJson={handleExportJson}
          onImportJson={handleImportJson}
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
          showTerrace={showTerrace}
          showCompass={showCompass}
          showMep={showMep}
          showSecurity={showSecurity}
          showHuman={showHuman}
          humanRoom={humanRoom}
          activeFloor={activeFloor}
          timeOfDay={timeOfDay}
          sunHour={sunHour}
          walkMode={walkMode}
          measureMode={measureMode}
          measurePoints={measurePoints}
          onAddMeasurePoint={handleAddMeasurePoint}
          roomLights={roomLights}
          onToggleLight={handleToggleLight}
          focusedRoom={focusedRoom}
          autoRotate={autoRotate}
          onCameraMove={setCameraPose}
          selectedFurnitureId={isViewMode ? null : selectedFurnitureId}
          onSelectFurniture={isViewMode ? () => {} : setSelectedFurnitureId}
          onMoveFurniture={handleMoveFurniture}
        />

        {walkMode && (
          <div
            style={{
              position: "absolute",
              bottom: "16px",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 10,
              padding: "8px 14px",
              background: "rgba(13, 17, 23, 0.85)",
              color: "#e2e8f0",
              border: "1px solid #30363d",
              borderRadius: "20px",
              fontSize: "12px",
              pointerEvents: "none"
            }}
          >
            WASD / Arrow Keys to Walk · Drag to Look Around · Shift to Sprint
          </div>
        )}

        {tourActive && focusedRoom !== "all" && config.rooms[focusedRoom] && (
          <div
            style={{
              position: "absolute",
              bottom: "20px",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 10,
              padding: "10px 18px",
              background: "rgba(13, 17, 23, 0.9)",
              color: "#fff",
              border: "1px solid #30363d",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              gap: "14px"
            }}
          >
            <div>
              <div style={{ fontWeight: "bold", fontSize: "14px", color: "#93c5fd" }}>
                {config.rooms[focusedRoom].name}
              </div>
              <div style={{ fontSize: "12px", color: "#cbd5e1" }}>
                {config.rooms[focusedRoom].width}&apos; × {config.rooms[focusedRoom].depth}&apos; (
                {config.rooms[focusedRoom].width * config.rooms[focusedRoom].depth} sq.ft)
              </div>
            </div>
            <button
              onClick={() => setTourActive(false)}
              style={{
                padding: "5px 10px",
                background: "#da3633",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "12px"
              }}
            >
              Stop Tour
            </button>
          </div>
        )}

        <MiniMap
          rooms={config.rooms}
          focusedRoom={focusedRoom}
          onSelectRoom={(key) => {
            setWalkMode(false);
            setFocusedRoom(key);
          }}
          cameraPose={cameraPose}
          visible={showMiniMap}
          onToggleVisible={() => setShowMiniMap((prev) => !prev)}
        />
      </main>
    </div>
  );
}
