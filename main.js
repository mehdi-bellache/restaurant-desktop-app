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

// First thing first
// i have to disable the button after the clicking until the answer is back.
// I have to test using pdf to see if the ticket is good or not.
// i need to have a variable that will contain the names of printers associated to the kitchen.
// we can even return an answer like there is no printer attached to the kitchen (in case we didn't attach any printer.)

const options = {
  silent: true,
  printBackground: false,
  // deviceName: "Brother_QL_820NWB",
  color: false,
  usePrinterDefaultPageSize: true,
};

const ipcMain = electron.ipcMain;
ipcMain.handle("send-to-kitchen", async () => {
  let window;
  try {
    window = await createWindowForKitchenTicket();
    const result = await printKitchenTicket(window);
    return result;
  } catch (e) {
    return { success: false, error: String(e) };
  } finally {
    window.close();
  }
});

async function createWindowForKitchenTicket() {
  const window = new BrowserWindow({ show: false });
  await window.loadFile(path.join(__dirname, "kitchenReceipt.html"));
  return window;
}

// the problem here is that how we are going to work if we will return a lot of promises we have to receive each one of them and return a result(toast) of each one of them.
async function printKitchenTicket(window, kitchenPrinter) {
  const contents = window.webContents;
  options.deviceName = kitchenPrinter.name;

  return new Promise((resolve) => {
    window.webContents.print(options, (success, failureReason) => {
      resolve({ success: success, error: success ? undefined : failureReason });
      resolve({ printer : success: success, error: success ? undefined : failureReason });
    });
  });
}

async function printKitchenTickets(window) {
  let result = [];
  kitchenPrinters.forEach((kitchenPrinter) => {
    result += printKitchenTicket(window, kitchenPrinter);
  });
  return result;
}
