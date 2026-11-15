import { Button, MessageCatalog, Toast, ToastGallery, createNotify, message, toast } from "@tangi/design/react";
import { Example, Page } from "../ui";

// A sample catalog, from Tangi Voice. Each app keeps its own in one file and calls notify(id, …).
const MESSAGES = {
  saved: message("success", "Save audio, in the desktop app", () => "Saved"),
  freed: message("success", "Settings → Voice engine → Free up space", (size: string) => `Freed ${size}`, ["4.5 GB"]),
  saveFailed: message("error", "Save audio, when the Mac refuses", (why: string) => `Couldn't save it: ${why}`, ["the disk is full"]),
  hearNeedsEngine: message("info", "Voices → hear an AI voice, engine off", (name: string) => `Start the voice engine to hear ${name}.`, ["Serena"]),
  comingSoon: message("info", "Settings → About → Buy us a bag of tangerines", () => "Coming soon 🍊"),
  micQuiet: message("heads-up", "New voice → recording, when the mic is very quiet", () => "Your mic sounds very quiet. Move a little closer."),
};
const notify = createNotify(MESSAGES);

export function Toasts() {
  return (
    <Page title="Toasts" intro="A soft pill at the bottom centre. Done and info leave after 4 s, heads-up after 8 s; problems stay until closed.">
      <Example
        title="Kinds"
        note="An icon only where it helps: none for information, none when the words have an emoji."
        code={`<Toaster />  // once, near the root\nnotify("freed", "4.5 GB")`}
      >
        <div className="flex flex-col items-start gap-3">
          <Toast kind="success">Freed 4.5 GB</Toast>
          <Toast kind="heads-up">Your mic sounds very quiet. Move a little closer.</Toast>
          <Toast kind="error" onClose={() => {}}>Couldn't save it: the disk is full</Toast>
          <Toast kind="success" action={{ label: "Undo", onClick: () => {} }}>Deleted Pear</Toast>
          <Toast kind="info">Start the voice engine to hear Serena.</Toast>
          <Toast kind="info">Coming soon 🍊</Toast>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button onClick={() => notify("freed", "4.5 GB")}>Show success</Button>
          <Button onClick={() => notify("micQuiet")}>Show heads-up</Button>
          <Button onClick={() => notify("saveFailed", "the disk is full")}>Show problem</Button>
          <Button onClick={() => toast("Deleted Pear", { kind: "success", action: { label: "Undo", onClick: () => {} } })}>Show with Undo</Button>
          <Button onClick={() => notify("hearNeedsEngine", "Serena")}>Show info</Button>
        </div>
      </Example>
      <Example
        title="Every message in one place"
        note={`Plain and short: what happened and, if needed, the one thing to do. Problems start with "Couldn't …" plus the reason.`}
        code={`export const MESSAGES = {\n  freed: message("success", "Settings → Free up space", (size: string) => \`Freed \${size}\`, ["4.5 GB"]),\n};\nexport const notify = createNotify(MESSAGES);\n<MessageCatalog messages={MESSAGES} notify={notify} />`}
      >
        <MessageCatalog messages={MESSAGES} notify={notify} />
      </Example>
      <Example title="Gallery" note="Every message drawn as a real toast, to review the words together." code={`<ToastGallery messages={MESSAGES} />`}>
        <ToastGallery messages={MESSAGES} />
      </Example>
    </Page>
  );
}
