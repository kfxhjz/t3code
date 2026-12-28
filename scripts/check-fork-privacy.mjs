import { readFileSync } from "node:fs";

const checks = [
  [
    "packages/contracts/src/settings.ts",
    'export const DEFAULT_TELEMETRY_TIER: TelemetryTier = "off";',
    "telemetry must default to off",
  ],
  [
    "packages/shared/src/otelEnvironment.ts",
    "const isForkTelemetryDisabled = () => true;",
    "telemetry tier resolution must be forced off",
  ],
  [
    "packages/shared/src/otelEnvironment.ts",
    "if (isForkTelemetryDisabled()) {",
    "telemetry tier resolution must return early",
  ],
  [
    "apps/mobile/app.config.ts",
    'const observeEndpointUrl = "https://observe.invalid";',
    "nightly crash reports must have no reachable native endpoint",
  ],
  [
    "apps/mobile/src/features/observability/observe.ts",
    "const isForkCrashReportsDisabled = () => true;",
    "mobile crash report dispatch must be forced off",
  ],
  [
    "apps/mobile/src/features/observability/diagnosticsSetting.ts",
    "export const connectionTracesEnabled = () => false;",
    "mobile connection traces must be forced off",
  ],
  [
    "apps/mobile/src/connection/platform.ts",
    "enabled: () => false,",
    "mobile analytics device metadata must be disabled",
  ],
  [
    "apps/mobile-nitro/src/connection/platform.ts",
    "enabled: () => false,",
    "Nitro analytics device metadata must be disabled",
  ],
  [
    "apps/mobile-nitro/src/state/connectionTraces.ts",
    "return false;",
    "Nitro connection traces must stay off",
  ],
  [
    "apps/server/src/cloud/config.ts",
    "export function isAgentActivityPublishingEnabledValue(_value: string | null): boolean {\n  return false;\n}",
    "agent activity publishing must be disabled",
  ],
  [
    "apps/web/src/cloud/publicConfig.ts",
    'clientTelemetryTier = "off";',
    "web and desktop telemetry must be forced off",
  ],
  [
    "infra/relay/src/hooks/HookForwarder.ts",
    "decodeHookSegments",
    "the relay hook path validation fix must be present",
  ],
]

const failures = []

for (const [file, expected, description] of checks) {
  let source
  try {
    source = readFileSync(file, "utf8")
  } catch (error) {
    failures.push(`${file}: cannot read file (${error instanceof Error ? error.message : String(error)})`)
    continue
  }
  if (!source.includes(expected)) {
    failures.push(`${file}: ${description}; missing ${JSON.stringify(expected)}`)
  }
}

if (failures.length > 0) {
  console.error("Fork privacy checks failed:")
  for (const failure of failures) console.error(`- ${failure}`)
  process.exit(1)
}

console.log(`Fork privacy checks passed (${checks.length} invariants).`)
