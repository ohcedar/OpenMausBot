import { useEffect, useRef, useState } from "react";
import { api, type ConfigStatus } from "@/state/store";
import { sameFields, useStoreActions, useStoreSelector } from "@/state/store-select";
import { t } from "@/lib/i18n";

export function OpenAiCompatContextWindow() {
  const state = useStoreSelector(s => ({ config: s.config, instances: s.instances }), sameFields);
  const { dispatch, refreshModels, refreshInstances } = useStoreActions();
  const instance = state.instances.find(item => item.instanceId === "openaiCompat");
  const endpoint = (state.config?.openaiCompat?.resolvedUrl || state.config?.openaiCompat?.url || "https://openrouter.ai/api/v1").replace(/\/+$/, "");
  const overrides = state.config?.openaiCompat?.contextWindows ?? {};
  useEffect(() => { void refreshInstances(); }, [endpoint, refreshInstances]);
  const [model, setModel] = useState(instance?.models.default ?? "");
  const saved = overrides[endpoint]?.[model];
  const [value, setValue] = useState(saved === undefined ? "" : String(saved));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const savingRef = useRef(false);
  useEffect(() => { setValue(saved === undefined ? "" : String(saved)); }, [saved, model, endpoint]);
  useEffect(() => { setDone(false); setError(null); }, [model, endpoint]);
  useEffect(() => { if (!model && instance?.models.default) setModel(instance.models.default); }, [model, instance?.models.default]);
  const trimmed = value.trim();
  const valid = !trimmed || (/^\d+$/.test(trimmed) && Number.isSafeInteger(Number(trimmed)) && Number(trimmed) > 0);
  const dirty = trimmed !== (saved === undefined ? "" : String(saved));
  const window = instance?.models.options.find(option => option.id === model)?.contextWindow;

  const save = async () => {
    if (savingRef.current || !valid || !dirty || !model.trim()) return;
    savingRef.current = true; setSaving(true); setError(null); setDone(false);
    const windows = { ...overrides[endpoint] };
    if (trimmed) windows[model] = Number(trimmed); else delete windows[model];
    try {
      const config = await api("/api/config", { method: "PUT", body: JSON.stringify({ expectedContextWindows: overrides, openaiCompat: { contextWindows: { ...overrides, [endpoint]: windows } } }) }) as ConfigStatus;
      dispatch({ type: "configStatus", config });
      setDone(true);
      await Promise.allSettled([refreshModels("openaiCompat"), refreshInstances()]);
    } catch (cause) { setError(cause instanceof Error ? cause.message : String(cause)); }
    finally { savingRef.current = false; setSaving(false); }
  };

  return <div className="space-y-2">
    <label className="block text-[13px] text-ink-secondary">
      {t("keys.openaiCompat.contextModel")}
      <input value={model} onChange={event => setModel(event.target.value.trim())} disabled={saving} list="compat-context-models"
        aria-label={t("keys.openaiCompat.contextModel")} spellCheck={false}
        className="mt-1.5 w-full rounded-lg border border-hairline/40 bg-inset px-3 py-2 font-mono text-[12px] text-ink" />
    </label>
    <datalist id="compat-context-models">{instance?.models.options.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}</datalist>
    <label className="block text-[13px] text-ink-secondary">
      {t("keys.openaiCompat.contextWindow")}
      <input type="text" inputMode="numeric" value={value} onChange={event => { setValue(event.target.value); setDone(false); }} disabled={saving}
        aria-label={t("keys.openaiCompat.contextWindow")} aria-invalid={!valid} placeholder={t("keys.openaiCompat.contextAuto")}
        onKeyDown={event => { if (event.key === "Enter") void save(); }}
        className="mt-1.5 w-full rounded-lg border border-hairline/40 bg-inset px-3 py-2 font-mono text-[12px] text-ink" />
    </label>
    <p className="text-[11.5px] leading-relaxed text-ink-secondary">{t("keys.openaiCompat.contextHint")}</p>
    {window !== undefined ? <p className="text-[11.5px] text-ink-secondary">{t("keys.openaiCompat.contextCurrent", { tokens: window.toLocaleString() })}</p> : null}
    {!valid ? <p role="alert" className="text-[12px] text-danger">{t("keys.openaiCompat.contextInvalid")}</p> : null}
    {error ? <p role="alert" className="text-[12px] text-danger">{error}</p> : null}
    {done ? <p role="status" className="text-[12px] text-success">{t("keys.openaiCompat.contextSaved")}</p> : null}
    <button onClick={() => void save()} disabled={saving || !valid || !dirty || !model.trim()}
      className="rounded-lg bg-control px-3 py-1.5 text-[12px] text-ink disabled:opacity-50">
      {t("keys.openaiCompat.contextSave")}
    </button>
  </div>;
}
