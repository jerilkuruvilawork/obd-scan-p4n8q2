const vehicleEl = document.getElementById("vehicle");
const connectBtn = document.getElementById("connectBtn");
const scanBtn = document.getElementById("scanBtn");
const monitorBtn = document.getElementById("monitorBtn");
const stopBtn = document.getElementById("stopBtn");
const demoBtn = document.getElementById("demoBtn");
const demoDriveBtn = document.getElementById("demoDriveBtn");
const saveBtn = document.getElementById("saveBtn");
const statusEl = document.getElementById("status");
const progressWrap = document.getElementById("progressWrap");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const resultEl = document.getElementById("result");
const summaryEl = document.getElementById("summary");
const pidRows = document.getElementById("pidRows");
const liveEl = document.getElementById("live");
const liveState = document.getElementById("liveState");
const liveStep = document.getElementById("liveStep");
const liveSpeed = document.getElementById("liveSpeed");
const liveAccel = document.getElementById("liveAccel");
const liveRpm = document.getElementById("liveRpm");
const liveCoolant = document.getElementById("liveCoolant");
const livePedal = document.getElementById("livePedal");
const liveThrottle = document.getElementById("liveThrottle");
const liveLoad = document.getElementById("liveLoad");
const liveIat = document.getElementById("liveIat");
const liveMaf = document.getElementById("liveMaf");
const liveFuel = document.getElementById("liveFuel");
const liveVoltage = document.getElementById("liveVoltage");
const liveFaults = document.getElementById("liveFaults");
const liveMeta = document.getElementById("liveMeta");

const elm = new ObdCollector.ElmBle();
let lastScan = null;
let monitoring = false;
let wakeLock = null;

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

function showValue(value, unit) {
  return value === null || value === undefined ? "—" : `${value}${unit}`;
}

function openDashboard(state, step) {
  liveEl.hidden = false;
  liveState.textContent = state;
  liveState.className = `live-state ${state}`;
  liveStep.textContent = step;
}

function setDash(el, value, unit) {
  if (value === null || value === undefined || value === "") return;
  el.textContent = `${value}${unit}`;
}

function showLive(sample, stats) {
  openDashboard(sample.state, "Drive log running");
  liveSpeed.textContent = sample.speedMph === null ? "—" : `${sample.speedMph} mph`;
  liveAccel.textContent = sample.accelMs2 === null ? "—" : `${sample.accelMs2} m/s²`;
  setDash(liveRpm, sample.rpm, "");
  setDash(liveCoolant, sample.coolantC, " °C");
  setDash(livePedal, sample.pedalPct, "%");
  setDash(liveThrottle, sample.throttlePct, "%");
  setDash(liveLoad, sample.loadPct, "%");
  setDash(liveIat, sample.intakeC, " °C");
  setDash(liveMaf, sample.mafGs, " g/s");
  setDash(liveFuel, sample.fuelPct, "%");
  setDash(liveVoltage, sample.voltage, " V");
  const seconds = Math.round((stats.elapsedMs || 0) / 1000);
  liveMeta.textContent = `${stats.samples} samples · ${seconds}s · peak accel ${stats.peakAccel} m/s² · peak brake ${stats.peakBrake} m/s²`;
}

function showScanLive(event) {
  openDashboard("scanning", event.text || liveStep.textContent);
  if (event.kind === "status") {
    liveMeta.textContent = `${event.pct || 0}% · ${event.text}`;
    return;
  }
  if (event.kind === "value") {
    if (event.key === "voltage") setDash(liveVoltage, event.value, " V");
    if (event.key === "faults") liveFaults.textContent = event.value;
    if (event.key === "mil") liveFaults.textContent = event.value === "On" ? "Engine light on" : liveFaults.textContent;
    if (event.key === "vin") liveMeta.textContent = `VIN ${event.value}`;
    return;
  }
  if (event.kind !== "pid") return;
  const pid = event.pid;
  const value = event.value;
  if (pid === "0D" && typeof value === "number") liveSpeed.textContent = `${Math.round(value / 1.609344)} mph`;
  if (pid === "0C") setDash(liveRpm, value, "");
  if (pid === "05") setDash(liveCoolant, value, " °C");
  if (pid === "49") setDash(livePedal, value, "%");
  if (pid === "11") setDash(liveThrottle, value, "%");
  if (pid === "04") setDash(liveLoad, value, "%");
  if (pid === "0F") setDash(liveIat, value, " °C");
  if (pid === "10") setDash(liveMaf, value, " g/s");
  if (pid === "2F") setDash(liveFuel, value, "%");
  if (pid === "42") setDash(liveVoltage, value, " V");
  liveMeta.textContent = `${event.name}: ${formatValue(event)}`;
}

function showScan(scan) {
  lastScan = scan;
  resultEl.hidden = false;
  if (scan.kind === "drive-log") {
    const rows = [
      ["Car", `${scan.vehicle.name} · ${scan.vehicle.reg}`],
      ["Time", new Date(scan.finishedAt).toLocaleString("en-GB")],
      ["Samples", String(scan.summary.samples)],
      ["Max speed", `${scan.summary.maxSpeedKmh} km/h`],
      ["Max RPM", String(scan.summary.maxRpm)],
      ["Peak acceleration", `${scan.summary.peakAccelMs2} m/s²`],
      ["Peak braking", `${scan.summary.peakBrakeMs2} m/s²`],
      ["Note", scan.note || "—"],
    ];
    summaryEl.innerHTML = rows.map(([key, value]) => `<dt>${key}</dt><dd>${value}</dd>`).join("");
    pidRows.innerHTML = scan.samples
      .slice(-12)
      .map((sample) => `<tr><td>${Math.round(sample.elapsedMs / 1000)}s</td><td>${sample.state}</td><td>${sample.speedMph ?? "—"} mph · ${sample.accelMs2 ?? "—"} m/s²</td></tr>`)
      .join("");
    return;
  }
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
  const prefix = scan.kind === "drive-log" ? "obd-drive" : "obd";
  const name = `${prefix}-${scan.vehicle.id}-${scan.vehicle.reg.replace(/\s+/g, "")}-${stamp}.json`;
  const blob = new Blob([JSON.stringify(scan, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

async function keepAwake() {
  try {
    wakeLock = await navigator.wakeLock?.request("screen");
  } catch {
    wakeLock = null;
  }
}

function releaseAwake() {
  wakeLock?.release?.();
  wakeLock = null;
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
    monitorBtn.disabled = false;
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
  monitorBtn.disabled = true;
  try {
    openDashboard("scanning", "Full scan started");
    liveFaults.textContent = "Checking";
    const scan = await ObdCollector.fullScan(elm, vehicleEl.value, setProgress, showScanLive);
    showScan(scan);
    openDashboard("scanning", "Full scan complete");
    setStatus("Full scan saved on this page. Tap Save scan file.", "ok");
  } catch (error) {
    setStatus(error.message || String(error), "bad");
  } finally {
    scanBtn.disabled = false;
    connectBtn.disabled = false;
    monitorBtn.disabled = false;
  }
});

monitorBtn.addEventListener("click", async () => {
  monitoring = true;
  monitorBtn.disabled = true;
  scanBtn.disabled = true;
  connectBtn.disabled = true;
  stopBtn.disabled = false;
  openDashboard("waiting", "Drive log started");
  await keepAwake();
  setStatus("Drive log running. A passenger should watch the phone.", "ok");
  try {
    const log = await ObdCollector.liveMonitor(elm, vehicleEl.value, showLive, () => !monitoring);
    showScan(log);
    setStatus("Drive log stopped. Tap Save scan file.", "ok");
  } catch (error) {
    setStatus(error.message || String(error), "bad");
  } finally {
    monitoring = false;
    stopBtn.disabled = true;
    scanBtn.disabled = false;
    connectBtn.disabled = false;
    monitorBtn.disabled = false;
    releaseAwake();
  }
});

stopBtn.addEventListener("click", () => {
  monitoring = false;
  stopBtn.disabled = true;
  setStatus("Stopping drive log…");
});

demoBtn.addEventListener("click", () => {
  const scan = ObdCollector.demoScan(vehicleEl.value);
  openDashboard("scanning", "Demo scan");
  scan.pids.forEach((pid) => showScanLive({ kind: "pid", pid: pid.pid, name: pid.name, value: pid.value, unit: pid.unit }));
  showScanLive({ kind: "value", key: "faults", value: "None" });
  showScanLive({ kind: "value", key: "voltage", value: scan.adapter.voltage });
  showScan(scan);
  setProgress("Demo scan complete", 100);
  setStatus("Demo scan ready. This is sample data, not from the car.", "ok");
});

demoDriveBtn.addEventListener("click", () => {
  const log = ObdCollector.demoDriveLog(vehicleEl.value);
  const last = log.samples[log.samples.length - 1];
  showLive(last, {
    samples: log.summary.samples,
    peakAccel: log.summary.peakAccelMs2,
    peakBrake: log.summary.peakBrakeMs2,
    elapsedMs: last.elapsedMs,
  });
  showScan(log);
  setStatus("Demo drive log ready. This is sample data, not from the car.", "ok");
});

saveBtn.addEventListener("click", () => {
  if (!lastScan) return;
  downloadScan(lastScan);
  setStatus("Scan file downloaded.", "ok");
});
