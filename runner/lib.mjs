// Shared signal helper for Playwright screenshot runners.
//
// Let an interrupted run reach its teardown. Closing the browser fails the step the run is on. A
// second interrupt ends the process at once. The browser must have been launched with Playwright's
// own signal handlers disabled (handleSIGINT/SIGTERM/SIGHUP: false).
export function closeOnInterrupt(browser) {
  const interrupt = { signal: null, exitCode: 0 };
  for (const [signal, number] of [['SIGINT', 2], ['SIGTERM', 15], ['SIGHUP', 1]]) {
    process.on(signal, () => {
      if (interrupt.signal) process.exit(128 + number);
      Object.assign(interrupt, { signal, exitCode: 128 + number });
      browser.close().catch(() => {});
    });
  }
  return interrupt;
}
