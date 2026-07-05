/**
 * Lightweight performance logging.
 *
 * - Server: wraps server-fn handlers to emit `[perf] <name> <ms>ms` to stdout.
 *   Cloudflare/Node logs pick this up and the CI perf budget script parses it.
 * - Client: `mark(name)` returns a stop() that logs to console.debug. Used to
 *   flag CMS/preview route slowness during development.
 */

const isServer = typeof window === "undefined";

export function timed<T>(name: string, fn: () => Promise<T>): Promise<T> {
  const start = isServer ? performance.now() : Date.now();
  return fn().then(
    (v) => {
      const ms = (isServer ? performance.now() : Date.now()) - start;
      // eslint-disable-next-line no-console
      console.log(`[perf] ${name} ${ms.toFixed(1)}ms`);
      return v;
    },
    (err) => {
      const ms = (isServer ? performance.now() : Date.now()) - start;
      // eslint-disable-next-line no-console
      console.log(`[perf] ${name} ${ms.toFixed(1)}ms ERROR`);
      throw err;
    },
  );
}

export function mark(name: string) {
  const start = isServer ? performance.now() : Date.now();
  return () => {
    const ms = (isServer ? performance.now() : Date.now()) - start;
    if (!isServer) {
      // eslint-disable-next-line no-console
      console.debug(`[perf] ${name} ${ms.toFixed(1)}ms`);
    } else {
      // eslint-disable-next-line no-console
      console.log(`[perf] ${name} ${ms.toFixed(1)}ms`);
    }
    return ms;
  };
}
