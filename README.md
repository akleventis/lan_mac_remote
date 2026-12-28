# MacOS Local Area Network Remote <img width=35 src="assets/icon.png" style="vertical-align: text-bottom;" />
Enables your phone to trigger keypresses/OS events on a Mac over HTTP using TCP/IP

[Download Mac Remote (latest release)](https://github.com/akleventis/lan_mac_remote/releases/latest)

Big shoutout to Tanner Roof [@rooftb](https://github.com/rooftb) for helping out with the client-side UX

## Overview
This application runs a Go server on your Mac that exposes an API for triggering keypresses and system events. It also serves a locally hosted Next.js static build, accessible from any device on the same local network.

### Limitations
- **Private networks only** — both devices must be on the same private network (home or office WiFi). Public networks (hotels, airports, cafes) typically enforce client isolation, which blocks device-to-device communication even when connected to the same network.

<img align='right' width=170 src="assets/qr.png" />

### Available OS Actions
- Play / Pause
- Previous / Next Track
- Sleep
- Arrow Key Left / Right
- Brightness Up / Down
- Volume Up / Down
- Spacebar

<img align='right' width=170 src="assets/screen.png" />

### UI Features
- Background color picker modal (saves preference locally)
- Info page displaying icon-to-action mappings


### System Requirements
- Apple Silicon (arm64, M1 or newer)
- macOS 11 Big Sur or later

### Installation
1. Download the DMG file
2. Drag Mac Remote to your Applications folder
3. Launch app from Applications folder
5. Eject DMG file

### macOS Gatekeeper Warnings

You may encounter one or both of the following errors when launching the app for the first time. This happens because the app isn't signed with an Apple Developer certificate ($99/year — no thanks).

1. `“Mac Remote” is damaged and can’t be opened. You should eject the disk image.`

Fix: Remove the quarantine attribute via
```bash
xattr -d com.apple.quarantine "/path/to/Mac Remote.app"
```

### Accessibility
You will need to update two settings in macOS to grant permission:

1. **System Events** – corresponds to play/prev/next track  
   > **System Settings → Privacy & Security → Automation**  
   Locate **Mac Remote** and toggle **System Events** on.

2. **Basic Accessibility** – corresponds to keystrokes  
   > **System Settings → Privacy & Security → Accessibility**  
   Locate **Mac Remote** and toggle it on.

## Developer Overview

### Components

[client](./client/): Static Next.js build served through go server. Runs on a device connected to the same network and acts as the user interface for sending commands

[server](./server/api.go): Go server running on mac that handles triggering OS operations based on incoming http requests. Includes fileserver for Next.js static build

[electrobun](./electrobun/): Desktop application UI. Opens a window to display the QR code and server IP address


### Setup
Runtimes (Node 24, Go 1.26, Bun 1.3) are pinned in `mise.toml`.

```bash
git clone https://github.com/akleventis/lan_mac_remote.git && cd lan_mac_remote
brew install qrencode   # QR code for the dev landing page
mise install            # runtimes
mise run setup          # secret-scanning hook + client, electrobun and Go dependencies
mise run dev            # Go server + Next.js dev server on the local network
```

Other tasks: `mise run build` (Next.js export embedded in `go_binary`), `mise run package` (Mac Remote.dmg), `mise run test`, `mise run lint`. No secrets are needed.

### Scripts
| file | description|
| :--: | :--: |
|[start_client.sh](./scripts/start_client.sh)| Launches the client app locally, making it accessible on the local network |
|[start_server.sh](./scripts/start_server.sh)| Starts the Go server in development mode |
|[start_app_dev.sh](./scripts/start_app_dev.sh)| Runs both the client and server for local development |
|[start_app_prod.sh](./scripts/start_app_prod.sh)| Builds the Next.js static export and Go binary, then runs the binary |
|[build_client.sh](./scripts/build_client.sh)| Builds the Next.js static export |
|[build_server.sh](./scripts/build_server.sh)| Compiles Go binary |
|[build_app.sh](./scripts/build_app.sh)| Compiles the Next.js static export and Go binary without running them |
|[build_dmg.sh](./scripts/build_dmg.sh)| Builds the full app bundle and packages it as a DMG |

> Note: You may need to update permissions to make executable: `chmod +x scripts/*`

### Electrobun
Electrobun is the desktop application that launches the go_binary executable and opens the user interface
- Pinned to 2.0.8 although it is newer than the usual 6-12 month rule: 1.x builds are killed by macOS 26+ (bad CLI signature), and 2.0.8 can ship an app that opens from the DMG
- `cd electrobun && bun start`

### Releasing
Release from a Mac that has the signing certificate (see below).
1. Bump `version` in `electrobun/electrobun.config.ts` and both `package.json` files, merge to `main`
2. On `main`: `mise run package && gh release create v2.1.0 "Mac Remote.dmg" --generate-notes`

### Signing
`build_dmg.sh` signs the app with a free self-signed certificate, `Mac Remote Self-Signed`. macOS then keeps the Accessibility and Automation permissions when a new build replaces an old one. It doesn't remove the Gatekeeper warning above.
- Keep a `.p12` backup of it in 1Password (**Personal** vault, same name). On a new Mac, import that into the login keychain
- Without it the build still works, but permissions must be granted again after each install

## Support
- For support, please [open an issue](https://github.com/akleventis/lan_mac_remote/issues) 
