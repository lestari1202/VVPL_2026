import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);
const htmlPath = path.join(currentDir, "index.html");

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, "http://127.0.0.1:3000");

  if (requestUrl.pathname === "/" && req.method === "GET") {
    try {
      const html = await readFile(htmlPath, "utf8");

      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
      });

      res.end(html);
    } catch (error) {
      console.error(error);
      res.writeHead(500);
      res.end("Gagal membuka aplikasi.");
    }

    return;
  }

  res.writeHead(404, {
    "Content-Type": "text/plain",
  });

  res.end("Halaman tidak ditemukan.");
});

server.listen(3000, "127.0.0.1", () => {
  console.log("Portal KRS latihan berjalan di http://127.0.0.1:3000");
});
