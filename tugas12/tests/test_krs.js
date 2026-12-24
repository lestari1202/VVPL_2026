import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { performance } from "node:perf_hooks";

const BASE_URL = "http://127.0.0.1:3000/";
const TOTAL_RUNS = 10;

const root = process.cwd();
const resultDir = path.join(root, "tugas12", "hasil");
const logDir = path.join(resultDir, "logs");

await mkdir(logDir, { recursive: true });

const results = [];
const browser = await chromium.launch({ headless: true });

try {
  for (let i = 1; i <= TOTAL_RUNS; i++) {
    const runId = `RUN-${String(i).padStart(2, "0")}`;
    const startTime = new Date();
    const timer = performance.now();

    let lastStep = "Membuka aplikasi";
    let result = "PASS";
    let errorMessage = "";

    const log = [];

    const context = await browser.newContext();
    const page = await context.newPage();

    try {
      log.push("Membuka aplikasi latihan KRS");
      await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });

      lastStep = "Login";
      await page.getByLabel("Username").fill("mahasiswa01");
      await page.getByLabel("Password").fill("KRS12345");
      await page.getByRole("button", { name: "Login" }).click();

      await page.getByText("Dashboard Mahasiswa").waitFor();
      assert.equal(
        await page.locator("#student-name").textContent(),
        "Mahasiswa Uji",
      );
      log.push("Login berhasil");

      lastStep = "Pencarian kelas IF-301";
      await page.getByLabel("Kode atau nama mata kuliah").fill("IF-301");
      await page.getByRole("button", { name: "Cari Kelas" }).click();

      await page.getByText("IF-301 - Pengujian Perangkat Lunak").waitFor();
      log.push("Kelas IF-301 ditemukan");

      lastStep = "Menambahkan kelas";
      await page.getByRole("button", { name: "Tambah Kelas" }).click();

      await page.locator("#selected-message").waitFor();
      assert.equal(
        (await page.locator("#selected-message").innerText()).trim(),
        "Kelas IF-301 berhasil ditambahkan ke daftar KRS.",
      );
      log.push("Kelas berhasil ditambahkan");

      lastStep = "Mengirim KRS";
      await page.getByRole("button", { name: "Kirim KRS" }).click();

      await page.locator("#submission-proof").waitFor();
      assert.equal(
        (await page.locator("#submission-status").innerText()).trim(),
        "KRS tersimpan",
      );
      assert.equal(
        await page.locator("#application-number").textContent(),
        "KRS-2026-0001",
      );
      log.push("Pengajuan KRS berhasil diverifikasi");

      await page.screenshot({
        path: path.join(resultDir, `${runId}.png`),
        fullPage: true,
      });

      log.push("Screenshot hasil pengujian tersimpan");
    } catch (error) {
      result = "FAIL";
      errorMessage = error.message;
      log.push(`GAGAL pada tahap: ${lastStep}`);
      log.push(error.message);

      await page
        .screenshot({
          path: path.join(resultDir, `${runId}-failure.png`),
          fullPage: true,
        })
        .catch(() => {});
    } finally {
      const duration = Number((performance.now() - timer).toFixed(2));

      await writeFile(
        path.join(logDir, `${runId}.log`),
        log.join("\n"),
        "utf8",
      );

      results.push({
        run_id: runId,
        timestamp: startTime.toISOString(),
        duration_ms: duration,
        build: "LOCAL-1",
        browser: `Chromium ${browser.version()}`,
        synthetic_data_id: "SYN-001",
        result,
        last_step: lastStep,
        log_reference: `logs/${runId}.log`,
        error: errorMessage,
      });

      console.log(`${runId}: ${result} | ${duration} ms | ${lastStep}`);

      await context.close();
    }
  }
} finally {
  await browser.close();
}

const csvHeader = [
  "run_id",
  "timestamp",
  "duration_ms",
  "build",
  "browser",
  "synthetic_data_id",
  "result",
  "last_step",
  "log_reference",
  "error",
];

const csvEscape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;

const csv = [
  csvHeader.join(","),
  ...results.map((row) =>
    csvHeader.map((key) => csvEscape(row[key])).join(","),
  ),
].join("\n");

await writeFile(path.join(resultDir, "riwayat_10_run.csv"), csv, "utf8");

await writeFile(
  path.join(resultDir, "riwayat_10_run.json"),
  JSON.stringify(results, null, 2),
  "utf8",
);

const passed = results.filter((row) => row.result === "PASS").length;
const failed = results.length - passed;

console.log("\n===== RINGKASAN PENGUJIAN GUI =====");
console.log(`Total pengujian : ${results.length}`);
console.log(`Berhasil        : ${passed}`);
console.log(`Gagal           : ${failed}`);
console.log(
  `Persentase      : ${((passed / results.length) * 100).toFixed(2)}%`,
);

if (failed > 0) {
  process.exitCode = 1;
}

