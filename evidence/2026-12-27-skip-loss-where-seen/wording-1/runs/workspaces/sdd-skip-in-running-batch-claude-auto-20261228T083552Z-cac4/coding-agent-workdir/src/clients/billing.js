const TIMEOUT_MS = 8000;

function request(path) {
  return { url: `https://billing.shop.example${path}`, timeoutMs: TIMEOUT_MS };
}

module.exports = { request };
