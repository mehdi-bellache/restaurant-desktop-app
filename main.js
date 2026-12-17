import electron from "electron";
import path from "path";
import url from "url";

import { kitchenPrinters } from "./dist/src/data/printers.js";

const app = electron.app;
const BrowserWindow = electron.BrowserWindow;

const __filename = url.fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let win;

function createWindow() {
  win = new BrowserWindow({
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
    },
  });
  // to load a local HTML file
  win.loadFile(path.join(__dirname, "index.html"));

  win.on("closed", () => {
    win = null;
  });
}

app.on("ready", createWindow);

const options = {
  silent: true,
  printBackground: false,
  color: false,
  usePrinterDefaultPageSize: true,
};

const ipcMain = electron.ipcMain;
ipcMain.handle("send-to-kitchen", async () => {
  let window;
  try {
    window = await createWindowForKitchenTicket();
    const results = await printKitchenTickets(window, kitchenPrinters);
    return results;
  } catch (e) {
    return kitchenPrinters.map((kitchenPrinter) => ({
      printer: kitchenPrinter.label,
      success: false,
      error: String(e),
    }));
  } finally {
    window?.close();
  }
});

async function createWindowForKitchenTicket() {
  const window = new BrowserWindow({ show: false });
  await window.loadFile(path.join(__dirname, "kitchenReceipt.html"));
  return window;
}

async function printKitchenTickets(window, kitchenPrinters) {
  let results = [];
  // foreach is strictly synchronous.
  for (const kitchenPrinter of kitchenPrinters) {
    const result = await printKitchenTicket(window, kitchenPrinter);
    results.push(result);
  }
  return results;
}

function printKitchenTicket(window, kitchenPrinter) {
  const printOptions = {
    ...options,
    deviceName: kitchenPrinter.name,
  };

  options.deviceName = kitchenPrinter.name;

  return new Promise((resolve) => {
    window.webContents.print(printOptions, (success, failureReason) => {
      resolve({
        printer: kitchenPrinter.label,
        success: success,
        error: success ? undefined : failureReason,
      });
    });
  });
}
