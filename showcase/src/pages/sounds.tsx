import { useEffect, useRef, useState } from "react";
import { Button, Play, Stop } from "@tangi/design/react";
import { AudioWave01Icon, Icon, LaptopIcon, Notification02Icon, VolumeHighIcon, VolumeOffIcon, type IconData } from "@tangi/design/icons";
import { Page, Section } from "../ui";
import { TangiMoves } from "./mascot";
import { scheduleSound, type SoundExample } from "../sound-recipes";

type Sound = { id: SoundExample; label: string };
const HELLO: Sound = { id: "hello", label: "Hello" };
const DING: Sound = { id: "ding", label: "Ding" };
const CHIME: Sound = { id: "chime", label: "Chime" };
const TWEAK: Sound = { id: "tweak", label: "Tangerine hits" };

/** A sound only starts on a click. Closing the context stops its tail as well as scheduled notes. */
export function MotionAndSound() {
  const [soundOn, setSoundOn] = useState(true);
  const [playing, setPlaying] = useState<SoundExample>();
  const [error, setError] = useState(false);
  const active = useRef<AudioContext | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const context = active.current;
    active.current = null;
    if (context && context.state !== "closed") void context.close().catch(() => {});
    setPlaying(undefined);
  };
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
    const context = active.current;
    active.current = null;
    if (context && context.state !== "closed") void context.close().catch(() => {});
  }, []);
  const play = async (id: SoundExample) => {
    if (playing === id) { stop(); return; }
    if (!soundOn) setSoundOn(true);
    stop();
    setError(false);
    let context: AudioContext | undefined;
    try {
      context = new AudioContext();
      active.current = context;
      setPlaying(id);
      if (context.state !== "running") await context.resume();
      if (active.current !== context) return;
      if (context.state !== "running") throw new Error("Audio could not start");
      const duration = scheduleSound(context, id);
      timer.current = setTimeout(stop, duration * 1000);
    } catch {
      // A newer preview may have replaced this one while resume() was pending.
      if (!context || active.current === context) {
        stop();
        setError(true);
      }
    }
  };
  const control = (sound: Sound) => (
    <Button key={sound.id} size="sm" variant="secondary" onClick={() => void play(sound.id)} aria-label={`${playing === sound.id ? "Stop" : "Play"} ${sound.label}`}>
      {playing === sound.id ? <Stop /> : <Play />} {playing === sound.id ? "Stop" : sound.id === "hello" || sound.id === "tweak" ? "Play" : sound.label}
    </Button>
  );
  return (
    <Page title="Motion & sound">
      <div className="space-y-10">
        <TangiMoves title="Motion" />
        <Section title="Sounds" actions={
          <Button size="sm" variant="secondary" aria-pressed={soundOn} onClick={() => { if (soundOn) stop(); setSoundOn(!soundOn); }}>
            <Icon icon={soundOn ? VolumeHighIcon : VolumeOffIcon} size={18} /> {soundOn ? "Sound on" : "Sound off"}
          </Button>
        }>
          {error && <p role="alert" className="text-red-ink mb-4 text-sm">Couldn't play the sound. Check your sound settings and try again.</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <SoundCard title="Tangi's hello" text="A little voice, a whoosh and a pop for the first-run splash." icon={AudioWave01Icon}>
              {control(HELLO)}
            </SoundCard>
            <SoundCard title="Ready" text="A sound when a voice, AI review or recording is ready." icon={Notification02Icon}>
              {control(DING)} {control(CHIME)}
            </SoundCard>
            <SoundCard title="Tangerine hits" text="Soft bonks and rising notes as the tangerines hit the laptop." icon={LaptopIcon}>
              {control(TWEAK)}
            </SoundCard>
          </div>
        </Section>
      </div>
    </Page>
  );
}

function SoundCard({ title, text, icon, children }: { title: string; text: string; icon: IconData; children: React.ReactNode }) {
  return (
    <article className="ds-card text-center">
      <div className="ds-card__stage h-32 place-items-center">
        <div className="flex flex-col items-center justify-center gap-3">
          <Icon icon={icon} size={24} className="text-accent" aria-hidden="true" />
          <div className="flex flex-wrap items-center justify-center gap-2">{children}</div>
        </div>
      </div>
      <div className="ds-card__body text-sm font-medium"><h3>{title}</h3></div>
      <p className="text-ink-dull text-xs">{text}</p>
    </article>
  );
}
