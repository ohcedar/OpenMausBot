export const ROUTINE_MODEL_FIELDS = {
  model_selection: {
    type: "object", additionalProperties: false,
    properties: {
      instanceId: { type: "string", minLength: 1 }, model: { type: "string", minLength: 1 },
      effort: { type: "string" }, variant: { type: "string" },
    }, required: ["instanceId", "model"],
    description: "Schedules except limit_reset: available model, same bot permissions. Omit for bot default; effort/variant exclusive.",
  },
  clear_model: { type: "boolean", description: "Schedule updates: restore bot default; exclude model_selection." },
};
