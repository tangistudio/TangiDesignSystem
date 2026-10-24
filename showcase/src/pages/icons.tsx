import { useDeferredValue, useMemo, useState } from "react";
import * as All from "@tangi/design/icons";
import { Icon, type IconData } from "@tangi/design/icons";
import { Button, Chip, Segmented, SearchField, Switch, X } from "@tangi/design/react";
import inUse from "../icons-in-use.json";
import { Code, Page } from "../ui";

type Entry = { name: string; data: IconData; apps?: string[] };
const USED = inUse as Record<string, string[]>;

// The library exports each icon under several names (Kanban, KanbanIcon, KanbanFreeIcons); keep one "…Icon" name per icon.
const LIBRARY: Entry[] = (() => {
  const seen = new Set<unknown>();
  const out: Entry[] = [];
  for (const [name, data] of Object.entries(All)) {
    if (!name.endsWith("Icon") || !Array.isArray(data) || seen.has(data)) continue;
    seen.add(data);
    out.push({ name, data: data as IconData, apps: USED[name] });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
})();

const PAGE = 240;

// Icons whose filled version looked broken, so they stay a line (fill-overrides.ts).
const LINE_ONLY: [string, IconData][] = [
  ["New voice", All.AiVoiceIcon],
  ["New project", All.FolderAddIcon],
  ["Zip folder", All.FolderZipIcon],
  ["History", All.HistoryIcon],
  ["Export", All.FileExportIcon],
  ["Music file", All.FileMusicIcon],
];

export default function Icons() {
  const [q, setQ] = useState("");
  const [variant, setVariant] = useState<"stroke" | "filled" | "both">("both");
  const [ours, setOurs] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [picked, setPicked] = useState<Entry | null>(null);
  const query = useDeferredValue(q.trim().toLowerCase().replace(/\s+/g, ""));
  const matches = useMemo(
    () =>
      LIBRARY.filter(
        (e) => (!ours || e.apps) && (!query || e.name.toLowerCase().includes(query)),
      ),
    [query, ours],
  );
  const reset = () => setShown(PAGE);

  return (
    <Page
      title="Icons"
      intro={
        <>
          {LIBRARY.length.toLocaleString()} icons from{" "}
          <a className="text-accent underline-offset-4 hover:underline" href="https://hugeicons.com" target="_blank" rel="noreferrer">
            Hugeicons
          </a>{" "}
          Stroke Rounded (free, MIT), all part of the Tangi set.
          <br />
          Only the body fills, never small parts on top (the trash can fills its bin, not its lid). If a fill would look broken, the icon stays a line.
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <span className="tg-label">Line only</span>
        {LINE_ONLY.map(([label, data]) => (
          <span key={label} className="text-ink-dull inline-flex items-center gap-1.5">
            <Icon icon={data} size={20} className="text-ink" />
            {label}
          </span>
        ))}
      </div>
      <Code>{`import { Icon, Calendar03Icon } from "@tangi/design/icons";\n<Icon icon={Calendar03Icon} variant="filled" />`}</Code>

      <section>
        <div className="bg-app/90 sticky top-0 z-10 -mx-2 mb-3 flex flex-wrap items-center gap-3 px-2 py-2 backdrop-blur">
          <SearchField className="w-56" placeholder="Search icons…" value={q} onChange={(e) => (setQ(e.target.value), reset())} />
          <Segmented
            label="Variant"
            value={variant}
            onChange={setVariant}
            options={[
              { value: "stroke", label: "Stroke" },
              { value: "filled", label: "Filled" },
              { value: "both", label: "Both" },
            ]}
          />
          <label className="text-ink-dull flex items-center gap-2 text-sm">
            <Switch checked={ours} onChange={(e) => (setOurs(e.target.checked), reset())} /> In our apps
          </label>
          <span className="text-ink-faint ml-auto text-sm">{matches.length.toLocaleString()}</span>
        </div>
        <div className="grid grid-cols-4 gap-1 sm:grid-cols-6 lg:grid-cols-8">
          {matches.slice(0, shown).map((e) => (
            <button
              key={e.name}
              onClick={() => setPicked(e)}
              className={`text-ink flex cursor-pointer flex-col items-center gap-1.5 rounded-xl p-2.5 text-[10px] ${picked === e ? "bg-app-selected" : "hover:bg-app-hover"}`}
              title={e.name}
            >
              <span className="flex gap-2.5">
                {variant !== "filled" && <Icon icon={e.data} size={22} />}
                {variant !== "stroke" && <Icon icon={e.data} size={22} variant="filled" />}
              </span>
              <span className="text-ink-dull w-full truncate text-center">{e.name.replace(/Icon$/, "")}</span>
            </button>
          ))}
        </div>
        {matches.length > shown && (
          <div className="mt-4 flex justify-center">
            <Button onClick={() => setShown((s) => s + PAGE * 2)}>Show more</Button>
          </div>
        )}
      </section>

      {picked && (
        <aside className="bg-app-box border-app-line fixed right-6 bottom-6 z-30 w-80 rounded-3xl border p-5" style={{ boxShadow: "var(--tangi-shadow-dialog)" }}>
          <div className="flex items-start justify-between gap-2">
            <div className="font-semibold">{picked.name}</div>
            <Button size="icon" variant="ghost" aria-label="Close" onClick={() => setPicked(null)}>
              <X />
            </Button>
          </div>
          {picked.apps && (
            <div className="mt-2 flex flex-wrap gap-1">
              {picked.apps.map((a) => (
                <Chip key={a}>{a}</Chip>
              ))}
            </div>
          )}
          <div className="text-ink mt-4 grid grid-cols-4 items-end gap-3">
            {[16, 20, 24, 32].map((s) => (
              <div key={s} className="flex flex-col items-center gap-2">
                <Icon icon={picked.data} size={s} />
                <Icon icon={picked.data} size={s} variant="filled" />
              </div>
            ))}
          </div>
          <div className="mt-4">
            <Code>{`<Icon icon={${picked.name}} />`}</Code>
          </div>
        </aside>
      )}
    </Page>
  );
}
