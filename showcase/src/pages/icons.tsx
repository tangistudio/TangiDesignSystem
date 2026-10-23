import { useDeferredValue, useMemo, useState } from "react";
import * as All from "@tangi/design/icons";
import * as DS from "@tangi/design/react";
import { Icon, filledParts, type IconData } from "@tangi/design/icons";
import { Button, Chip, Segmented, SearchField } from "@tangi/design/react";
import { Callout, Code, Page, Section } from "../ui";

type Entry = { name: string; data: IconData; fillable: boolean };

// The library exports each icon under several names (Kanban, KanbanIcon, KanbanFreeIcons); keep one "…Icon" name per icon.
const LIBRARY: Entry[] = (() => {
  const seen = new Set<unknown>();
  const out: Entry[] = [];
  for (const [name, data] of Object.entries(All)) {
    if (!name.endsWith("Icon") || !Array.isArray(data) || seen.has(data)) continue;
    seen.add(data);
    out.push({ name, data: data as IconData, fillable: filledParts(data as IconData).fillable });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
})();
const FILLABLE = LIBRARY.filter((e) => e.fillable).length;

const PICKS = Object.entries(DS).filter(([k, v]) => (v as { displayName?: string })?.displayName === k) as [string, DS.Icon][];

const PAGE = 240;

export default function Icons() {
  const [q, setQ] = useState("");
  const [variant, setVariant] = useState<"stroke" | "filled" | "both">("both");
  const [only, setOnly] = useState<"all" | "fillable" | "nofill">("all");
  const [shown, setShown] = useState(PAGE);
  const [picked, setPicked] = useState<Entry | null>(null);
  const query = useDeferredValue(q.trim().toLowerCase().replace(/\s+/g, ""));
  const matches = useMemo(
    () =>
      LIBRARY.filter(
        (e) => (!query || e.name.toLowerCase().includes(query)) && (only === "all" || (only === "fillable" ? e.fillable : !e.fillable)),
      ),
    [query, only],
  );

  return (
    <Page
      title="Icons"
      intro={`All ${LIBRARY.length.toLocaleString()} Hugeicons Stroke Rounded icons are part of the Tangi set. ${FILLABLE.toLocaleString()} of them get an automatic filled version; the rest have nothing closed to fill, so their filled version is a bolder line.`}
    >
      <Section title="How to use them">
        <Code>{`import { Icon, Calendar03Icon } from "@tangi/design/icons";\n\n<Icon icon={Calendar03Icon} />                       // 16 px, 1.8 stroke\n<Icon icon={Calendar03Icon} size={20} variant="filled" />\n\n// The named everyday icons from @tangi/design/react work too:\n<Microphone />  <Microphone variant="filled" />   // mic, play, pause, stop, sparkle and laptop also fill on hover`}</Code>
        <div className="mt-3">
          <Callout>Filled versions are generated: closed shapes are filled and the details inside are cut out. Most look right; if one doesn't, tell the design system so it can get a hand-drawn override.</Callout>
        </div>
      </Section>

      <Section title="Everyday picks" intro="The named icons Tangi apps already use (import by name from @tangi/design/react).">
        <div className="grid grid-cols-4 gap-1 sm:grid-cols-6 lg:grid-cols-9">
          {PICKS.map(([name, I]) => (
            <div key={name} className="hover:bg-app-hover text-ink flex flex-col items-center gap-1.5 rounded-xl p-2 text-[10px]">
              <span className="flex gap-2">
                <I size={20} />
                <I size={20} variant="filled" />
              </span>
              <span className="text-ink-dull w-full truncate text-center">{name}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Library">
        <div className="bg-app/90 sticky top-0 z-10 -mx-2 mb-3 flex flex-wrap items-center gap-3 px-2 py-2 backdrop-blur">
          <SearchField className="w-64" placeholder="Search 6,000+ icons…" value={q} onChange={(e) => (setQ(e.target.value), setShown(PAGE))} />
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
          <Segmented
            label="Filter"
            value={only}
            onChange={(v) => (setOnly(v), setShown(PAGE))}
            options={[
              { value: "all", label: "All" },
              { value: "fillable", label: "Fills" },
              { value: "nofill", label: "Line only" },
            ]}
          />
          <span className="text-ink-faint text-sm">{matches.length.toLocaleString()} icons</span>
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
            <Button onClick={() => setShown((s) => s + PAGE * 2)}>Show more ({(matches.length - shown).toLocaleString()} left)</Button>
          </div>
        )}
      </Section>

      {picked && (
        <aside className="bg-app-box border-app-line fixed right-6 bottom-6 z-30 w-80 rounded-3xl border p-5" style={{ boxShadow: "var(--tangi-shadow-dialog)" }}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-semibold">{picked.name}</div>
              <Chip tone={picked.fillable ? "green" : "stone"} className="mt-1">
                {picked.fillable ? "Filled version" : "Line only"}
              </Chip>
            </div>
            <Button size="icon" variant="ghost" aria-label="Close" onClick={() => setPicked(null)}>
              <DS.X />
            </Button>
          </div>
          <div className="text-ink mt-4 grid grid-cols-4 items-end gap-3">
            {[16, 20, 24, 32].map((s) => (
              <div key={s} className="flex flex-col items-center gap-2">
                <Icon icon={picked.data} size={s} />
                <Icon icon={picked.data} size={s} variant="filled" />
                <span className="text-ink-faint text-[10px]">{s}</span>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <Code>{`import { Icon, ${picked.name} } from "@tangi/design/icons";\n<Icon icon={${picked.name}} />`}</Code>
          </div>
        </aside>
      )}
    </Page>
  );
}
