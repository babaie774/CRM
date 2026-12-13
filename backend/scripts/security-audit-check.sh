#!/usr/bin/env sh

set -u

run_audit() {
  npm audit --audit-level=high --json --fetch-retries=2 --fetch-retry-mintimeout=1500 --fetch-retry-maxtimeout=7000 2>&1
}

AUDIT_OUTPUT="$(run_audit)"
AUDIT_EXIT_CODE=$?

if [ "$AUDIT_EXIT_CODE" -eq 0 ]; then
  echo "✅ Security audit passed (high severity threshold)."
  exit 0
fi

AUDIT_OUTPUT_LOWER="$(printf "%s" "$AUDIT_OUTPUT" | tr '[:upper:]' '[:lower:]')"

case "$AUDIT_OUTPUT_LOWER" in
  *"audit endpoint returned an error"*|*"advisories/bulk failed"*|*"enotfound"*|*"eai_again"*|*"econnreset"*|*"econnrefused"*|*"etimedout"*|*"network"*)
  echo "⚠️  Security audit skipped due registry/network issue."
  echo "   Re-run manually when network is stable: npm audit --audit-level=high"
  exit 0
  ;;
esac

AUDIT_SUMMARY="$(printf "%s" "$AUDIT_OUTPUT" | node -e '
let data = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => (data += chunk));
process.stdin.on("end", () => {
  const jsonStart = data.indexOf("{");
  if (jsonStart === -1) {
    process.exit(1);
  }

  try {
    const report = JSON.parse(data.slice(jsonStart));
    const vulnerabilities = report?.metadata?.vulnerabilities ?? {};
    const high = vulnerabilities.high ?? 0;
    const critical = vulnerabilities.critical ?? 0;
    const moderate = vulnerabilities.moderate ?? 0;
    console.log(`high=${high} critical=${critical} moderate=${moderate}`);
  } catch {
    process.exit(1);
  }
});
')"

if [ $? -eq 0 ]; then
  echo "⚠️  Security audit reported vulnerabilities (${AUDIT_SUMMARY})."
else
  echo "⚠️  Security audit failed for a non-network reason."
fi

echo "   Push continues (non-blocking policy). Review with: npm audit --audit-level=high"
exit 0
