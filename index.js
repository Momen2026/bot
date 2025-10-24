import express from "express";
import fetch from "node-fetch";

const app = express();
const ORIGIN = "http://k.gobiafra.com:20995"; // <-- ضع هنا عنوان سيرفرك الحقيقي

app.use(async (req, res) => {
  const target = ORIGIN + req.originalUrl;
  try {
    const headers = {};
    for (const [k, v] of Object.entries(req.headers)) headers[k] = v;
    headers["host"] = new URL(ORIGIN).host;

    const upstream = await fetch(target, {
      method: req.method,
      headers,
      body: req.method === "GET" || req.method === "HEAD" ? undefined : req,
    });

    upstream.headers.forEach((v, k) => res.setHeader(k, v));
    res.status(upstream.status);
    upstream.body.pipe(res);
  } catch (err) {
    res.status(502).send("Proxy error: " + err.message);
  }
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log("✅ Proxy running on port", port));
