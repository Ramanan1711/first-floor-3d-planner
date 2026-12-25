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

const TOUR_STOPS = ["hall", "dining", "kitchen", "masterBedroom", "bedroom2", "masterBalcony"];

const headerBtn = (active = false, activeBg = "#1f6feb") => ({
  padding: "5px 10px",
  background: active ? activeBg : "#21262d",
  color: "#fff",
  border: "1px solid #30363d",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "12px",
  whiteSpace: "nowrap"
});

const headerSelect = {
  padding: "5px 8px",
  background: "#161b22",
  color: "#fff",
  border: "1px solid #30363d",
  borderRadius: "6px",
  fontSize: "12px"
};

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
  const [roomLights, setRoomLights] = useState({});
  const [walkMode, setWalkMode] = useState(false);
  const [measureMode, setMeasureMode] = useState(false);
  const [measurePoints, setMeasurePoints] = useState([]);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [focusedRoom, setFocusedRoom] = useState("all");
  const [autoRotate, setAutoRotate] = useState(false);
  const [isMobile, setIsMobile] = useState(() => (typeof window !== "undefined" ? window.innerWidth <= 768 : false));
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showMiniMap, setShowMiniMap] = useState(() => (typeof window !== "undefined" ? window.innerWidth > 768 : true));
  const [zoomCommand, setZoomCommand] = useState(null);
  const [showLayersMenu, setShowLayersMenu] = useState(false);

  React.useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const triggerZoom = useCallback((type) => {
    setWalkMode(false);
    if (type === "reset") setFocusedRoom("all");
    setZoomCommand({ type, seq: Date.now() });
  }, []);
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
      setShareStatus("Copied!");
      setTimeout(() => setShareStatus(""), 2500);
    } catch {
      setShareStatus("Failed");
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
    <div style={{ display: "flex", flexDirection: "column", width: "100vw", height: "100vh", overflow: "hidden", background: "#0d1117" }}>
      {/* === UNIFIED TOP HEADER BAR === */}
      <header
        style={{
          height: "52px",
          minHeight: "52px",
          padding: "0 14px",
          background: "#0d1117",
          borderBottom: "1px solid #30363d",
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "10px",
          overflowX: "auto",
          zIndex: 20
        }}
      >
        {/* Left: Brand + Mode Switch + Floor Switcher */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
          <span style={{ fontWeight: "bold", fontSize: "14px", color: "#f2b84b", marginRight: "4px" }}>
            🏠 3D House Planner
          </span>

          <div style={{ display: "flex", background: "#161b22", borderRadius: "6px", border: "1px solid #30363d", padding: "2px" }}>
            <button
              onClick={() => setMode("view")}
              style={{
                padding: "4px 10px",
                background: isViewMode ? "#1f6feb" : "transparent",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "12px",
                fontWeight: "bold"
              }}
            >
              View
            </button>
            <button
              onClick={() => {
                setMode("edit");
                if (isMobile) setMobileSidebarOpen(true);
              }}
              style={{
                padding: "4px 10px",
                background: !isViewMode ? "#1f6feb" : "transparent",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "12px",
                fontWeight: "bold"
              }}
            >
              Edit
            </button>
          </div>

          <select value={activeFloor} onChange={(e) => setActiveFloor(e.target.value)} style={headerSelect}>
            <option value="ground">Ground Floor</option>
            <option value="first">First Floor</option>
            <option value="terrace">Terrace Roof</option>
          </select>
        </div>

        {/* Center: Camera, Tour, Walk & Lighting */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
          <select
            value={focusedRoom}
            onChange={(e) => {
              setWalkMode(false);
              setFocusedRoom(e.target.value);
            }}
            style={headerSelect}
          >
            <option value="all">Full House</option>
            {Object.entries(config.rooms).map(([key, room]) => (
              <option key={key} value={key}>
                360° {room.name}
              </option>
            ))}
          </select>

          <button onClick={() => setAutoRotate((p) => !p)} style={headerBtn(autoRotate)}>
            {autoRotate ? "Stop 360°" : "Auto 360°"}
          </button>
          <button onClick={handleToggleTour} style={headerBtn(tourActive, "#16a34a")}>
            {tourActive ? "⏹ Tour" : "▶ Tour"}
          </button>
          <button onClick={() => setWalkMode((p) => !p)} style={headerBtn(walkMode, "#0d9488")}>
            {walkMode ? "Exit Walk" : "🚶 Walk"}
          </button>
          <button
            onClick={() => setTimeOfDay((p) => (p === "day" ? "night" : "day"))}
            style={headerBtn(timeOfDay === "night", "#312e81")}
          >
            {timeOfDay === "night" ? "🌙 Night" : "☀️ Day"}
          </button>

          {timeOfDay === "day" && (
            <label style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", color: "#cbd5e1" }}>
              <span>{sunHour}:00</span>
              <input
                type="range"
                min="6"
                max="18"
                step="0.5"
                value={sunHour}
                onChange={(e) => setSunHour(Number(e.target.value))}
                style={{ width: "60px" }}
              />
            </label>
          )}

          <select
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) applyPreset(e.target.value);
              e.target.value = "";
            }}
            style={headerSelect}
          >
            <option value="" disabled>Presets</option>
            <option value="evening">Evening Party</option>
            <option value="movie">Movie Night</option>
            <option value="morning">Morning Breeze</option>
          </select>
        </div>

        {/* Right: View Layers (in View Mode) + Export Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
          {isViewMode && (
            <button onClick={() => setShowLayersMenu((p) => !p)} style={headerBtn(showLayersMenu)}>
              ☰ Layers
            </button>
          )}
          <button onClick={handleScreenshot} style={headerBtn(false)}>
            📸 PNG
          </button>
          <button onClick={() => printContractorBlueprint(config)} style={headerBtn(false)}>
            📐 Blueprint
          </button>
          <button onClick={handleShareLink} style={headerBtn(Boolean(shareStatus), "#238636")}>
            {shareStatus || "🔗 Share"}
          </button>
        </div>
      </header>

      {/* === MAIN WORKSPACE: SIDEBAR + 3D CANVAS === */}
      <div style={{ flex: 1, display: "flex", minHeight: 0, position: "relative", overflow: "hidden" }}>
        {!isViewMode && (!isMobile || mobileSidebarOpen) && (
          <ControlSidebar
            config={config}
            setConfig={updateConfig}
            isMobile={isMobile}
            onCloseMobile={() => setMobileSidebarOpen(false)}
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
            measureMode={measureMode}
            setMeasureMode={setMeasureMode}
            onClearMeasure={() => setMeasurePoints([])}
            canUndo={undoStack.length > 0}
            canRedo={redoStack.length > 0}
            onUndo={handleUndo}
            onRedo={handleRedo}
            selectedFurnitureId={selectedFurnitureId}
            onSelectFurniture={setSelectedFurnitureId}
            onRotateFurniture={handleRotateFurniture}
            onDeleteFurniture={handleDeleteFurniture}
            onSave={handleSave}
            onReset={handleReset}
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
            zoomCommand={zoomCommand}
            autoRotate={autoRotate}
            onCameraMove={setCameraPose}
            selectedFurnitureId={isViewMode ? null : selectedFurnitureId}
            onSelectFurniture={isViewMode ? () => {} : setSelectedFurnitureId}
            onMoveFurniture={handleMoveFurniture}
          />

          {/* Compact Layers Popover in View Mode */}
          {isViewMode && showLayersMenu && (
            <div
              style={{
                position: "absolute",
                top: "12px",
                right: "16px",
                zIndex: 15,
                width: "220px",
                padding: "12px",
                background: "rgba(13, 17, 23, 0.94)",
                backdropFilter: "blur(8px)",
                color: "#fff",
                border: "1px solid #30363d",
                borderRadius: "8px",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                fontSize: "13px",
                boxShadow: "0 10px 25px rgba(0,0,0,0.45)"
              }}
            >
              <div style={{ fontWeight: "bold", color: "#93c5fd", fontSize: "12px" }}>Display Layers</div>
              <label style={{ cursor: "pointer" }}><input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} /> Room Labels</label>
              <label style={{ cursor: "pointer" }}><input type="checkbox" checked={showFrontElevation} onChange={(e) => setShowFrontElevation(e.target.checked)} /> Front Elevation</label>
              <label style={{ cursor: "pointer" }}><input type="checkbox" checked={showCeiling} onChange={(e) => setShowCeiling(e.target.checked)} /> False Ceiling</label>
              <label style={{ cursor: "pointer" }}><input type="checkbox" checked={showTerrace} onChange={(e) => setShowTerrace(e.target.checked)} /> Terrace Roof</label>
              <label style={{ cursor: "pointer" }}><input type="checkbox" checked={showCompass} onChange={(e) => setShowCompass(e.target.checked)} /> Compass Rose</label>
              <label style={{ cursor: "pointer" }}><input type="checkbox" checked={showMep} onChange={(e) => setShowMep(e.target.checked)} /> MEP X-Ray</label>
              <label style={{ cursor: "pointer" }}><input type="checkbox" checked={showSecurity} onChange={(e) => setShowSecurity(e.target.checked)} /> Security CCTV</label>
              <label style={{ cursor: "pointer" }}><input type="checkbox" checked={showHuman} onChange={(e) => setShowHuman(e.target.checked)} /> Human Scale</label>
              {showHuman && (
                <select value={humanRoom} onChange={(e) => setHumanRoom(e.target.value)} style={headerSelect}>
                  <option value="all">All Rooms</option>
                  {Object.entries(config.rooms).map(([key, room]) => (
                    <option key={key} value={key}>{room.name}</option>
                  ))}
                </select>
              )}
            </div>
          )}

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

          {/* Floating Zoom In / Zoom Out / Reset + Mobile Edit Drawer Toggle */}
          <div
            style={{
              position: "absolute",
              bottom: "14px",
              left: "14px",
              zIndex: 12,
              display: "flex",
              alignItems: "center",
              gap: "6px"
            }}
          >
            {!isViewMode && isMobile && !mobileSidebarOpen && (
              <button
                onClick={() => setMobileSidebarOpen(true)}
                style={{
                  padding: "9px 12px",
                  background: "#1f6feb",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  fontWeight: "bold",
                  fontSize: "12px",
                  cursor: "pointer"
                }}
              >
                ☰ Edit Tools
              </button>
            )}
            <div
              style={{
                display: "flex",
                background: "rgba(13, 17, 23, 0.88)",
                backdropFilter: "blur(8px)",
                border: "1px solid #30363d",
                borderRadius: "8px",
                overflow: "hidden"
              }}
            >
              <button
                onClick={() => triggerZoom("in")}
                title="Zoom In"
                style={{ padding: "8px 12px", background: "transparent", color: "#fff", border: "none", borderRight: "1px solid #30363d", cursor: "pointer", fontSize: "15px", fontWeight: "bold" }}
              >
                +
              </button>
              <button
                onClick={() => triggerZoom("out")}
                title="Zoom Out"
                style={{ padding: "8px 12px", background: "transparent", color: "#fff", border: "none", borderRight: "1px solid #30363d", cursor: "pointer", fontSize: "15px", fontWeight: "bold" }}
              >
                −
              </button>
              <button
                onClick={() => triggerZoom("reset")}
                title="Reset Camera"
                style={{ padding: "8px 11px", background: "transparent", color: "#93c5fd", border: "none", cursor: "pointer", fontSize: "13px" }}
              >
                ⟲
              </button>
            </div>
          </div>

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
            isMobile={isMobile}
          />
        </main>
      </div>
    </div>
  );
}
