// Forwards everything to the Next server on :3000 and listens on :3001.
// For Server Action responses it delivers the row that carries the <title> last,
// 1500 ms after the other rows. Nothing in the response is changed, only the order
// in which its rows reach the browser.
import http from 'node:http';

const TARGET = 3000;
const PORT = 3001;
const DELAY_MS = 1500;

http
  .createServer((req, res) => {
    const isAction = req.headers['next-action'] !== undefined;
    if (isAction) delete req.headers['accept-encoding'];
    const upstream = http.request(
      { host: 'localhost', port: TARGET, method: req.method, path: req.url, headers: req.headers },
      async (r) => {
        res.writeHead(r.statusCode, r.headers);
        if (!isAction) return r.pipe(res);
        const chunks = [];
        for await (const c of r) chunks.push(c);
        const text = Buffer.concat(chunks).toString('utf8');
        const m = /\n([0-9a-f]+:\[\["\$","title"[^\n]*\n)/.exec(text);
        if (!m) return res.end(text);
        res.write(text.slice(0, m.index + 1) + text.slice(m.index + 1 + m[1].length));
        setTimeout(() => res.end(m[1]), DELAY_MS);
      },
    );
    req.pipe(upstream);
  })
  .listen(PORT, () => console.log(`open http://localhost:${PORT}`));
