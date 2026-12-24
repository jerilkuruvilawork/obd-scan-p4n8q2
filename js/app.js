const vehicleEl = document.getElementById("vehicle");
const connectBtn = document.getElementById("connectBtn");
const scanBtn = document.getElementById("scanBtn");
const demoBtn = document.getElementById("demoBtn");
const saveBtn = document.getElementById("saveBtn");
const statusEl = document.getElementById("status");
const progressWrap = document.getElementById("progressWrap");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const resultEl = document.getElementById("result");
const summaryEl = document.getElementById("summary");
const pidRows = document.getElementById("pidRows");

const elm = new ObdCollector.ElmBle();
let lastScan = null;

function setStatus(text, kind) {
  statusEl.textContent = text;
  statusEl.className = `status${kind ? ` ${kind}` : ""}`;
}

function setProgress(text, pct) {
  progressWrap.hidden = false;
  progressText.textContent = text;
  progressBar.style.width = `${pct}%`;
}

function formatValue(pid) {
  if (pid.value === null || pid.value === undefined || pid.value === "") {
    return pid.raw || "—";
  }
  if (typeof pid.value === "object") return JSON.stringify(pid.value);
  return `${pid.value}${pid.unit ? ` ${pid.unit}` : ""}`;
}

function showScan(scan) {
  lastScan = scan;
  resultEl.hidden = false;
  const codes = [
    ...(scan.dtcs.stored || []).map((code) => `${code} stored`),
    ...(scan.dtcs.pending || []).map((code) => `${code} pending`),
    ...(scan.dtcs.permanent || []).map((code) => `${code} permanent`),
  ];
  const rows = [
    ["Car", `${scan.vehicle.name} · ${scan.vehicle.reg}`],
    ["Time", new Date(scan.finishedAt).toLocaleString("en-GB")],
    ["VIN", scan.vin || "Not read"],
    ["Calibration", (scan.vehicleInfo?.calibrationIds || []).join(", ") || "—"],
    ["ECU name", (scan.vehicleInfo?.ecuNames || []).join(", ") || "—"],
    ["Adapter", scan.adapter.name],
    ["Voltage", scan.adapter.voltage ? `${scan.adapter.voltage} V` : "—"],
    ["Protocol", scan.adapter.protocol || "—"],
    ["Engine computer", scan.adapter.engineComputer || "—"],
    ["ECUs", (scan.adapter.ecus || []).join(", ") || "—"],
    ["MIL", scan.readiness?.mil ? "On" : "Off"],
    ["Fault codes", codes.length ? codes.join(", ") : "None"],
    ["Freeze frame", scan.freezeFrame?.dtc || "None"],
    ["Sensors", String(scan.pids.length)],
    ["Mode 06 tests", String(scan.mode06?.results?.length || 0)],
  ];
  summaryEl.innerHTML = rows.map(([key, value]) => `<dt>${key}</dt><dd>${value}</dd>`).join("");
  pidRows.innerHTML = scan.pids
    .map((pid) => `<tr><td>${pid.pid}</td><td>${pid.name}</td><td>${formatValue(pid)}</td></tr>`)
    .join("");
}

function downloadScan(scan) {
  const stamp = scan.finishedAt.replace(/[:.]/g, "-");
  const name = `obd-${scan.vehicle.id}-${scan.vehicle.reg.replace(/\s+/g, "")}-${stamp}.json`;
  const blob = new Blob([JSON.stringify(scan, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

connectBtn.addEventListener("click", async () => {
  connectBtn.disabled = true;
  setStatus("Choose vLinker MC-IOS in the Bluetooth list.");
  try {
    let name;
    try {
      name = await elm.connect(false);
    } catch (error) {
      if (String(error.message || error).includes("cancelled")) throw error;
      setStatus("Adapter not listed. Choose it from all nearby devices.");
      name = await elm.connect(true);
    }
    scanBtn.disabled = false;
    setStatus(`Connected to ${name}.`, "ok");
  } catch (error) {
    setStatus(error.message || String(error), "bad");
  } finally {
    connectBtn.disabled = false;
  }
});

scanBtn.addEventListener("click", async () => {
  scanBtn.disabled = true;
  connectBtn.disabled = true;
  try {
    const scan = await ObdCollector.fullScan(elm, vehicleEl.value, setProgress);
    showScan(scan);
    setStatus("Full scan saved on this page. Tap Save scan file.", "ok");
  } catch (error) {
    setStatus(error.message || String(error), "bad");
  } finally {
    scanBtn.disabled = false;
    connectBtn.disabled = false;
  }
});

demoBtn.addEventListener("click", () => {
  const scan = ObdCollector.demoScan(vehicleEl.value);
  showScan(scan);
  setProgress("Demo scan complete", 100);
  setStatus("Demo scan ready. This is sample data, not from the car.", "ok");
});

saveBtn.addEventListener("click", () => {
  if (!lastScan) return;
  downloadScan(lastScan);
  setStatus("Scan file downloaded.", "ok");
});
