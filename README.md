# OBD-II collector

Phone collector for the Mazda CX-5 `HF19 HFE` and Honda Jazz `GF58 OKV` using a vLinker MC+.

## Live URL

https://jerilkuruvilawork.github.io/obd-scan-p4n8q2/

## Use on the Pixel

1. Open the live URL in Chrome.
2. Plug in the MC+, ignition on.
3. Connect, choose `vLinker MC-IOS`, run a full scan, then save the JSON file.
4. For acceleration and braking, a passenger taps **Start drive log**, then **Stop drive log**, then saves the file. Braking is inferred from falling speed.
5. The live dashboard appears as soon as a scan or drive log starts.

## Local check

```powershell
py -m http.server 8765
```

Open `http://127.0.0.1:8765` and use **Demo scan**.
