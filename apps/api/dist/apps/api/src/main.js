import 'reflect-metadata';
import { createApp } from "./app.js";
const app = await createApp();
const port = Number(process.env.PORT ?? 4000);
await app.listen(port);
console.log(`API ready on http://localhost:${port}/api/v1`);
//# sourceMappingURL=main.js.map