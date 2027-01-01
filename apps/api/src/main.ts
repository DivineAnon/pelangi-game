import 'reflect-metadata';
import { createApp } from './app.ts';

const app = await createApp();
const port = Number(process.env.PORT ?? 4000);
// Only this machine unless told otherwise: the tunnel and the web server reach the API from here.
await app.listen(port, process.env.HOST || '127.0.0.1');
console.log(`API ready on http://localhost:${port}/api/v1`);
