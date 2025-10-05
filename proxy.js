const http = require("http");

const PORT = 5569;
const HUB_HOST = "localhost";
const HUB_PORT = 4444;

const server = http.createServer((req, res) => {
  // Handle CORS for browser
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");

  if (req.method === "OPTIONS") {
    res.writeHead(200);
    return res.end();
  }

  // Clone headers safely
  const headers = { ...req.headers };

  // 🚨 Strip Origin so Grid won't complain
  if (headers["origin"]) {
    console.log("🔎 Removing Origin header:", headers["origin"]);
    delete headers["origin"];
  }

  // Fix Content-Type if it's JSON without charset
  if (
    headers["content-type"] &&
    headers["content-type"].startsWith("application/json") &&
    !headers["content-type"].includes("charset")
  ) {
    headers["content-type"] = "application/json; charset=utf-8";
    console.log("⚡ Fixed Content-Type:", headers["content-type"]);
  }

  const options = {
    hostname: HUB_HOST,
    port: HUB_PORT,
    path: req.url.replace(/^\/wd\/[^\/]+\/hub/, "/wd/hub"),
    method: req.method,
    headers,
  };

  const proxyReq = http.request(options, (proxyRes) => {
    // Forward Hub headers
    Object.entries(proxyRes.headers).forEach(([key, value]) => {
      res.setHeader(key, value);
    });

    // Always enforce CORS for the browser
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");

    res.writeHead(proxyRes.statusCode);
    proxyRes.pipe(res);
  });

  req.pipe(proxyReq);

  proxyReq.on("error", (err) => {
    console.error("Proxy error:", err);
    res.writeHead(500);
    res.end("Proxy error");
  });
});

server.listen(PORT, () =>
  console.log(`🚀 Proxy running with CORS + charset fix at http://localhost:${PORT}`)
);
