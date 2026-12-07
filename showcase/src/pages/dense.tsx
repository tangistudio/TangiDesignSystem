import { useState, type ReactNode } from "react";
import { Input, SearchField, Segmented, Table } from "@tangi/design/react";
import { Example } from "../ui";

/** Sizes, like the Buttons page: the regular one and, right next to it, the smaller one a tool gets (class="tg-dense"
 *  on the tool's screen). The small one is the same piece, so there's no separate Dense page (decided Dec 6). */
function DenseExample({ use, children }: { use: string; children: ReactNode }) {
  return (
    <Example title="Sizes" use={use}>
      <div className="flex flex-wrap items-start gap-6">
        <div>{children}</div>
        <div className="tg-dense">{children}</div>
      </div>
    </Example>
  );
}

export function DenseFields() {
  return (
    <DenseExample use="Text fields and search: regular in apps, smaller inside tools like Tangi Tweak.">
      <div className="flex w-64 flex-col gap-3">
        <Input defaultValue="api/users" aria-label="Path" />
        <SearchField placeholder="Find…" />
      </div>
    </DenseExample>
  );
}

export function DenseChoices() {
  const [v, setV] = useState("all");
  return (
    <DenseExample use="A segmented control: regular in apps, smaller inside tools like Tangi Tweak.">
      <Segmented label="Show" value={v} onChange={setV} options={[{ value: "all", label: "All" }, { value: "errors", label: "Errors" }, { value: "warnings", label: "Warnings" }]} />
    </DenseExample>
  );
}

export function DenseMenu() {
  return (
    <DenseExample use="Menu rows: regular in apps, smaller inside tools like Tangi Tweak.">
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
    <DenseExample use="Regular in apps. Inside a tool pane it's smaller, with no frame and a sticky header.">
      <div className="w-72">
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
      </div>
    </DenseExample>
  );
}
