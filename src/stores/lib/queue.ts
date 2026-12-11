/**
 * Runs work with the same key one at a time, in order. Two quick edits to a project reach the
 * API in the order they were made, even if the first is slow. Different keys run side by side.
 */
export class Queue {
  readonly #tails = new Map<string, Promise<unknown>>();
  #barrier: Promise<unknown> = Promise.resolve();

  run<T>(key: string, work: () => Promise<T>): Promise<T> {
    const result = Promise.all([this.#barrier, this.#tails.get(key)]).then(work);
    const tail = settle(result).then(() => {
      if (this.#tails.get(key) === tail) this.#tails.delete(key);
    });
    this.#tails.set(key, tail);
    return result;
  }

  /** Waits for everything in progress, and holds back anything new until it finishes. */
  runAlone<T>(work: () => Promise<T>): Promise<T> {
    const result = Promise.all([this.#barrier, ...this.#tails.values()]).then(work);
    this.#barrier = settle(result);
    return result;
  }

  /** Resolves once nothing is running. */
  async idle(): Promise<void> {
    while (this.#tails.size > 0) await Promise.all(this.#tails.values());
    await this.#barrier;
  }
}

function settle(promise: Promise<unknown>): Promise<unknown> {
  return promise.catch(() => undefined);
}
