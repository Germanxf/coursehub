import { performance } from 'node:perf_hooks';

const port = Number(process.env.PORT ?? 3000);
const durationSeconds = Number(process.env.LOAD_DURATION_SECONDS ?? 10);
const concurrency = Number(process.env.LOAD_CONCURRENCY ?? 2);
const maxRequests = 1000;

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid TCP port.');
}
if (!Number.isInteger(durationSeconds) || durationSeconds < 1 || durationSeconds > 30) {
  throw new Error('LOAD_DURATION_SECONDS must be between 1 and 30.');
}
if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 10) {
  throw new Error('LOAD_CONCURRENCY must be between 1 and 10.');
}

const target = `http://127.0.0.1:${port}/v1/`;
const deadline = performance.now() + durationSeconds * 1000;
const startedAt = performance.now();
const latencies = [];
const statusCounts = new Map();
let errors = 0;
let started = 0;

async function worker() {
  while (performance.now() < deadline && started < maxRequests) {
    started += 1;
    const requestStarted = performance.now();
    try {
      const response = await fetch(target, { signal: AbortSignal.timeout(3000) });
      latencies.push(performance.now() - requestStarted);
      statusCounts.set(response.status, (statusCounts.get(response.status) ?? 0) + 1);
      if (!response.ok) errors += 1;
      await response.body?.cancel();
    } catch {
      errors += 1;
    }
  }
}

await Promise.all(Array.from({ length: concurrency }, () => worker()));

const elapsedSeconds = (performance.now() - startedAt) / 1000;
const sortedLatencies = [...latencies].sort((left, right) => left - right);
const percentile = (fraction) =>
  sortedLatencies.length
    ? Number(sortedLatencies[Math.ceil(sortedLatencies.length * fraction) - 1].toFixed(2))
    : null;

console.log(
  JSON.stringify(
    {
      target,
      durationSeconds,
      elapsedSeconds: Number(elapsedSeconds.toFixed(2)),
      concurrency,
      requestLimit: maxRequests,
      requests: started,
      requestsPerSecond: Number((started / elapsedSeconds).toFixed(2)),
      errors,
      statuses: Object.fromEntries(statusCounts),
      latencyMs: {
        p50: percentile(0.5),
        p95: percentile(0.95),
        max: sortedLatencies.length
          ? Number(sortedLatencies.at(-1).toFixed(2))
          : null,
      },
    },
    null,
    2,
  ),
);

if (errors > 0) process.exitCode = 1;