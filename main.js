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
    // const results = await printKitchenTickets(window, kitchenPrinters);
    // const results = await printKitchenTickets(window, kitchenPrinters);
    const results = await printKitchenTicketPdf(window, kitchenPrinters);
    return results;
  } catch (e) {
    return kitchenPrinters.map((kitchenPrinter) => ({
      printer: kitchenPrinter.label,
      success: false,
      error: String(e),
    }));
  } finally {
    // window?.close();
  }
});

async function createWindowForKitchenTicket() {
  const window = new BrowserWindow({ show: true });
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

const pdfPath = path.join(__dirname, "test.pdf");
import fs from "node:fs";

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

function printKitchenTicketPdf(window, kitchenPrinter) {
  const pdfOptions = {
    margins: {
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
    },
    pageSize: {
      width: 3.15, // ~80mm (mets 2.28 pour un rouleau de 58mm)
      height: 3, // hauteur fixe (ex: 11 pouces, ou plus si ton ticket est long)
    },
    printBackground: true, // si tu as des fonds colorés/bordures en CSS
  };
  return new Promise((resolve) => {
    window.webContents
      .printToPDF(pdfOptions)
      .then((data) => {
        fs.writeFile(pdfPath, data, (error) => {
          if (error) {
            resolve({
              printer: kitchenPrinter.label,
              success: false,
              error: error.message,
            });
            return;
          }
          console.log(`Wrote PDF successfully to ${pdfPath}`);
          resolve({
            printer: kitchenPrinter.label,
            success: true,
            error: undefined,
          });
        });
      })
      .catch((error) => {
        resolve({
          printer: kitchenPrinter.label,
          success: false,
          error: error.message,
        });
      });
  });
}
