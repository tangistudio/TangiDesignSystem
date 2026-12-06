import { useState, type ReactNode } from "react";
import { Button, Gear, Input, SearchField, Segmented, Table } from "@tangi/design/react";
import { Example } from "../ui";

/** The same pieces as they look in apps and, tighter, inside a tool (class="tg-dense" on the tool's screen). Each
 *  page that has a dense look shows it here at its end, so there's no separate Dense page (decided Dec 6). */
function DenseExample({ use, children }: { use: string; children: ReactNode }) {
  return (
    <Example title="Dense, in tools" use={use}>
      <div className="grid gap-6 md:grid-cols-2">
        {[false, true].map((dense) => (
          <div key={String(dense)}>
            <div className="text-ink-faint mb-3 text-xs">{dense ? "Tools (tg-dense)" : "Apps"}</div>
            <div className={dense ? "tg-dense" : undefined}>{children}</div>
          </div>
        ))}
      </div>
    </Example>
  );
}

export function DenseButtons() {
  return (
    <DenseExample use="Inside a tool like Tangi Tweak, put tg-dense on its screen: buttons get shorter and tighter.">
      <div className="flex flex-wrap items-center gap-2">
        <Button>Cancel</Button>
        <Button variant="primary">Save</Button>
        <Button size="icon" variant="ghost" aria-label="Settings" title="Settings">
          <Gear />
        </Button>
      </div>
    </DenseExample>
  );
}

export function DenseFields() {
  return (
    <DenseExample use="Inside a tool, text fields and search get shorter.">
      <div className="flex max-w-72 flex-col gap-3">
        <Input defaultValue="api/users" aria-label="Path" />
        <SearchField placeholder="Find…" />
      </div>
    </DenseExample>
  );
}

export function DenseChoices() {
  const [v, setV] = useState("all");
  return (
    <DenseExample use="Inside a tool, a segmented control gets shorter.">
      <Segmented label="Show" value={v} onChange={setV} options={[{ value: "all", label: "All" }, { value: "errors", label: "Errors" }, { value: "warnings", label: "Warnings" }]} />
    </DenseExample>
  );
}

export function DenseMenu() {
  return (
    <DenseExample use="Inside a tool, menu rows get shorter.">
      <div className="tg-popover tg-menu w-48" style={{ boxShadow: "none" }}>
        {["Rename", "Duplicate", "Delete"].map((l, i) => (
          <div key={l} className="tg-menu__item" data-highlighted={i === 1 ? "" : undefined}>
            <span className="tg-menu__gap" />
            <span className="tg-menu__label">{l}</span>
          </div>
        ))}
      </div>
    </DenseExample>
  );
}

export function DenseTable() {
  return (
    <DenseExample use="Inside a tool pane the table loses its frame, its header sticks and rows get shorter.">
      <Table
        label="Requests"
        rowKey={(r) => r.path}
        columns={[
          { key: "path", label: "Path" },
          { key: "ms", label: "Time", align: "right" },
        ]}
        rows={[
          { path: "/users/1", ms: "42 ms" },
          { path: "/posts", ms: "118 ms" },
        ]}
      />
    </DenseExample>
  );
}
