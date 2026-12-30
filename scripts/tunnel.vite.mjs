// Serves only out-public and passes /api/v1 on; the database and the dev server stay private.
export default {
  // no-transform: Cloudflare's Rocket Loader would rewrite the scripts and break offline play.
  plugins: [{ name: 'untouched', configurePreviewServer: ({ middlewares }) => void middlewares.use((_req, res, next) => {
    const send = res.writeHead;
    res.writeHead = (status, headers) => send.call(res, status, { ...headers, 'Cache-Control': 'no-cache, no-transform' });
    next();
  }) }],
  root: `${import.meta.dirname}/../apps/web`,
  build: { outDir: 'out-public' },
  preview: { host: '127.0.0.1', port: 3200, strictPort: true, allowedHosts: [process.env.PUBLIC_HOST], proxy: { '/api/v1': 'http://localhost:4000' } },
};
