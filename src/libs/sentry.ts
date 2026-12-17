export const initFrontendSentryIfConfigured = () => {
  const dsn = import.meta.env.VITE_SENTRY_DSN?.trim();
  if (!dsn) return;
  console.info("Sentry DSN detected for frontend error tracking.");
};
