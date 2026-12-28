import { test } from "node:test";
import assert from "node:assert/strict";
import { scheduleSound } from "../showcase/src/sound-recipes.ts";

// Record scheduled nodes without requiring a speaker or a browser.
class Param {
  value = 0;
  events = [];
  setValueAtTime(value, time) { this.events.push(["set", value, time]); }
  linearRampToValueAtTime(value, time) { this.events.push(["linear", value, time]); }
  exponentialRampToValueAtTime(value, time) { this.events.push(["exponential", value, time]); }
}
class Node {
  gain = new Param();
  frequency = new Param();
  connect(next) { return next; }
  start(time) { this.started = time; }
  stop(time) { this.stopped = time; }
}
class Context {
  currentTime = 0;
  sampleRate = 44100;
  destination = new Node();
  oscillators = [];
  buffers = [];
  createGain() { return new Node(); }
  createBiquadFilter() { return new Node(); }
  createOscillator() { const n = new Node(); this.oscillators.push(n); return n; }
  createBufferSource() { const n = new Node(); this.buffers.push(n); return n; }
  createBuffer(_channels, length) { return { getChannelData: () => new Float32Array(length) }; }
}
const frequencies = (c) => c.oscillators.map((o) => o.frequency.events[0][1]);

test("hello contains the timed voice, whoosh and pop", () => {
  const c = new Context();
  assert.equal(scheduleSound(c, "hello"), 2.9);
  assert.equal(c.buffers.length, 1);
  assert.equal(c.buffers[0].started, 1.8);
  assert.ok(frequencies(c).includes(260));
  assert.ok(frequencies(c).includes(200));
  assert.ok(c.oscillators.length > 10);
});

test("ready examples use Voice's default ding and two-note chime", () => {
  const ding = new Context();
  const chime = new Context();
  scheduleSound(ding, "ding");
  scheduleSound(chime, "chime");
  assert.deepEqual(frequencies(ding), [1318.5, 2637, 1318.5 * 3.01]);
  assert.deepEqual(frequencies(chime), [783.99, 783.99 * 2, 783.99 * 3.01, 1046.5, 1046.5 * 2, 1046.5 * 3.01]);
});

test("Tweak example plays three rising hits and a finishing chord", () => {
  const c = new Context();
  assert.equal(scheduleSound(c, "tweak"), 4.5);
  assert.deepEqual(c.oscillators.filter((o) => o.frequency.events[0][1] === 210).map((o) => o.started), [0.005, 1.355, 2.705]);
  for (const f of [659.25, 783.99, 1046.5, 1318.5, 1567.98]) assert.ok(frequencies(c).includes(f));
});
