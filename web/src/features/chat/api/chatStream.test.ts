import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { openChatStream } from "./chatStream";

class FakeEventSource {
  static readonly CLOSED = 2;
  static instances: FakeEventSource[] = [];
  readyState = 1;
  onopen?: () => void;
  onmessage?: (event: { data: string }) => void;
  onerror?: () => void;
  close = vi.fn();
  readonly url: string;

  constructor(url: string) {
    this.url = url;
    FakeEventSource.instances.push(this);
  }
}

const handlers = { onOpen: vi.fn(), onChannelUpdate: vi.fn() };

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("EventSource", FakeEventSource);
  FakeEventSource.instances = [];
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("avisa del canal que ha cambiado", () => {
  openChatStream(handlers);
  const [source] = FakeEventSource.instances;
  expect(source.url).toBe("/api/v1/chat/stream");
  source.onmessage?.({ data: '{"provincia_id":31}' });
  source.onmessage?.({ data: '{"provincia_id":null}' });
  expect(handlers.onChannelUpdate.mock.calls).toEqual([[31], [null]]);
});

it("reconecta solo cuando el navegador se ha rendido", () => {
  openChatStream(handlers);
  const [source] = FakeEventSource.instances;
  source.readyState = 0; // CONNECTING: ya reintenta el navegador
  source.onerror?.();
  vi.advanceTimersByTime(10_000);
  expect(FakeEventSource.instances).toHaveLength(1);

  source.readyState = FakeEventSource.CLOSED;
  source.onerror?.();
  vi.advanceTimersByTime(5_000);
  expect(FakeEventSource.instances).toHaveLength(2);
});

it("al desconectar no vuelve a intentarlo", () => {
  const close = openChatStream(handlers);
  const [source] = FakeEventSource.instances;
  source.readyState = FakeEventSource.CLOSED;
  source.onerror?.();
  close();
  vi.advanceTimersByTime(10_000);
  expect(source.close).toHaveBeenCalled();
  expect(FakeEventSource.instances).toHaveLength(1);
});
