#!/usr/bin/env node
/* Minimal zero-dependency static server for PawHaven.
   Usage: node dev-server.js [port]  (default 8080) */
"use strict";

var http = require("http");
var fs = require("fs");
var path = require("path");
var url = require("url");

var PORT = Number(process.argv[2] || process.env.PORT || 8080);
var ROOT = __dirname;

var TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".md": "text/markdown; charset=utf-8",
  ".java": "text/plain; charset=utf-8"
};

var server = http.createServer(function (req, res) {
  var pathname = decodeURIComponent(url.parse(req.url).pathname || "/");
  if (pathname === "/") pathname = "/index.html";

  var filePath = path.join(ROOT, pathname);
  // keep requests inside the project root
  if (path.relative(ROOT, filePath).startsWith("..")) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    res.end("Forbidden");
    return;
  }

  fs.stat(filePath, function (err, stat) {
    if (err || !stat.isFile()) {
      // single-page app fallback
      filePath = path.join(ROOT, "index.html");
    }
    fs.readFile(filePath, function (readErr, data) {
      if (readErr) {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("Not found");
        return;
      }
      var ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        "Content-Type": TYPES[ext] || "application/octet-stream",
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "X-Content-Type-Options": "nosniff"
      });
      res.end(data);
    });
  });
});

server.listen(PORT, "0.0.0.0", function () {
  console.log("PawHaven running at http://localhost:" + PORT);
});
