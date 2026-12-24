const VEHICLES = {
  cx5: { id: "cx5", name: "Mazda CX-5", reg: "HF19 HFE", year: 2019 },
  jazz: { id: "jazz", name: "Honda Jazz", reg: "GF58 OKV", year: 2009 },
};

const OPTIONAL_SERVICES = [
  "e7810a71-73ae-499d-8c15-faa9aef0c3f2",
  "0000fff0-0000-1000-8000-00805f9b34fb",
  "000018f0-0000-1000-8000-00805f9b34fb",
  "0000ffe0-0000-1000-8000-00805f9b34fb",
  "6e400001-b5a3-f393-e0a9-e50e24dcca9e",
];

const PID_INFO = {
  0x01: { name: "Monitor status", unit: "" },
  0x03: { name: "Fuel system status", unit: "" },
  0x04: { name: "Engine load", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x05: { name: "Coolant temperature", unit: "°C", decode: (b) => b[0] - 40 },
  0x06: { name: "Short term fuel trim bank 1", unit: "%", decode: (b) => round((100 / 128) * b[0] - 100) },
  0x07: { name: "Long term fuel trim bank 1", unit: "%", decode: (b) => round((100 / 128) * b[0] - 100) },
  0x08: { name: "Short term fuel trim bank 2", unit: "%", decode: (b) => round((100 / 128) * b[0] - 100) },
  0x09: { name: "Long term fuel trim bank 2", unit: "%", decode: (b) => round((100 / 128) * b[0] - 100) },
  0x0a: { name: "Fuel pressure", unit: "kPa", decode: (b) => 3 * b[0] },
  0x0b: { name: "Intake manifold pressure", unit: "kPa", decode: (b) => b[0] },
  0x0c: { name: "Engine speed", unit: "rpm", decode: (b) => round((256 * b[0] + b[1]) / 4) },
  0x0d: { name: "Vehicle speed", unit: "km/h", decode: (b) => b[0] },
  0x0e: { name: "Timing advance", unit: "°", decode: (b) => round(b[0] / 2 - 64) },
  0x0f: { name: "Intake air temperature", unit: "°C", decode: (b) => b[0] - 40 },
  0x10: { name: "MAF air flow", unit: "g/s", decode: (b) => round((256 * b[0] + b[1]) / 100) },
  0x11: { name: "Throttle position", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x1f: { name: "Run time since start", unit: "s", decode: (b) => 256 * b[0] + b[1] },
  0x21: { name: "Distance with MIL on", unit: "km", decode: (b) => 256 * b[0] + b[1] },
  0x2f: { name: "Fuel tank level", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x31: { name: "Distance since codes cleared", unit: "km", decode: (b) => 256 * b[0] + b[1] },
  0x33: { name: "Barometric pressure", unit: "kPa", decode: (b) => b[0] },
  0x42: { name: "Control module voltage", unit: "V", decode: (b) => round((256 * b[0] + b[1]) / 1000, 3) },
  0x43: { name: "Absolute load", unit: "%", decode: (b) => round((100 / 255) * (256 * b[0] + b[1])) },
  0x45: { name: "Relative throttle position", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x46: { name: "Ambient air temperature", unit: "°C", decode: (b) => b[0] - 40 },
  0x49: { name: "Accelerator pedal D", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x4c: { name: "Commanded throttle actuator", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x5c: { name: "Engine oil temperature", unit: "°C", decode: (b) => b[0] - 40 },
  0x5e: { name: "Engine fuel rate", unit: "L/h", decode: (b) => round((256 * b[0] + b[1]) / 20) },
};

function round(value, digits = 1) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function hexPid(pid) {
  return pid.toString(16).toUpperCase().padStart(2, "0");
}

function bytesFromHex(hex) {
  const clean = hex.replace(/[^0-9A-Fa-f]/g, "");
  const out = [];
  for (let i = 0; i + 1 < clean.length; i += 2) {
    out.push(parseInt(clean.slice(i, i + 2), 16));
  }
  return out;
}

function decodeDtc(a, b) {
  const letter = "PCBU"[(a >> 6) & 0x03];
  const d1 = (a >> 4) & 0x03;
  const d2 = (a & 0x0f).toString(16).toUpperCase();
  const rest = b.toString(16).toUpperCase().padStart(2, "0");
  return `${letter}${d1}${d2}${rest}`;
}

function decodeReadiness(bytes) {
  if (!bytes || bytes.length < 4) return null;
  const mil = Boolean(bytes[0] & 0x80);
  const dtcCount = bytes[0] & 0x7f;
  const spark = !(bytes[1] & 0x08);
  const names = spark
    ? [
        ["Misfire", 0, 0],
        ["Fuel system", 1, 1],
        ["Components", 2, 2],
        ["Catalyst", 0, 0, true],
        ["Heated catalyst", 1, 1, true],
        ["Evaporative system", 2, 2, true],
        ["Secondary air", 3, 3, true],
        ["A/C refrigerant", 4, 4, true],
        ["Oxygen sensor", 5, 5, true],
        ["Oxygen sensor heater", 6, 6, true],
        ["EGR", 7, 7, true],
      ]
    : [];
  const monitors = [];
  if (spark) {
    monitors.push(
      { name: "Misfire", available: Boolean(bytes[1] & 0x01), complete: !(bytes[1] & 0x10) },
      { name: "Fuel system", available: Boolean(bytes[1] & 0x02), complete: !(bytes[1] & 0x20) },
      { name: "Components", available: Boolean(bytes[1] & 0x04), complete: !(bytes[1] & 0x40) },
      { name: "Catalyst", available: Boolean(bytes[2] & 0x01), complete: !(bytes[3] & 0x01) },
      { name: "Heated catalyst", available: Boolean(bytes[2] & 0x02), complete: !(bytes[3] & 0x02) },
      { name: "Evaporative system", available: Boolean(bytes[2] & 0x04), complete: !(bytes[3] & 0x04) },
      { name: "Secondary air", available: Boolean(bytes[2] & 0x08), complete: !(bytes[3] & 0x08) },
      { name: "A/C refrigerant", available: Boolean(bytes[2] & 0x10), complete: !(bytes[3] & 0x10) },
      { name: "Oxygen sensor", available: Boolean(bytes[2] & 0x20), complete: !(bytes[3] & 0x20) },
      { name: "Oxygen sensor heater", available: Boolean(bytes[2] & 0x40), complete: !(bytes[3] & 0x40) },
      { name: "EGR", available: Boolean(bytes[2] & 0x80), complete: !(bytes[3] & 0x80) }
    );
  }
  return { mil, dtcCount, monitors: monitors.filter((item) => item.available) };
}

function parseSupported(basePid, bytes) {
  const supported = [];
  for (let i = 0; i < 32; i += 1) {
    const byte = bytes[Math.floor(i / 8)];
    const bit = 7 - (i % 8);
    if (byte & (1 << bit)) supported.push(basePid + i + 1);
  }
  return supported;
}

function parseElmPayload(raw) {
  const lines = raw
    .replace(/\r/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && line !== ">" && !/^SEARCHING/i.test(line) && !/^AT/i.test(line));

  const frames = [];
  for (const line of lines) {
    if (/NO DATA|UNABLE|ERROR|STOPPED|CAN ERROR|\?/i.test(line)) {
      return { error: line, bytes: [] };
    }
    const hex = line.replace(/[^0-9A-Fa-f]/g, "");
    if (hex.length >= 2) frames.push(hex);
  }
  if (!frames.length) return { error: "No data", bytes: [] };

  const messages = {};
  for (const hex of frames) {
    let body = hex;
    let ecu = "raw";
    if (/^(7E[0-9A-F]|18DAF1)/i.test(hex)) {
      const headerLen = hex.toUpperCase().startsWith("18DAF1") ? 8 : 3;
      ecu = hex.slice(0, headerLen).toUpperCase();
      body = hex.slice(headerLen);
    }
    const bytes = bytesFromHex(body);
    if (!bytes.length) continue;
    const pci = bytes[0];
    if (!messages[ecu]) messages[ecu] = { expected: 0, data: [] };
    if ((pci & 0xf0) === 0x10) {
      messages[ecu].expected = ((pci & 0x0f) << 8) + bytes[1];
      messages[ecu].data = bytes.slice(2);
    } else if ((pci & 0xf0) === 0x20) {
      messages[ecu].data.push(...bytes.slice(1));
    } else if ((pci & 0xf0) === 0x00) {
      messages[ecu].expected = pci;
      messages[ecu].data = bytes.slice(1);
    } else {
      messages[ecu].data.push(...bytes);
    }
  }

  const first = Object.values(messages)[0] || { data: [] };
  return { bytes: first.data, messages, raw: lines };
}

function decodePid(pid, bytes) {
  const info = PID_INFO[pid] || { name: `PID ${hexPid(pid)}`, unit: "" };
  let value = null;
  if (info.decode && bytes.length) {
    try {
      value = info.decode(bytes);
    } catch {
      value = null;
    }
  }
  return {
    pid: hexPid(pid),
    name: info.name,
    value,
    unit: info.unit || "",
    raw: bytes.map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" "),
  };
}

function decodeDtcs(bytes, mode) {
  if (!bytes.length) return [];
  let data = bytes.slice();
  if (data[0] === (0x40 + mode)) data = data.slice(1);
  if (data.length >= 1 && data.length % 2 === 1) data = data.slice(1);
  const codes = [];
  for (let i = 0; i + 1 < data.length; i += 2) {
    if (data[i] === 0 && data[i + 1] === 0) continue;
    codes.push(decodeDtc(data[i], data[i + 1]));
  }
  return codes;
}

class ElmBle {
  constructor() {
    this.device = null;
    this.writeChar = null;
    this.notifyChar = null;
    this.buffer = "";
    this.pending = null;
  }

  async connect(showAll = false) {
    if (!navigator.bluetooth) {
      throw new Error("This browser cannot use Bluetooth. Open Chrome on the Android phone.");
    }
    const options = showAll
      ? { acceptAllDevices: true, optionalServices: OPTIONAL_SERVICES }
      : {
          filters: [{ namePrefix: "vLinker" }, { namePrefix: "vlinker" }, { namePrefix: "IOS-Vlink" }],
          optionalServices: OPTIONAL_SERVICES,
        };
    this.device = await navigator.bluetooth.requestDevice(options);
    const server = await this.device.gatt.connect();
    const serial = await findSerial(server);
    this.writeChar = serial.write;
    this.notifyChar = serial.notify;
    await this.notifyChar.startNotifications();
    this.notifyChar.addEventListener("characteristicvaluechanged", (event) => {
      const chunk = new TextDecoder().decode(event.target.value);
      this.buffer += chunk;
      if (this.buffer.includes(">") && this.pending) {
        const done = this.pending;
        this.pending = null;
        const text = this.buffer;
        this.buffer = "";
        done.resolve(text);
      }
    });
    await this.command("ATZ", 3000);
    await this.command("ATE0");
    await this.command("ATL0");
    await this.command("ATS0");
    await this.command("ATH1");
    await this.command("ATSP0");
    await this.command("0100", 8000);
    return this.device.name || "vLinker MC+";
  }

  async command(cmd, timeoutMs = 2500) {
    if (!this.writeChar) throw new Error("Adapter is not connected.");
    this.buffer = "";
    const payload = new TextEncoder().encode(`${cmd}\r`);
    const reply = new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending = null;
        reject(new Error(`Timeout waiting for ${cmd}`));
      }, timeoutMs);
      this.pending = {
        resolve: (text) => {
          clearTimeout(timer);
          resolve(text);
        },
      };
    });
    for (let i = 0; i < payload.length; i += 20) {
      await this.writeChar.writeValue(payload.slice(i, i + 20));
    }
    return reply;
  }

  disconnect() {
    if (this.device?.gatt?.connected) this.device.gatt.disconnect();
  }
}

async function findSerial(server) {
  const services = await server.getPrimaryServices();
  for (const service of services) {
    const chars = await service.getCharacteristics();
    const notify = chars.find((item) => item.properties.notify || item.properties.indicate);
    const write = chars.find((item) => item.properties.write || item.properties.writeWithoutResponse);
    if (notify && write) return { notify, write };
    const both = chars.find(
      (item) =>
        (item.properties.notify || item.properties.indicate) &&
        (item.properties.write || item.properties.writeWithoutResponse)
    );
    if (both) return { notify: both, write: both };
  }
  throw new Error("Could not find the adapter serial channel.");
}

async function readPid(elm, mode, pid) {
  const raw = await elm.command(`${mode.toString(16).padStart(2, "0")}${hexPid(pid)}`);
  const parsed = parseElmPayload(raw);
  if (parsed.error) return { error: parsed.error, raw };
  let bytes = parsed.bytes;
  const expect = 0x40 + mode;
  if (bytes[0] === expect) bytes = bytes.slice(1);
  if (bytes[0] === pid) bytes = bytes.slice(1);
  if (mode === 2 && bytes.length) bytes = bytes.slice(1);
  return { bytes, raw };
}

async function fullScan(elm, vehicleId, onProgress) {
  const vehicle = VEHICLES[vehicleId];
  const started = new Date().toISOString();
  const report = (text, pct) => onProgress?.(text, pct);

  report("Reading adapter", 5);
  const voltageRaw = await elm.command("ATRV");
  const protocolRaw = await elm.command("ATDP");
  const voltageMatch = voltageRaw.match(/([0-9]+(?:\.[0-9]+)?)\s*V/i);

  report("Reading supported sensors", 12);
  const supported = [];
  for (const base of [0x00, 0x20, 0x40, 0x60, 0x80, 0xa0, 0xc0]) {
    const result = await readPid(elm, 1, base);
    if (result.error || !result.bytes?.length) break;
    const next = parseSupported(base, result.bytes);
    supported.push(...next.filter((pid) => pid % 0x20 !== 0));
    if (!next.includes(base + 0x20)) break;
  }

  report("Reading VIN", 20);
  let vin = "";
  try {
    const vinRaw = await elm.command("0902", 5000);
    const vinParsed = parseElmPayload(vinRaw);
    const ascii = (vinParsed.bytes || [])
      .filter((b) => b >= 32 && b < 127)
      .map((b) => String.fromCharCode(b))
      .join("")
      .replace(/^.*?([A-HJ-NPR-Z0-9]{17}).*$/, "$1");
    vin = ascii.length === 17 ? ascii : "";
  } catch {
    vin = "";
  }

  report("Reading fault codes", 28);
  const stored = decodeDtcs((await readPidBytes(elm, 0x03)), 0x03);
  const pending = decodeDtcs((await readPidBytes(elm, 0x07)), 0x07);
  const permanent = decodeDtcs((await readPidBytes(elm, 0x0a)), 0x0a);

  report("Reading freeze frame", 36);
  const freeze = await readPid(elm, 2, 0x02);
  const freezeDtc =
    freeze.bytes && freeze.bytes.length >= 2 && (freeze.bytes[0] || freeze.bytes[1])
      ? decodeDtc(freeze.bytes[0], freeze.bytes[1])
      : null;

  report("Reading readiness", 42);
  const ready = await readPid(elm, 1, 0x01);
  const readiness = decodeReadiness(ready.bytes);

  const pids = [];
  for (let i = 0; i < supported.length; i += 1) {
    const pid = supported[i];
    report(`Reading sensor ${hexPid(pid)}`, 45 + Math.round((i / Math.max(supported.length, 1)) * 50));
    try {
      const result = await readPid(elm, 1, pid);
      if (!result.error && result.bytes) pids.push(decodePid(pid, result.bytes));
    } catch {
      pids.push({ pid: hexPid(pid), name: PID_INFO[pid]?.name || `PID ${hexPid(pid)}`, value: null, unit: "", raw: "" });
    }
  }

  report("Scan complete", 100);
  return {
    collectedAt: started,
    finishedAt: new Date().toISOString(),
    source: "vLinker MC+",
    vehicle,
    adapter: {
      name: elm.device?.name || "vLinker MC+",
      voltage: voltageMatch ? Number(voltageMatch[1]) : voltageRaw.replace(/[>\r\n]/g, "").trim(),
      protocol: protocolRaw.replace(/[>\r\n]/g, "").trim(),
    },
    vin,
    dtcs: { stored, pending, permanent },
    freezeFrame: { dtc: freezeDtc },
    readiness,
    supportedPids: supported.map(hexPid),
    pids,
  };
}

async function readPidBytes(elm, mode) {
  const raw = await elm.command(mode.toString(16).padStart(2, "0").toUpperCase());
  const parsed = parseElmPayload(raw);
  return parsed.bytes || [];
}

function demoScan(vehicleId) {
  const vehicle = VEHICLES[vehicleId];
  const jazz = vehicleId === "jazz";
  return {
    collectedAt: new Date().toISOString(),
    finishedAt: new Date().toISOString(),
    source: "demo",
    vehicle,
    adapter: { name: "demo", voltage: 14.1, protocol: "ISO 15765-4 CAN" },
    vin: jazz ? "JHMGE8760YS000001" : "JMZKF6W7600123456",
    dtcs: { stored: [], pending: [], permanent: [] },
    freezeFrame: { dtc: null },
    readiness: {
      mil: false,
      dtcCount: 0,
      monitors: [
        { name: "Misfire", available: true, complete: true },
        { name: "Fuel system", available: true, complete: true },
        { name: "Components", available: true, complete: true },
        { name: "Catalyst", available: true, complete: true },
        { name: "Oxygen sensor", available: true, complete: true },
      ],
    },
    supportedPids: ["04", "05", "0C", "0D", "11", "2F", "42"],
    pids: [
      decodePid(0x04, [jazz ? 48 : 56]),
      decodePid(0x05, [jazz ? 128 : 130]),
      decodePid(0x0c, jazz ? [0x0b, 0xb8] : [0x0c, 0x80]),
      decodePid(0x0d, [0]),
      decodePid(0x11, [jazz ? 38 : 42]),
      decodePid(0x2f, [jazz ? 90 : 140]),
      decodePid(0x42, [0x37, 0x14]),
    ],
  };
}

window.ObdCollector = { VEHICLES, ElmBle, fullScan, demoScan };
