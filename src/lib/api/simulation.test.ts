import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, toApiError, validate } from "./errors";
import { configureSimulation, failNext, resetSimulation, simulateNetwork } from "./simulation";
import { z } from "zod";

beforeEach(() => {
  vi.useFakeTimers();
  resetSimulation();
});
afterEach(() => {
  resetSimulation();
  vi.useRealTimers();
});

async function outcome(request: Promise<void>): Promise<string> {
  const result = request.then(
    () => "ok",
    (error: ApiError) => error.code,
  );
  await vi.runAllTimersAsync();
  return result;
}

describe("latency", () => {
  it("can be skipped, without skipping failures", async () => {
    let finished = false;
    const request = simulateNetwork("workspace.load", undefined, { immediate: true }).then(
      () => (finished = true),
    );
    await vi.advanceTimersByTimeAsync(0);
    expect(finished).toBe(true);
    await request;

    failNext("workspace.load");
    expect(await outcome(simulateNetwork("workspace.load", undefined, { immediate: true }))).toBe(
      "network",
    );
  });

  it("is 150 to 600 ms", async () => {
    let finished = false;
    const request = simulateNetwork("tasks.list").then(() => (finished = true));
    await vi.advanceTimersByTimeAsync(149);
    expect(finished).toBe(false);
    await vi.advanceTimersByTimeAsync(451);
    expect(finished).toBe(true);
    await request;
  });

  it("can be cancelled, before or during", async () => {
    const controller = new AbortController();
    const during = outcome(simulateNetwork("tasks.list", controller.signal));
    controller.abort();
    expect(await during).toBe("aborted");
    expect(await outcome(simulateNetwork("tasks.list", controller.signal))).toBe("aborted");
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("failures", () => {
  it("never happen by default", async () => {
    for (let i = 0; i < 50; i += 1) expect(await outcome(simulateNetwork("tasks.get"))).toBe("ok");
  });

  it("can be asked for, once each", async () => {
    failNext("tasks.update", "server");
    expect(await outcome(simulateNetwork("tasks.list"))).toBe("ok");
    expect(await outcome(simulateNetwork("tasks.update"))).toBe("server");
    expect(await outcome(simulateNetwork("tasks.update"))).toBe("ok");

    failNext();
    expect(await outcome(simulateNetwork("members.list"))).toBe("network");
  });

  it("happen at the chosen rate, the same way each time", async () => {
    const run = async () => {
      configureSimulation({ failureRate: 0.3, seed: 42 });
      const results = [];
      for (let i = 0; i < 200; i += 1) results.push(await outcome(simulateNetwork("tasks.get")));
      return results;
    };
    const first = await run();
    expect(await run()).toEqual(first);
    const failures = first.filter((result) => result === "network").length;
    expect(failures).toBeGreaterThan(40);
    expect(failures).toBeLessThan(80);
  });
});

describe("errors", () => {
  it("says which can be retried", () => {
    expect(new ApiError("network").retryable).toBe(true);
    expect(new ApiError("server").retryable).toBe(true);
    expect(new ApiError("conflict").retryable).toBe(false);
  });

  it("wraps anything unexpected and leaves its own errors alone", () => {
    const cause = new TypeError("oops");
    expect(toApiError(cause)).toMatchObject({ code: "server", cause });
    const error = new ApiError("not-found");
    expect(toApiError(error)).toBe(error);
  });

  it("reports the first problem with each field", () => {
    const schema = z.object({ a: z.string().min(2, "Too short").regex(/x/, "No x"), b: z.int() });
    expect(() => validate(schema, { a: "1", b: "2" })).toThrowError(
      expect.objectContaining({
        code: "validation",
        fields: { a: "Too short", b: expect.any(String) },
      }),
    );
  });
});
