// Roteador local no lugar do Kong: /auth/v1 → GoTrue, /rest/v1 → PostgREST.
import http from "node:http";

const PORT = Number(process.env.GATEWAY_PORT ?? 54321);
const ROUTES = [
  ["/auth/v1", Number(process.env.GOTRUE_PORT ?? 9999)],
  ["/rest/v1", Number(process.env.PGRST_PORT ?? 54330)],
];

http
  .createServer((req, res) => {
    const origin = req.headers.origin ?? "*";
    const cors = {
      "access-control-allow-origin": origin,
      "access-control-allow-credentials": "true",
      "access-control-allow-headers": req.headers["access-control-request-headers"] ?? "*",
      "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    };
    if (req.method === "OPTIONS") {
      res.writeHead(204, cors);
      return res.end();
    }
    const route = ROUTES.find(([prefix]) => req.url.startsWith(prefix + "/") || req.url === prefix);
    if (!route) {
      res.writeHead(404, cors);
      return res.end("not found");
    }
    const [prefix, port] = route;
    const upstream = http.request(
      { host: "127.0.0.1", port, path: req.url.slice(prefix.length) || "/", method: req.method, headers: req.headers },
      (up) => {
        res.writeHead(up.statusCode ?? 502, { ...up.headers, ...cors });
        up.pipe(res);
      },
    );
    upstream.on("error", () => {
      res.writeHead(502, cors);
      res.end("upstream error");
    });
    req.pipe(upstream);
  })
  .listen(PORT, "127.0.0.1", () => console.log(`gateway em http://127.0.0.1:${PORT}`));
