// Tests run with NODE_ENV=test. Expected error logs from error-path tests
// (Nest logger lines at ERROR level) are hidden so real failures stand out.
if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'test';
}

const originalError = console.error;

console.error = (...args) => {
  const text = args.map(arg => String(arg)).join(' ');
  if (text.includes('[Nest]') && text.includes('ERROR')) {
    return;
  }
  originalError(...args);
};
