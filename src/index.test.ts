import { signCodeProviderBody } from "@indrava/sdk";
import { expect, test } from "vitest";
import { indravaFastify } from "./index.ts";

test("fastify plugin: raw JSON parser registered, route answers, a repeat is refused", async () => {
  let parser = "";
  let route!: (req: unknown, reply: unknown) => Promise<unknown>;
  indravaFastify({ codeProviderSecret: "s", codeProvider: { mint: () => ({ code: "A" }) } })(
    {
      addContentTypeParser: (type) => {
        parser = type;
      },
      post: (_path, h) => {
        route = h as typeof route;
      },
    },
    {},
    () => undefined,
  );
  expect(parser).toBe("application/json");
  const body = Buffer.from('{"action":"ping","idempotencyKey":"k","audience":"test","run":{}}');
  const call = async () => {
    let status = 0;
    const reply = {
      code: (n: number) => {
        status = n;
        return reply;
      },
      header: () => reply,
      send: () => undefined,
    };
    await route(
      { body, headers: { "x-indrava-signature": signCodeProviderBody("s", body.toString()) } },
      reply,
    );
    return status;
  };
  expect(await call()).toBe(200);
  expect(await call()).toBe(409);
});
