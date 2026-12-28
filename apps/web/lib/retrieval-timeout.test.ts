import assert from 'node:assert/strict';
import test from 'node:test';
import { fetchChatPage } from './fetch-chat';

const url = 'https://chatgpt.com/share/valid_share-123';
const html = '<html><body>Conversation</body></html>';

test('a stalled first response leaves time for a second attempt', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let calls = 0;
  let clock = 0;
  t.mock.method(globalThis, 'fetch', (_input: unknown, init: RequestInit) => {
    if (++calls === 1) {
      return new Promise<Response>((_, reject) => {
        init.signal?.addEventListener('abort', () => reject(init.signal?.reason), { once: true });
      });
    }
    return Promise.resolve(new Response(html));
  });
  const pending = fetchChatPage(url, 12_000, {
    now: () => clock, sleep: async (ms) => { clock += ms; }, random: () => 0.5
  });
  clock = 8_000;
  t.mock.timers.tick(clock);
  if (calls !== 1) throw new Error('Expected one initial request');
  const result = await pending;
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.attempts, 2);
  assert.equal(clock, 8_200);
});

test('a response already streaming can continue past eight seconds', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let clock = 0;
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async () => {
    calls++;
    return new Response(new ReadableStream<Uint8Array>({
      start(controller) {
        setImmediate(() => {
          clock = 9_000;
          t.mock.timers.tick(clock);
          if (controller.desiredSize !== null && controller.desiredSize > 0) {
            controller.enqueue(new TextEncoder().encode(html));
            controller.close();
          }
        });
      }
    }));
  });
  const result = await fetchChatPage(url, 12_000, { now: () => clock });
  assert.equal(result.ok, true);
  assert.equal(calls, 1);
});

test('a second stall cannot reset the total deadline', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let clock = 0;
  let calls = 0;
  t.mock.method(globalThis, 'fetch', (_input: unknown, init: RequestInit) => {
    calls++;
    return new Promise<Response>((_, reject) => {
      init.signal?.addEventListener('abort', () => reject(init.signal?.reason), { once: true });
    });
  });
  const pending = fetchChatPage(url, 12_000, {
    now: () => clock, sleep: async (ms) => { clock += ms; t.mock.timers.tick(ms); },
    random: () => 0.5
  });
  clock = 8_000;
  t.mock.timers.tick(clock);
  await new Promise<void>(resolve => setImmediate(resolve));
  assert.equal(calls, 2);
  const remaining = 12_000 - clock;
  clock = 12_000;
  t.mock.timers.tick(remaining);
  const result = await pending;
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.category, 'UPSTREAM_TIMEOUT');
  assert.equal(calls, 2);
});
