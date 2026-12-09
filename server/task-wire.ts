import type { TaskRecord } from "./store.ts";
import type { ModelSelection } from "./contracts.ts";
import type { WireTask } from "../shared/wire.ts";

 export function toWireTask(task: TaskRecord, botModel: ModelSelection): WireTask {
  const { resumeCursors: _resumeCursors, lastInstanceId: _lastInstanceId, handedMessages: _handedMessages,
    appliedCompactionId: _appliedCompactionId, contextFloor: _contextFloor, lastContextModel: _lastContextModel,
    surfaceSource, askedAt: _askedAt, ...stored } = task;
  const modelSelection = structuredClone(task.modelSelection ?? botModel);
  const usage = stored.usage;
  const context = usage?.context;
  const currentContext = context && Boolean(modelSelection.model) && !task.rewound && task.lastContextModel === `${modelSelection.instanceId}:${modelSelection.model}`;
  const wire: WireTask = { ...stored, modelSelection, followsBotModel: task.modelSelection === undefined,
    ...(context && !currentContext ? { usage: { ...usage!, context: undefined } } : {}) };
  return surfaceSource === "auto" && wire.surface !== undefined ? { ...wire, surfaceAuto: true } : wire;
}
