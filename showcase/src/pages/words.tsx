import guidelines from "../../../GUIDELINES.md?raw";
import { Page, Section } from "../ui";

// The voice rules and word list come straight from GUIDELINES.md, so this page never drifts from it.
const words = guidelines.split(/^## /m).find((s) => s.startsWith("9."))!;
const bullets = [...words.matchAll(/^- \*\*(.+?)\*\*\s*(.*)$/gm)].map((m) => {
  const rest = m[2].replace(/^[,;]\s*/, "");
  return [m[1].replace(/[:.]$/, ""), rest.charAt(0).toUpperCase() + rest.slice(1)];
});
const rows = words
  .split("\n")
  .filter((l) => l.startsWith("|") && !/^\|\s*-/.test(l))
  .slice(1)
  .map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));

const md = (s: string) => s.replace(/`([^`]+)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1");

export function Words() {
  return (
    <Page title="Voice & words" intro="Tangi talks like a warm, slightly cheeky friend who keeps things short. The same words mean the same thing in every app.">
      <Section title="How Tangi writes">
        <div className="grid gap-3 md:grid-cols-2">
          {bullets.map(([head, rest]) => (
            <div key={head} className="border-app-line bg-app-box rounded-2xl border p-4">
              <div className="font-semibold">{md(head)}</div>
              <p className="text-ink-dull mt-1 text-sm">{md(rest)}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Say this, not that">
        <div className="border-app-line overflow-hidden rounded-2xl border">
          <table className="w-full text-sm">
            <thead className="bg-app-dark-box text-ink-dull text-left text-xs">
              <tr>
                <th className="px-4 py-2 font-medium">Say</th>
                <th className="px-4 py-2 font-medium">Not</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([say, not]) => (
                <tr key={say} className="border-app-line border-t">
                  <td className="text-green-ink px-4 py-2 font-medium">{md(say)}</td>
                  <td className="text-ink-faint px-4 py-2 line-through">{md(not)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </Page>
  );
}
