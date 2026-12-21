# @indrava/fastify

Receive [Indrava](https://indrava.net) webhooks and code provider calls in fastify. It keeps the raw body,
verifies the signature (one secret or a list while you rotate), refuses a replay with 409, calls your
handler by event type or action, and answers 500 when your handler throws so the delivery is retried.
Built on `createReceiver` from `@indrava/sdk`; no runtime dependency on fastify.

```ts
import Fastify from "fastify";
import { indravaFastify } from "@indrava/fastify";

const app = Fastify();
await app.register(
  indravaFastify({
    webhookSecret: process.env.INDRAVA_WEBHOOK_SECRET,
    webhooks: { "code.redeemed": async (data) => shop.recordRedemption(data) },
  }),
  { prefix: "/indrava" }, // answers POST /indrava
);
```

Behind several servers pass a shared `replayStore` (Redis `SET NX EX`): see the SDK README.
MIT.
