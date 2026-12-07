import { useDeferredValue, useMemo, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as All from "@tangi/design/icons";
import { Icon, filledParts, type IconData } from "@tangi/design/icons";
import { Button, DownloadSimple, Segmented, SearchField, Switch, Tooltip, X } from "@tangi/design/react";
import inUse from "../icons-in-use.json";
import { shown } from "../hidden";
import apps from "../../../scripts/apps.json";
import { Code, Page, Section } from "../ui";

type Entry = { name: string; data: IconData; apps?: string[] };
const USED = Object.fromEntries(
  Object.entries(inUse as Record<string, string[]>)
    .map(([icon, apps]) => [icon, apps.filter(shown)] as const)
    .filter(([, apps]) => apps.length),
) as Record<string, string[]>;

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

// Each app's own icon, from scripts/apps.json, so an icon's panel shows which apps use it.
const APP_ICON = Object.fromEntries(apps.map((a) => [a.name, (All as unknown as Record<string, IconData>)[a.icon]]));

const hasFill = (e: Entry) => filledParts(e.data).fillable;

/** Downloads an icon as a 24 px SVG in currentColor. */
function download(e: Entry, filled: boolean) {
  const svg = renderToStaticMarkup(<Icon icon={e.data} size={24} variant={filled ? "filled" : "stroke"} />)
    .replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ')
    .replace(/ style="[^"]*"/, "");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  a.download = `${e.name.replace(/Icon$/, "")}${filled ? "-filled" : ""}.svg`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Where each icon size is used, shown at that size. */
const SIZES: [number, string, IconData][] = [
  [12, "Tiny glyphs", All.Tick02Icon],
  [18, "Everywhere", All.Mic02Icon],
  [20, "Navigation", All.Home01Icon],
  [22, "Rails", All.AudioWave01Icon],
  [24, "Tile pictures", All.Folder01Icon],
];

export default function Icons() {
  const [q, setQ] = useState("");
  const [variant, setVariant] = useState<"stroke" | "filled" | "both">("both");
  const [ours, setOurs] = useState(false);
  const [lineOnly, setLineOnly] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [picked, setPicked] = useState<Entry | null>(null);
  const query = useDeferredValue(q.trim().toLowerCase().replace(/\s+/g, ""));
  const matches = useMemo(
    () =>
      LIBRARY.filter(
        (e) => (!ours || e.apps) && (!query || e.name.toLowerCase().includes(query)) && (!lineOnly || !hasFill(e)),
      ),
    [query, ours, lineOnly],
  );
  // How many icons the search looks through, with the current filters (shown in the search box).
  const pool = useMemo(() => LIBRARY.filter((e) => (!ours || e.apps) && (!lineOnly || !hasFill(e))).length, [ours, lineOnly]);
  const reset = () => setShown(PAGE);

  return (
    <Page title="Icons" intro="Hugeicons Stroke Rounded, with our own filled versions.">
      <Section title="Sizes">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SIZES.map(([px, where, data]) => (
            <div key={where} className="ds-card text-center">
              <div className="ds-card__stage flex h-24 items-center justify-center">
                <Icon icon={data} size={px} />
              </div>
              <div className="ds-card__body text-sm font-medium">{px} px</div>
              <p className="text-ink-dull text-xs">{where}</p>
            </div>
          ))}
        </div>
      </Section>

      <section>
        <div className="bg-app/90 sticky top-0 z-10 -mx-2 mb-3 flex flex-wrap items-center gap-3 px-2 py-2 backdrop-blur">
          <SearchField className="w-64" placeholder={`Search ${pool.toLocaleString("en")} icons`} aria-label="Search icons" value={q} onChange={(e) => (setQ(e.target.value), reset())} />
          <div className="ml-auto flex flex-wrap items-center gap-4">
            <label className="text-ink-dull flex items-center gap-2 text-sm">
              <Switch checked={ours} onChange={(e) => (setOurs(e.target.checked), reset())} /> In our apps
            </label>
            <label className="text-ink-dull flex items-center gap-2 text-sm">
              <Switch checked={lineOnly} onChange={(e) => (setLineOnly(e.target.checked), reset())} /> Line only
            </label>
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
          </div>
        </div>
        <div className="grid grid-cols-4 gap-1 sm:grid-cols-6 lg:grid-cols-8">
          {matches.slice(0, shown).map((e) => (
            <button
              key={e.name}
              onClick={() => setPicked(e)}
              className={`text-ink flex cursor-pointer flex-col items-center gap-1.5 rounded-xl p-2.5 text-tiny ${picked === e ? "bg-app-selected" : "hover:bg-app-hover"}`}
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
        <aside className="bg-app-box border-app-line fixed right-6 bottom-6 z-30 w-80 rounded-3xl border p-5" style={{ boxShadow: "var(--tangi-shadow-float)" }}>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate font-semibold">{picked.name}</div>
              {picked.apps && (
                <div className="mt-1.5 flex gap-1">
                  {picked.apps.map((a) => (
                    <Tooltip key={a} label={`In ${a}`}>
                      <span tabIndex={0} aria-label={`In ${a}`} className="bg-app text-ink-dull flex size-7 items-center justify-center rounded-lg">
                        {APP_ICON[a] && <Icon icon={APP_ICON[a]} />}
                      </span>
                    </Tooltip>
                  ))}
                </div>
              )}
            </div>
            <div className="flex shrink-0 gap-1">
              <Tooltip label={variant === "filled" ? "Download filled SVG" : "Download SVG"}>
                <Button size="icon" variant="ghost" aria-label="Download SVG" onClick={() => download(picked, variant === "filled")}>
                  <DownloadSimple />
                </Button>
              </Tooltip>
              <Tooltip label="Close">
                <Button size="icon" variant="ghost" aria-label="Close" onClick={() => setPicked(null)}>
                  <X />
                </Button>
              </Tooltip>
            </div>
          </div>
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
