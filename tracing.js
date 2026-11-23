const { NodeSDK } = require("@opentelemetry/sdk-node");
const { getNodeAutoInstrumentations } = require("@opentelemetry/auto-instrumentations-node");
const { OTLPTraceExporter } = require("@opentelemetry/exporter-trace-otlp-http");

if (process.env.ENABLE_TRACING === "true" || process.env.OTEL_EXPORTER_OTLP_ENDPOINT) {
    const traceExporter = new OTLPTraceExporter({
        url: `${process.env.OTEL_EXPORTER_OTLP_ENDPOINT || "http://localhost:4318"}/v1/traces`,
    });

    const sdk = new NodeSDK({
        serviceName: process.env.SERVICE_NAME || "api-gateway",
        traceExporter,
        instrumentations: [getNodeAutoInstrumentations()],
    });

    try {
        sdk.start();
        console.log("✅ OpenTelemetry initialized");
    } catch (err) {
        console.warn("⚠️ OpenTelemetry failed to start:", err.message);
    }
} else {
    // Tracing disabled in local environment unless explicitly enabled
}
