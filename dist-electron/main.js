import { app, BrowserWindow, Menu, Tray } from "electron";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
process.env.APP_ROOT = path.join(__dirname, "..");
const VITE_DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];
const MAIN_DIST = path.join(process.env.APP_ROOT, "dist-electron");
const RENDERER_DIST = path.join(process.env.APP_ROOT, "dist");
process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, "public") : RENDERER_DIST;
const icon = path.join(process.env.VITE_PUBLIC, "parque.png");
let win;
let tray;
let isQuiting = false;
function createWindow() {
  win = new BrowserWindow({
    icon,
    webPreferences: {
      preload: path.join(__dirname, "preload.mjs")
    }
  });
  const trayMenu = Menu.buildFromTemplate([
    {
      label: "Abrir",
      click: () => win == null ? void 0 : win.show()
    },
    {
      label: "Sair",
      click: () => {
        isQuiting = true;
        app.quit();
      }
    }
  ]);
  tray = new Tray(icon);
  tray.setToolTip("Parque Aquático Tio Jaço");
  tray.setContextMenu(trayMenu);
  win.webContents.on("did-finish-load", () => {
    win == null ? void 0 : win.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString());
  });
  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(RENDERER_DIST, "index.html"));
  }
  tray.on("click", () => {
    win == null ? void 0 : win.show();
  });
  win.on("close", (e) => {
    if (!isQuiting) {
      e.preventDefault();
      win == null ? void 0 : win.hide();
    }
  });
}
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
    win = null;
  }
});
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
app.whenReady().then(createWindow);
export {
  MAIN_DIST,
  RENDERER_DIST,
  VITE_DEV_SERVER_URL
};
