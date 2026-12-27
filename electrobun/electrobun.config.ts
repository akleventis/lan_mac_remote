import type { ElectrobunConfig } from "electrobun";

export default {
  app: {
    name: "Mac Remote",
    identifier: "com.alexleventis.macremote",
    version: "2.1.0",
  },
  runtime: {
    exitOnLastWindowClosed: false,
  },
  build: {
    mainProcess: "bun",
    bun: {
      entrypoint: "src/bun/index.ts",
    },
    copy: {
      // copy destinations are relative to Contents/Resources/app/ in the bundle
      "../go_binary": "go_binary",
      "src/mainview/index.html": "views/mainview/index.html",
      "src/mainview/icon.png": "views/mainview/icon.png",
    },
    mac: {
      // ship the app unpacked, the self-extractor crashes when opened from the dmg
      bundleMode: "expanded",
      bundleCEF: false,
      icons: "../assets/app.iconset",
    },
  },
} satisfies ElectrobunConfig;
