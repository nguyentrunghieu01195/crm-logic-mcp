// Test-only transport for socket-restricted runners. Exercise Node's real HTTP
// parser, middleware and SDK over paired streams without binding any TCP port.
import http from 'node:http';
import { duplexPair } from 'node:stream';
let active;
http.Server.prototype.listen = function (port, host, ready) {
  if (port !== 0 || host !== '127.0.0.1') throw Error('Only local test servers supported');
  active = this;
  this.address = () => ({ port: 8080, address: host, family: 'IPv4' });
  this.close = (callback) => {
    active = undefined;
    callback?.();
  };
  queueMicrotask(ready);
  return this;
};
globalThis.fetch = async (url, options = {}) => {
  const target = new URL(url);
  if (!active || target.origin !== 'http://127.0.0.1:8080') throw Error('Unexpected HTTP target');
  const [server, client] = duplexPair();
  for (const side of [client, server])
    Object.assign(side, {
      remoteAddress: '127.0.0.1',
      setTimeout() {
        return this;
      },
      setNoDelay() {
        return this;
      },
      setKeepAlive() {
        return this;
      },
    });
  server.once('close', () => client.destroy());
  active.emit('connection', server);
  return new Promise((resolve, reject) => {
    const request = http.request(
      target,
      {
        method: options.method,
        headers: { ...options.headers, connection: 'close' },
        createConnection: () => client,
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('error', reject);
        res.on('end', () =>
          resolve(
            new Response(chunks.length ? Buffer.concat(chunks) : null, {
              status: res.statusCode,
              headers: res.headers,
            }),
          ),
        );
      },
    );
    request.on('error', reject);
    request.end(options.body);
  });
};
