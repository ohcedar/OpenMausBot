import type { ModelSelection } from "./contracts.ts";
import type { ProviderRegistry } from "./harness/registry.ts";

export function createModelName(registry: Pick<ProviderRegistry, "get">): (selection: ModelSelection) => string {
  return (selection) => {
    const instance = registry.get(selection.instanceId);
    const label = instance?.models.options.find((option) => option.id === selection.model)?.label ?? selection.model;
    return instance ? `${instance.displayName || instance.driverKind} · ${label}` : label;
  };
}
