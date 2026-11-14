import { Page, Section } from "../ui";
import pill from "../archive/loved-sentences/1-pill.png";
import list from "../archive/loved-sentences/2-list.png";
import card from "../archive/loved-sentences/3-card.png";
import toast from "../archive/loved-sentences/4-toast.png";

/** Designs that were built, tried and taken out of an app. Kept as pictures and notes so the idea isn't lost. */
type Shot = { src: string; caption: string };

function Entry({ title, app, removed, what, why, shots }: { title: string; app: string; removed: string; what: string; why: string; shots: Shot[] }) {
  return (
    <Section title={title} intro={`${app} · removed ${removed}`}>
      <div className="grid gap-3 md:grid-cols-2">
        <div className="bg-app-box rounded-2xl p-4">
          <div className="font-semibold">What it was</div>
          <p className="text-ink-dull mt-1 text-sm">{what}</p>
        </div>
        <div className="bg-app-box rounded-2xl p-4">
          <div className="font-semibold">Why it went</div>
          <p className="text-ink-dull mt-1 text-sm">{why}</p>
        </div>
      </div>
      <div className="mt-6 grid gap-6">
        {shots.map((s) => (
          <figure key={s.src} className="bg-app-box rounded-2xl p-4">
            <img src={s.src} alt={s.caption} className="mx-auto block max-h-[420px] max-w-full rounded-xl" />
            <figcaption className="text-ink-dull mt-3 text-center text-sm">{s.caption}</figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}

export function Archive() {
  return (
    <Page title="Archive" intro="Designs we built, tried and took out. Kept here as pictures and notes, so the idea can come back without starting over.">
      <Entry
        title="Loved sentences"
        app="Tangi Voice"
        removed="Nov 10, 2026"
        what="A ♥ on each sentence of a clip. Loving one kept it as it was (Redo the rest skipped it) and, for your own voices, fed it back into the voice so later clips leaned towards it. Loved sentences showed as small hearts under the wave and as a ♥ pill beside the voice, which opened the list to hear or un-love them."
        why="In a blind test (4 lines × Faster and Best quality) the clips with a loved sentence weren't clearly better (3 picked with, 4 without), and any loved sentence made every clip about twice as slow, because each sentence was made twice and the closest kept. The effect was also too subtle for people to notice it working."
        shots={[
          { src: card, caption: "The sentence card: Play, ♥ Love it, Redo, Say it like. A loved sentence turned the ♥ orange and locked Redo." },
          { src: toast, caption: "After loving one: “Sepi will sound more like this”, with Undo." },
          { src: pill, caption: "The ♥ pill beside the voice, with how many sentences it learns from." },
          { src: list, caption: "Its list: each loved sentence, when it was loved, Play and un-love." },
        ]}
      />
    </Page>
  );
}
