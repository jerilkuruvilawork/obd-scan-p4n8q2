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
  0x12: { name: "Secondary air status", unit: "", decode: (b) => b[0] },
  0x13: { name: "Oxygen sensors present", unit: "", decode: (b) => b[0] },
  0x1c: { name: "OBD standard", unit: "", decode: (b) => b[0] },
  0x1e: { name: "Auxiliary input status", unit: "", decode: (b) => b[0] },
  0x1f: { name: "Run time since start", unit: "s", decode: (b) => 256 * b[0] + b[1] },
  0x21: { name: "Distance with MIL on", unit: "km", decode: (b) => 256 * b[0] + b[1] },
  0x22: { name: "Fuel rail pressure relative", unit: "kPa", decode: (b) => round(0.079 * (256 * b[0] + b[1]), 3) },
  0x23: { name: "Fuel rail gauge pressure", unit: "kPa", decode: (b) => 10 * (256 * b[0] + b[1]) },
  0x2c: { name: "Commanded EGR", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x2d: { name: "EGR error", unit: "%", decode: (b) => round((100 / 128) * b[0] - 100) },
  0x2e: { name: "Commanded evaporative purge", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x2f: { name: "Fuel tank level", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x30: { name: "Warm-ups since codes cleared", unit: "", decode: (b) => b[0] },
  0x31: { name: "Distance since codes cleared", unit: "km", decode: (b) => 256 * b[0] + b[1] },
  0x32: { name: "Evap system vapour pressure", unit: "Pa", decode: (b) => signed16(b[0], b[1]) / 4 },
  0x33: { name: "Barometric pressure", unit: "kPa", decode: (b) => b[0] },
  0x3c: { name: "Catalyst temp bank 1 sensor 1", unit: "°C", decode: (b) => round((256 * b[0] + b[1]) / 10 - 40) },
  0x3d: { name: "Catalyst temp bank 2 sensor 1", unit: "°C", decode: (b) => round((256 * b[0] + b[1]) / 10 - 40) },
  0x3e: { name: "Catalyst temp bank 1 sensor 2", unit: "°C", decode: (b) => round((256 * b[0] + b[1]) / 10 - 40) },
  0x3f: { name: "Catalyst temp bank 2 sensor 2", unit: "°C", decode: (b) => round((256 * b[0] + b[1]) / 10 - 40) },
  0x41: { name: "Monitor status this drive cycle", unit: "" },
  0x42: { name: "Control module voltage", unit: "V", decode: (b) => round((256 * b[0] + b[1]) / 1000, 3) },
  0x43: { name: "Absolute load", unit: "%", decode: (b) => round((100 / 255) * (256 * b[0] + b[1])) },
  0x44: { name: "Commanded equivalence ratio", unit: "lambda", decode: (b) => round((2 / 65536) * (256 * b[0] + b[1]), 3) },
  0x45: { name: "Relative throttle position", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x46: { name: "Ambient air temperature", unit: "°C", decode: (b) => b[0] - 40 },
  0x47: { name: "Absolute throttle position B", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x48: { name: "Absolute throttle position C", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x49: { name: "Accelerator pedal D", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x4a: { name: "Accelerator pedal E", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x4b: { name: "Accelerator pedal F", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x4c: { name: "Commanded throttle actuator", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x4d: { name: "Time run with MIL on", unit: "min", decode: (b) => 256 * b[0] + b[1] },
  0x4e: { name: "Time since codes cleared", unit: "min", decode: (b) => 256 * b[0] + b[1] },
  0x51: { name: "Fuel type", unit: "", decode: (b) => b[0] },
  0x52: { name: "Ethanol fuel", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x5a: { name: "Relative accelerator pedal", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x5b: { name: "Hybrid battery remaining", unit: "%", decode: (b) => round((100 / 255) * b[0]) },
  0x5c: { name: "Engine oil temperature", unit: "°C", decode: (b) => b[0] - 40 },
  0x5d: { name: "Fuel injection timing", unit: "°", decode: (b) => round((256 * b[0] + b[1]) / 128 - 210, 2) },
  0x5e: { name: "Engine fuel rate", unit: "L/h", decode: (b) => round((256 * b[0] + b[1]) / 20) },
  0x61: { name: "Driver demand torque", unit: "%", decode: (b) => b[0] - 125 },
  0x62: { name: "Actual engine torque", unit: "%", decode: (b) => b[0] - 125 },
  0x63: { name: "Engine reference torque", unit: "Nm", decode: (b) => 256 * b[0] + b[1] },
  0xa6: { name: "Odometer", unit: "km", decode: (b) => round((b[0] * 16777216 + b[1] * 65536 + b[2] * 256 + b[3]) / 10, 1) },
};

function signed16(a, b) {
  const value = 256 * a + b;
  return value > 32767 ? value - 65536 : value;
}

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

function replyLooksComplete(cmd, text) {
  if (!text.includes(">")) return false;
  const body = text.replace(/>/g, "").replace(/SEARCHING\.\.\./gi, "").trim();
  if (!body) return false;
  if (/NO DATA|STOPPED|UNABLE TO CONNECT|ERROR|CAN ERROR|\?/i.test(body)) return true;
  if (/^AT/i.test(cmd)) return /[0-9A-Za-z]/.test(body);
  const mode = parseInt(cmd.slice(0, 2), 16);
  if (Number.isNaN(mode)) return body.length > 0;
  const expect = (0x40 + mode).toString(16).toUpperCase();
  return body.toUpperCase().includes(expect) || /^\d+\s*$/m.test(body) || /^\d+:/m.test(body);
}

function parseElmPayload(raw) {
  const lines = String(raw || "")
    .replace(/\\r/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && line !== ">" && !/^SEARCHING/i.test(line));

  if (lines.some((line) => /NO DATA|UNABLE|STOPPED|CAN ERROR|\?/i.test(line)) && !lines.some((line) => /[0-9A-F]{2}/i.test(line))) {
    return { error: lines.find((line) => /NO DATA|UNABLE|STOPPED|CAN ERROR|\?/i.test(line)), bytes: [], messages: {}, raw: lines };
  }

  const messages = {};
  let multiline = [];
  const flushMultiline = () => {
    if (!multiline.length) return;
    const bytes = [];
    multiline.forEach((part) => bytes.push(...bytesFromHex(part)));
    const key = `multi-${Object.keys(messages).length}`;
    messages[key] = { data: bytes };
    multiline = [];
  };

  lines.forEach((line, index) => {
    if (/^\d+$/i.test(line)) return;
    const indexed = line.match(/^[0-9A-F]:\s*(.*)$/i);
    if (indexed) {
      multiline.push(indexed[1]);
      if (index === lines.length - 1) flushMultiline();
      return;
    }
    flushMultiline();
    if (/NO DATA|UNABLE|STOPPED|CAN ERROR|\?/i.test(line)) return;
    const hex = line.replace(/[^0-9A-Fa-f]/g, "");
    if (hex.length < 2) return;
    let body = hex;
    let ecu = `line-${index}`;
    if (/^(7E[0-9A-F]|18DAF1)/i.test(hex)) {
      const headerLen = hex.toUpperCase().startsWith("18DAF1") ? 8 : 3;
      ecu = hex.slice(0, headerLen).toUpperCase();
      body = hex.slice(headerLen);
    }
    const bytes = bytesFromHex(body);
    if (!bytes.length) return;
    const pci = bytes[0];
    const headered = ecu.startsWith("7E") || ecu.startsWith("18DAF1");
    if (headered && (pci & 0xf0) === 0x10) {
      messages[ecu] = { data: bytes.slice(2) };
    } else if (headered && (pci & 0xf0) === 0x20 && messages[ecu]) {
      messages[ecu].data.push(...bytes.slice(1));
    } else if (headered && (pci & 0xf0) === 0x00) {
      messages[ecu] = { data: bytes.slice(1) };
    } else {
      messages[ecu] = { data: bytes };
    }
  });
  flushMultiline();

  const preferred = messages["7E8"] || messages["18DAF110"] || Object.values(messages)[0] || { data: [] };
  return { bytes: preferred.data || [], messages, raw: lines };
}

function stripModePid(bytes, mode, pid) {
  let data = (bytes || []).slice();
  const expect = 0x40 + mode;
  if (data[0] === expect) data = data.slice(1);
  if ((mode === 1 || mode === 2 || mode === 9) && data[0] === pid) data = data.slice(1);
  if (mode === 2 && data.length) data = data.slice(1);
  if (mode === 9 && data[0] === 1) data = data.slice(1);
  return data;
}

function ecuEntries(parsed) {
  return Object.entries(parsed.messages || {}).map(([ecu, msg]) => ({ ecu, bytes: msg.data || [] }));
}

function pickEngineEntry(parsed, mode, pid) {
  const entries = ecuEntries(parsed)
    .map((entry) => ({ ecu: entry.ecu, bytes: stripModePid(entry.bytes, mode, pid) }))
    .filter((entry) => entry.bytes.length);
  return (
    entries.find((entry) => entry.ecu === "7E8" || entry.ecu === "18DAF110") ||
    entries[0] || { ecu: "", bytes: stripModePid(parsed.bytes, mode, pid) }
  );
}

function extractVin(parsed) {
  const entries = ecuEntries(parsed);
  const ordered = [
    ...entries.filter((entry) => entry.ecu === "7E8" || entry.ecu === "18DAF110"),
    ...entries,
  ];
  for (const entry of ordered) {
    const ascii = stripModePid(entry.bytes, 9, 0x02)
      .filter((b) => b >= 32 && b < 127)
      .map((b) => String.fromCharCode(b))
      .join("");
    const match = ascii.match(/[A-HJ-NPR-Z0-9]{17}/);
    if (match) return match[0];
  }
  return "";
}

function decodePid(pid, bytes) {
  const info = PID_INFO[pid] || { name: `PID ${hexPid(pid)}`, unit: "" };
  let value = null;
  let name = info.name;
  let unit = info.unit || "";
  if (pid >= 0x14 && pid <= 0x1b && bytes.length >= 2) {
    name = `Oxygen sensor ${pid - 0x13}`;
    value = {
      voltage: round(bytes[0] / 200, 3),
      trim: bytes[1] === 0xff ? null : round((100 / 128) * bytes[1] - 100),
    };
    unit = "V";
  } else if (pid >= 0x24 && pid <= 0x2b && bytes.length >= 4) {
    name = `Oxygen sensor ${pid - 0x23} lambda`;
    value = {
      lambda: round((2 / 65536) * (256 * bytes[0] + bytes[1]), 3),
      voltage: round((8 / 65536) * (256 * bytes[2] + bytes[3]), 3),
    };
  } else if (pid >= 0x34 && pid <= 0x3b && bytes.length >= 4) {
    name = `Oxygen sensor ${pid - 0x33} current`;
    value = {
      lambda: round((2 / 65536) * (256 * bytes[0] + bytes[1]), 3),
      current: round((256 * bytes[2] + bytes[3]) / 256 - 128, 3),
    };
    unit = "mA";
  } else if (info.decode && bytes.length) {
    try {
      value = info.decode(bytes);
    } catch {
      value = null;
    }
  }
  return {
    pid: hexPid(pid),
    name,
    value,
    unit,
    raw: bytes.map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" "),
  };
}

function asciiFromBytes(bytes) {
  return (bytes || [])
    .filter((b) => b >= 32 && b < 127)
    .map((b) => String.fromCharCode(b))
    .join("")
    .trim();
}

function hexFromBytes(bytes) {
  return (bytes || []).map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join("");
}

function chunkAscii(bytes, size) {
  const out = [];
  for (let i = 0; i < bytes.length; i += size) {
    const text = asciiFromBytes(bytes.slice(i, i + size));
    if (text) out.push(text);
  }
  return out;
}

function chunkHex(bytes, size) {
  const out = [];
  for (let i = 0; i < bytes.length; i += size) {
    const text = hexFromBytes(bytes.slice(i, i + size));
    if (text && !/^0+$/.test(text)) out.push(text);
  }
  return out;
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
    this.log = [];
    this.fast = false;
    this.quiet = false;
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
      if (this.pending && replyLooksComplete(this.pending.cmd, this.buffer)) {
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
    await this.command("ATCAF1");
    try { await this.command("ATAL"); } catch { /* adapter may ignore long messages */ }
    try { await this.command("ATSTFF"); } catch { /* keep default timeout */ }
    await this.command("ATSP0");
    await this.command("0100", 8000);
    return this.device.name || "vLinker MC+";
  }

  async command(cmd, timeoutMs = 4000) {
    if (!this.writeChar) throw new Error("Adapter is not connected.");
    await new Promise((resolve) => setTimeout(resolve, this.fast ? 15 : 120));
    this.buffer = "";
    const payload = new TextEncoder().encode(`${cmd}\r`);
    const reply = new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        const text = this.buffer;
        this.pending = null;
        this.buffer = "";
        if (text.trim()) resolve(text);
        else reject(new Error(`Timeout waiting for ${cmd}`));
      }, timeoutMs);
      this.pending = {
        cmd,
        resolve: (text) => {
          clearTimeout(timer);
          resolve(text);
        },
      };
    });
    for (let i = 0; i < payload.length; i += 20) {
      await this.writeChar.writeValue(payload.slice(i, i + 20));
    }
    const text = await reply;
    if (!this.quiet) this.log.push({ cmd, reply: text.replace(/\r/g, "\\r") });
    await new Promise((resolve) => setTimeout(resolve, this.fast ? 10 : 80));
    this.buffer = "";
    return text;
  }

  async commandMatched(cmd, timeoutMs = 4000, attempts = 3) {
    let last = "";
    for (let attempt = 0; attempt < attempts; attempt += 1) {
      try {
        last = await this.command(cmd, timeoutMs);
      } catch {
        last = "";
      }
      if (replyLooksComplete(cmd, last) && !/STOPPED/i.test(last)) return last;
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
    return last || "NO DATA\r>";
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
  const raw = await elm.commandMatched(`${mode.toString(16).padStart(2, "0")}${hexPid(pid)}`);
  const parsed = parseElmPayload(raw);
  if (parsed.error) return { error: parsed.error, raw, parsed };
  const picked = pickEngineEntry(parsed, mode, pid);
  return { bytes: picked.bytes, ecu: picked.ecu, raw, parsed };
}

async function discoverSupported(elm, onProgress) {
  let engineSeen = false;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const raw = await elm.commandMatched("0100", 8000);
    const parsed = parseElmPayload(raw);
    const ecus = Object.keys(parsed.messages || {});
    const bitmaps = Object.values(parsed.messages || {}).map((msg) => hexFromBytes(msg.data));
    engineSeen = ecus.includes("7E8") || ecus.includes("18DAF110") || bitmaps.some((hex) => /FE3FA8/i.test(hex));
    if (engineSeen) break;
    onProgress?.(`Waiting for engine computer (${attempt + 1}/12)`, 10);
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }

  const supported = new Set();
  const ecuIds = new Set();
  for (const base of [0x00, 0x20, 0x40, 0x60, 0x80, 0xa0, 0xc0]) {
    const result = await readPid(elm, 1, base);
    if (result.error || !result.parsed) break;
    let more = false;
    for (const entry of ecuEntries(result.parsed)) {
      ecuIds.add(entry.ecu);
      const bytes = stripModePid(entry.bytes, 1, base);
      if (bytes.length < 4) continue;
      const next = parseSupported(base, bytes);
      next.filter((pid) => pid % 0x20 !== 0).forEach((pid) => supported.add(pid));
      if (next.includes(base + 0x20)) more = true;
    }
    if (!more) break;
  }
  return { supported: [...supported].sort((a, b) => a - b), engineSeen, ecuIds: [...ecuIds] };
}

async function safeCommand(elm, cmd, timeoutMs = 4000) {
  try {
    return await elm.commandMatched(cmd, timeoutMs);
  } catch (error) {
    return `ERROR ${error.message || error}`;
  }
}

function decodePidFromParsed(parsed, pid) {
  const readings = [];
  for (const entry of ecuEntries(parsed)) {
    const bytes = stripModePid(entry.bytes, 1, pid);
    if (!bytes.length) continue;
    const decoded = decodePid(pid, bytes);
    decoded.ecu = entry.ecu;
    readings.push(decoded);
  }
  return readings;
}

async function readVehicleInfo(elm, report) {
  const info = {
    supported: [],
    vin: "",
    calibrationIds: [],
    cvn: [],
    ecuNames: [],
    performanceTracking: [],
    raw: {},
  };
  report("Reading vehicle information", 22);
  const supportRaw = await safeCommand(elm, "0900", 6000);
  info.raw["0900"] = supportRaw;
  const supportParsed = parseElmPayload(supportRaw);
  for (const entry of ecuEntries(supportParsed)) {
    const bytes = stripModePid(entry.bytes, 9, 0x00);
    if (bytes.length >= 4) {
      parseSupported(0x00, bytes).forEach((pid) => {
        if (!info.supported.includes(pid)) info.supported.push(pid);
      });
    }
  }

  const wanted = info.supported.length ? info.supported : [0x02, 0x04, 0x06, 0x08, 0x0a];
  for (const pid of wanted) {
    if (pid === 0x00 || pid % 0x20 === 0) continue;
    const cmd = `09${hexPid(pid)}`;
    const raw = await safeCommand(elm, cmd, 7000);
    info.raw[cmd] = raw;
    const parsed = parseElmPayload(raw);
    const engine = pickEngineEntry(parsed, 9, pid);
    if (pid === 0x02) info.vin = extractVin(parsed);
    if (pid === 0x04) info.calibrationIds = chunkAscii(engine.bytes, 16);
    if (pid === 0x06) info.cvn = chunkHex(engine.bytes, 4);
    if (pid === 0x0a) {
      const name = asciiFromBytes(engine.bytes);
      if (name) info.ecuNames.push(name);
    }
    if (pid === 0x08 || pid === 0x0b) {
      info.performanceTracking.push({ pid: hexPid(pid), raw: hexFromBytes(engine.bytes), ecu: engine.ecu });
    }
  }
  return info;
}

async function readFreezeFrame(elm, report) {
  report("Reading freeze frame", 36);
  const frame = { dtc: null, supportedPids: [], pids: [] };
  const dtcRaw = await safeCommand(elm, "020200", 5000);
  const dtcParsed = parseElmPayload(dtcRaw);
  const dtcEntry = pickEngineEntry(dtcParsed, 2, 0x02);
  if (dtcEntry.bytes.length >= 2 && (dtcEntry.bytes[0] || dtcEntry.bytes[1])) {
    frame.dtc = decodeDtc(dtcEntry.bytes[0], dtcEntry.bytes[1]);
  }
  if (!frame.dtc) return frame;

  for (const base of [0x00, 0x20, 0x40, 0x60]) {
    const raw = await safeCommand(elm, `02${hexPid(base)}00`, 5000);
    const parsed = parseElmPayload(raw);
    const bytes = pickEngineEntry(parsed, 2, base).bytes;
    if (bytes.length < 4) break;
    const next = parseSupported(base, bytes);
    next.filter((pid) => pid % 0x20 !== 0 && pid !== 0x02).forEach((pid) => frame.supportedPids.push(pid));
    if (!next.includes(base + 0x20)) break;
  }

  for (const pid of frame.supportedPids) {
    const raw = await safeCommand(elm, `02${hexPid(pid)}00`, 4000);
    const parsed = parseElmPayload(raw);
    const bytes = pickEngineEntry(parsed, 2, pid).bytes;
    if (bytes.length) frame.pids.push(decodePid(pid, bytes));
  }
  frame.supportedPids = frame.supportedPids.map(hexPid);
  return frame;
}

async function readMode06(elm, report) {
  report("Reading on-board test results", 78);
  const results = [];
  const supported = [];
  for (const base of [0x00, 0x20, 0x40, 0x60, 0x80, 0xa0]) {
    const raw = await safeCommand(elm, `06${hexPid(base)}`, 5000);
    const parsed = parseElmPayload(raw);
    if (parsed.error) break;
    let more = false;
    for (const entry of ecuEntries(parsed)) {
      let bytes = entry.bytes.slice();
      if (bytes[0] === 0x46) bytes = bytes.slice(1);
      if (bytes[0] === base) bytes = bytes.slice(1);
      if (bytes.length < 4) continue;
      const next = parseSupported(base, bytes);
      next.filter((id) => id % 0x20 !== 0).forEach((id) => {
        if (!supported.includes(id)) supported.push(id);
      });
      if (next.includes(base + 0x20)) more = true;
    }
    if (!more) break;
  }

  for (const mid of supported) {
    const raw = await safeCommand(elm, `06${hexPid(mid)}`, 5000);
    const parsed = parseElmPayload(raw);
    results.push({
      mid: hexPid(mid),
      raw: raw.replace(/\r/g, "\\r"),
      ecus: ecuEntries(parsed).map((entry) => ({ ecu: entry.ecu, raw: hexFromBytes(entry.bytes) })),
    });
  }
  return { supported: supported.map(hexPid), results };
}

async function fullScan(elm, vehicleId, onProgress, onLive) {
  const vehicle = VEHICLES[vehicleId];
  const started = new Date().toISOString();
  const report = (text, pct) => {
    onProgress?.(text, pct);
    onLive?.({ kind: "status", text, pct });
  };
  elm.log = [];

  report("Reading adapter", 4);
  const idRaw = await safeCommand(elm, "ATI");
  const voltageRaw = await safeCommand(elm, "ATRV");
  const protocolRaw = await safeCommand(elm, "ATDP");
  const protocolNumberRaw = await safeCommand(elm, "ATDPN");
  const voltageMatch = voltageRaw.match(/([0-9]+(?:\.[0-9]+)?)\s*V/i);
  if (voltageMatch) onLive?.({ kind: "value", key: "voltage", value: Number(voltageMatch[1]), unit: "V" });

  report("Reading supported sensors", 10);
  const discovery = await discoverSupported(elm, report);
  const supported = discovery.supported;
  const vehicleInfo = await readVehicleInfo(elm, report);
  if (vehicleInfo.vin) onLive?.({ kind: "value", key: "vin", value: vehicleInfo.vin, unit: "" });

  report("Reading fault codes", 30);
  const stored = await readAllDtcs(elm, 0x03);
  const pending = await readAllDtcs(elm, 0x07);
  const permanent = await readAllDtcs(elm, 0x0a);
  const faultCount = stored.length + pending.length + permanent.length;
  onLive?.({ kind: "value", key: "faults", value: faultCount ? `${faultCount} code${faultCount === 1 ? "" : "s"}` : "None", unit: "" });
  const freezeFrame = await readFreezeFrame(elm, report);

  report("Reading readiness", 42);
  const ready = await readPid(elm, 1, 0x01);
  const readiness = decodeReadiness(ready.bytes) || { mil: false, dtcCount: 0, monitors: [] };
  if (ready.ecu) readiness.ecu = ready.ecu;
  onLive?.({ kind: "value", key: "mil", value: readiness.mil ? "On" : "Off", unit: "" });
  const cycle = await readPid(elm, 1, 0x41);
  const driveCycle = decodeReadiness(cycle.bytes);

  const pids = [];
  for (let i = 0; i < supported.length; i += 1) {
    const pid = supported[i];
    report(`Reading sensor ${hexPid(pid)}`, 45 + Math.round((i / Math.max(supported.length, 1)) * 30));
    try {
      const raw = await elm.commandMatched(`01${hexPid(pid)}`, 4000);
      const parsed = parseElmPayload(raw);
      const readings = decodePidFromParsed(parsed, pid);
      if (readings.length) {
        const preferred = readings.find((item) => item.ecu === "7E8" || item.ecu === "18DAF110") || readings[0];
        pids.push({ ...preferred, readings });
        onLive?.({ kind: "pid", pid: preferred.pid, name: preferred.name, value: preferred.value, unit: preferred.unit });
      }
    } catch {
      pids.push({ pid: hexPid(pid), name: PID_INFO[pid]?.name || `PID ${hexPid(pid)}`, value: null, unit: "", raw: "" });
    }
  }

  const mode06 = await readMode06(elm, report);

  report("Scan complete", 100);
  return {
    collectedAt: started,
    finishedAt: new Date().toISOString(),
    source: "vLinker MC+",
    vehicle,
    adapter: {
      name: elm.device?.name || "vLinker MC+",
      identity: idRaw.replace(/[>\r\n]/g, "").trim(),
      voltage: voltageMatch ? Number(voltageMatch[1]) : voltageRaw.replace(/[>\r\n]/g, "").trim(),
      protocol: protocolRaw.replace(/[>\r\n]/g, "").trim(),
      protocolNumber: protocolNumberRaw.replace(/[>\r\n]/g, "").trim(),
      engineComputer: discovery.engineSeen ? "found" : "not found",
      ecus: discovery.ecuIds,
    },
    vin: vehicleInfo.vin,
    vehicleInfo,
    dtcs: { stored, pending, permanent },
    freezeFrame,
    readiness,
    driveCycle,
    supportedPids: supported.map(hexPid),
    pids,
    mode06,
    rawLog: elm.log,
  };
}

async function readAllDtcs(elm, mode) {
  const raw = await elm.commandMatched(mode.toString(16).padStart(2, "0").toUpperCase());
  const parsed = parseElmPayload(raw);
  const codes = new Set();
  const entries = ecuEntries(parsed);
  if (!entries.length && parsed.bytes?.length) entries.push({ ecu: "", bytes: parsed.bytes });
  for (const entry of entries) {
    decodeDtcs(entry.bytes, mode).forEach((code) => codes.add(code));
  }
  return [...codes];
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

const LIVE_PIDS = [0x0d, 0x0c, 0x11, 0x49, 0x04];

async function readLivePid(elm, pid) {
  const raw = await elm.command(`01${hexPid(pid)}`, 1800);
  const parsed = parseElmPayload(raw);
  if (parsed.error) return null;
  const readings = [];
  for (const entry of ecuEntries(parsed)) {
    const bytes = stripModePid(entry.bytes, 1, pid);
    if (!bytes.length) continue;
    const decoded = decodePid(pid, bytes);
    decoded.ecu = entry.ecu;
    readings.push(decoded);
  }
  if (!readings.length) return null;
  return readings.find((item) => item.ecu === "7E8" || item.ecu === "18DAF110") || readings[0];
}

function driveState(speedKmh, accelMs2, pedalPct, throttlePct) {
  if (speedKmh < 1.5) return "stopped";
  if (accelMs2 <= -1) return "braking";
  if (accelMs2 >= 0.8 || (pedalPct ?? throttlePct ?? 0) >= 25 && accelMs2 > 0.3) return "accelerating";
  return "cruising";
}

async function liveMonitor(elm, vehicleId, onSample, shouldStop) {
  const vehicle = VEHICLES[vehicleId];
  const started = new Date().toISOString();
  const samples = [];
  let previous = null;
  let peakAccel = 0;
  let peakBrake = 0;
  let cycle = 0;
  elm.fast = true;
  elm.quiet = true;
  try {
    while (!shouldStop()) {
      const at = Date.now();
      const values = {};
      for (const pid of LIVE_PIDS) {
        if (shouldStop()) break;
        try {
          const reading = await readLivePid(elm, pid);
          if (reading && typeof reading.value === "number") values[pid] = reading.value;
        } catch {
          /* keep the rest of the cycle */
        }
      }
      const extras = [0x05, 0x0f, 0x10, 0x2f, 0x42];
      try {
        const reading = await readLivePid(elm, extras[cycle % extras.length]);
        if (reading && typeof reading.value === "number") values[extras[cycle % extras.length]] = reading.value;
      } catch {
        /* optional */
      }
      const speedKmh = values[0x0d];
      let accelMs2 = null;
      if (typeof speedKmh === "number" && previous && typeof previous.speedKmh === "number") {
        const dt = (at - previous.at) / 1000;
        if (dt > 0.2) {
          accelMs2 = round(((speedKmh - previous.speedKmh) / 3.6) / dt, 2);
          if (accelMs2 > peakAccel) peakAccel = accelMs2;
          if (accelMs2 < peakBrake) peakBrake = accelMs2;
        }
      }
      const sample = {
        t: new Date(at).toISOString(),
        elapsedMs: at - Date.parse(started),
        speedKmh: speedKmh ?? null,
        speedMph: typeof speedKmh === "number" ? round(speedKmh / 1.609344, 1) : null,
        rpm: values[0x0c] ?? null,
        throttlePct: values[0x11] ?? null,
        pedalPct: values[0x49] ?? null,
        loadPct: values[0x04] ?? null,
        coolantC: values[0x05] ?? previous?.coolantC ?? null,
        intakeC: values[0x0f] ?? previous?.intakeC ?? null,
        mafGs: values[0x10] ?? previous?.mafGs ?? null,
        fuelPct: values[0x2f] ?? previous?.fuelPct ?? null,
        voltage: values[0x42] ?? previous?.voltage ?? null,
        accelMs2,
        state: typeof speedKmh === "number" ? driveState(speedKmh, accelMs2 ?? 0, values[0x49], values[0x11]) : "waiting",
      };
      samples.push(sample);
      previous = {
        at,
        speedKmh,
        coolantC: sample.coolantC,
        intakeC: sample.intakeC,
        mafGs: sample.mafGs,
        fuelPct: sample.fuelPct,
        voltage: sample.voltage,
      };
      onSample?.(sample, {
        samples: samples.length,
        peakAccel,
        peakBrake,
        elapsedMs: sample.elapsedMs,
      });
      cycle += 1;
    }
  } finally {
    elm.fast = false;
    elm.quiet = false;
  }
  return {
    collectedAt: started,
    finishedAt: new Date().toISOString(),
    source: "vLinker MC+",
    kind: "drive-log",
    vehicle,
    adapter: { name: elm.device?.name || "vLinker MC+" },
    note: "Braking is inferred from falling speed. This car does not publish a standard brake-pedal PID.",
    summary: {
      samples: samples.length,
      peakAccelMs2: peakAccel,
      peakBrakeMs2: peakBrake,
      maxSpeedKmh: samples.reduce((max, sample) => Math.max(max, sample.speedKmh || 0), 0),
      maxRpm: samples.reduce((max, sample) => Math.max(max, sample.rpm || 0), 0),
    },
    samples,
  };
}

function demoDriveLog(vehicleId) {
  const vehicle = VEHICLES[vehicleId];
  const started = Date.now() - 12000;
  const samples = [];
  let peakAccel = 0;
  let peakBrake = 0;
  let previous = null;
  for (let i = 0; i < 24; i += 1) {
    const at = started + i * 500;
    const speedKmh = i < 8 ? i * 6 : i < 16 ? 48 : Math.max(0, 48 - (i - 15) * 6);
    let accelMs2 = null;
    if (previous) accelMs2 = round(((speedKmh - previous) / 3.6) / 0.5, 2);
    if (accelMs2 > peakAccel) peakAccel = accelMs2 || 0;
    if (accelMs2 < peakBrake) peakBrake = accelMs2 || 0;
    const pedalPct = i < 8 ? 35 : i < 16 ? 12 : 0;
    samples.push({
      t: new Date(at).toISOString(),
      elapsedMs: i * 500,
      speedKmh,
      speedMph: round(speedKmh / 1.609344, 1),
      rpm: speedKmh === 0 ? 800 : 1200 + speedKmh * 25,
      throttlePct: pedalPct + 4,
      pedalPct,
      loadPct: i < 8 ? 55 : 22,
      coolantC: 78,
      intakeC: 18,
      mafGs: speedKmh === 0 ? 3.4 : 8 + speedKmh / 4,
      fuelPct: 38,
      voltage: 14.1,
      accelMs2,
      state: driveState(speedKmh, accelMs2 ?? 0, pedalPct, pedalPct + 4),
    });
    previous = speedKmh;
  }
  return {
    collectedAt: new Date(started).toISOString(),
    finishedAt: new Date().toISOString(),
    source: "demo",
    kind: "drive-log",
    vehicle,
    adapter: { name: "demo" },
    note: "Demo drive log. This is sample data, not from the car.",
    summary: {
      samples: samples.length,
      peakAccelMs2: peakAccel,
      peakBrakeMs2: peakBrake,
      maxSpeedKmh: 48,
      maxRpm: 2400,
    },
    samples,
  };
}

window.ObdCollector = { VEHICLES, ElmBle, fullScan, demoScan, liveMonitor, demoDriveLog, parseElmPayload, extractVin, parseSupported };
