import { Button, Toast, toast, type ToastKind } from "@tangi/design/react";
import { Example, Page } from "../ui";

type Kind = { name: string; kind: ToastKind; text: string; undo?: boolean; close?: boolean };

const KINDS: Kind[] = [
  { name: "Success", kind: "success", text: "Saved" },
  { name: "Success with Undo", kind: "success", text: "Deleted the clip", undo: true },
  { name: "Heads-up", kind: "heads-up", text: "You're offline. Some things won't work." },
  { name: "Problem", kind: "error", text: "Couldn't save it: the disk is full", close: true },
  { name: "Information", kind: "info", text: "Tangi is getting ready." },
  { name: "Information with an emoji", kind: "info", text: "Coming soon 🍊" },
];

const undo = { label: "Undo", onClick: () => {} };

export function Toasts() {
  return (
    <Page title="Toasts">
      <Example
        title="Kinds"
        use={`Plain and short: what happened and, if needed, the one thing to do. Problems start with "Couldn't …" plus the reason. An icon only where it helps: none for information or with an emoji.`}
      >
        <div className="grid w-full grid-cols-[1fr_1fr_auto] items-center gap-x-8 gap-y-4">
          {KINDS.map((k) => (
            <div key={k.name} className="contents">
              <Toast kind={k.kind} action={k.undo ? undo : undefined} onClose={k.close ? () => {} : undefined}>
                {k.text}
              </Toast>
              <span className="text-ink-dull text-sm">{k.name}</span>
              <Button size="sm" className="justify-self-end" onClick={() => toast(k.text, { kind: k.kind, action: k.undo ? undo : undefined })}>
                Show
              </Button>
            </div>
          ))}
        </div>
      </Example>
    </Page>
  );
}
