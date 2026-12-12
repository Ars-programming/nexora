/*
 * Makes the mock API feel like a network: slow, and sometimes unreliable.
 * Both are driven by a seeded generator, so a run can be repeated exactly.
 */
import { createRandom } from "@/lib/utils/random";
import { ApiError, type ApiErrorCode } from "./errors";

/** The name of an API call, such as "tasks.update". */
export type Operation = `${string}.${string}`;

type SimulationConfig = {
  /** Shortest and longest wait, in milliseconds. */
  latency: readonly [number, number];
  /** The share of calls that fail, from 0 to 1. */
  failureRate: number;
  seed: number;
};

const defaults: SimulationConfig = { latency: [150, 600], failureRate: 0, seed: 20261211 };

let config = defaults;
let random = createRandom(defaults.seed);
let planned: { operation: Operation | "*"; code: ApiErrorCode }[] = [];

export function configureSimulation(changes: Partial<SimulationConfig>): void {
  config = { ...config, ...changes };
  if (changes.seed !== undefined) random = createRandom(changes.seed);
}

export function resetSimulation(): void {
  config = defaults;
  random = createRandom(defaults.seed);
  planned = [];
}

/** Makes the next matching call fail. Call it again to fail more than one. */
export function failNext(operation: Operation | "*" = "*", code: ApiErrorCode = "network"): void {
  planned.push({ operation, code });
}

/** Waits like a network would, then throws if this call is meant to fail. */
export async function simulateNetwork(
  operation: Operation,
  signal?: AbortSignal,
  { immediate = false }: { immediate?: boolean } = {},
): Promise<void> {
  // Decided up front, so the outcome depends on the order of calls and not on their timing.
  const [shortest, longest] = config.latency;
  const wait = shortest + random() * (longest - shortest);
  const failsAtRandom = random() < config.failureRate;

  const match = planned.findIndex((plan) => plan.operation === "*" || plan.operation === operation);
  const [plan] = match === -1 ? [] : planned.splice(match, 1);

  await delay(immediate ? 0 : wait, signal);

  if (plan) throw new ApiError(plan.code);
  if (failsAtRandom) throw new ApiError("network");
}

function delay(milliseconds: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const abort = () => {
      clearTimeout(timer);
      reject(new ApiError("aborted"));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", abort);
      resolve();
    }, milliseconds);

    if (signal?.aborted) abort();
    else signal?.addEventListener("abort", abort, { once: true });
  });
}
