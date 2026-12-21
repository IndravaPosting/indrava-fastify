// `await app.register(indravaFastify({ webhookSecret, webhooks }), { prefix: "/indrava" })` answers
// `POST /indrava`. JSON bodies stay raw bytes inside its own scope; the rest of the app is untouched.
import { createReceiver, type ReceiverOptions } from "@indrava/sdk";

export type { ReceiverOptions } from "@indrava/sdk";

type Reply = {
  code(n: number): Reply;
  header(k: string, v: string): Reply;
  send(b: string): unknown;
};
type App = {
  addContentTypeParser(
    type: string,
    opts: { parseAs: "buffer" },
    fn: (req: unknown, body: Buffer, done: (err: Error | null, body?: Buffer) => void) => void,
  ): void;
  post(
    path: string,
    handler: (
      req: { body: Uint8Array; headers: Record<string, string | string[] | undefined> },
      reply: Reply,
    ) => unknown,
  ): void;
};

export function indravaFastify(options: ReceiverOptions) {
  const receive = createReceiver(options);
  return (app: App, _opts: unknown, done: (err?: Error) => void) => {
    app.addContentTypeParser("application/json", { parseAs: "buffer" }, (_req, body, next) =>
      next(null, body),
    );
    app.post("/", async (req, reply) => {
      const out = await receive(req.body, req.headers);
      let r = reply.code(out.status);
      for (const [k, v] of Object.entries(out.headers)) r = r.header(k, v);
      return r.send(out.body);
    });
    done();
  };
}
