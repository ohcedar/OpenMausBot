import { t } from "@/lib/i18n";
import { EffortRow, ModelPicker } from "../ModelPicker";
import { Select } from "../Select";
import { BotEditorStore, useStore, type Bot, type ModelSelection } from "@/state/store";

export function RoutineModelPicker({ bot, value, onChange }: {
  bot?: Bot;
  value: ModelSelection | null;
  onChange: (selection: ModelSelection | null) => void;
}) {
  const parent = useStore();
  if (!bot) return null;
  // A draft pick cannot change permissions or a live conversation; the routine API checks the owner's real permissions.
  const id = `routine-model-${bot.id}`;
  const draft: Bot = { ...bot, id, threadId: id, tasks: [], busy: false, approvalMode: "ask", autoApprove: false,
    modelSelection: value ?? bot.modelSelection };
  const scoped: ReturnType<typeof useStore> = { ...parent,
    state: { ...parent.state, bots: [draft, ...parent.state.bots] },
    dispatch: action => { if (action.type === "setModel") onChange(action.selection); else parent.dispatch(action); },
  };
  return <div className="space-y-2 rounded-xl border border-hairline/40 bg-inset/40 px-3 py-3" data-routine-model>
    <label className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-ink">
      <span>{t("routines.model.label")}</span>
      <Select aria-label={t("routines.model.control")} value={value ? "specific" : "default"}
        onChange={event => onChange(event.target.value === "default" ? null : { ...bot.modelSelection })}>
        <option value="default">{t("routines.model.default")}</option>
        <option value="specific">{t("routines.model.specific")}</option>
      </Select>
    </label>
    {value ? <BotEditorStore value={scoped}>
      <ModelPicker bot={draft} contained />
      <EffortRow bot={draft} compact label={<span className="text-[12px] text-ink-secondary">{t("botSettings.simple.thinking")}</span>} />
    </BotEditorStore> : null}
    <p className="text-[11px] leading-relaxed text-ink-secondary">{value
      ? t("routines.model.permissions")
      : t("routines.model.follows")}</p>
  </div>;
}
