# OBD-II collector

Phone collector for the Mazda CX-5 `HF19 HFE` and Honda Jazz `GF58 OKV` using a vLinker MC+.

## Use on the Pixel

1. Host this folder over HTTPS. Chrome on Android only allows Bluetooth on HTTPS or localhost.
2. Open the page in Chrome.
3. Plug in the MC+, ignition on.
4. Connect, choose `vLinker MC-IOS`, run a full scan, then save the JSON file.

## Local check

```powershell
py -m http.server 8765
```

Open `http://127.0.0.1:8765` and use **Demo scan**.
