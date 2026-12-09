# Deferred chat tool catalogs

The December 8 user-directed integration retired the fork's custom deferred-tool catalog and its dedicated acceptance fixture in favor of upstream discovery. Earlier examples and measurements remain historical; they do not describe the current wire contract. The active deterministic catalog and exact-history regressions are in the maintained local selection: use the current `scripts/testing/local-maintenance.mjs` runner. For focused checks run:

```sh
corepack pnpm exec vitest run server/drivers/chat-mcp-tools.test.ts server/drivers/openai-chat-context.test.ts server/context-rebuild.test.ts
```

These cover current tool selection, original schema validation where supported by the catalog, bounded searches, invalidation/rebuild and large checkpoints. See the [historical benchmark](token-efficiency-benchmark.md) for pre-retirement evidence; live provider quality and performance require separate measurements.
