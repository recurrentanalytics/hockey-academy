/**
 * Reading a lesson aloud with the device's own speech engine (Web Speech API). Nothing leaves the device;
 * on Android the system voices work offline once installed. No support → `supported` is false and no control shows.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Segment } from '../content/render/narration.ts';

export type NarrationStatus = 'idle' | 'playing' | 'waiting' | 'paused';
export const RATES = [0.85, 1, 1.15, 1.3] as const;
const RATE_KEY = 'academy:narration-rate';

const synth = (): SpeechSynthesis | undefined => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : undefined);

function englishVoice(): SpeechSynthesisVoice | undefined {
  const vs = synth()?.getVoices() ?? [];
  return vs.find((v) => v.lang === 'en-GB' && v.localService) ?? vs.find((v) => v.lang === 'en-GB')
    ?? vs.find((v) => v.lang.startsWith('en') && v.localService) ?? vs.find((v) => v.lang.startsWith('en'));
}

export function useNarration(script: Segment[]) {
  const [status, setStatus] = useState<NarrationStatus>('idle');
  const [index, setIndex] = useState(0);
  const [rate, setRateState] = useState<number>(() => Number(localStorage.getItem(RATE_KEY)) || 1);
  const run = useRef(0); // a token: callbacks of a cancelled run do nothing
  const supported = !!synth();

  const stop = useCallback(() => { run.current++; synth()?.cancel(); setStatus('idle'); }, []);

  const play = useCallback((from: number, r = rate) => {
    const s = synth(); if (!s) return;
    const token = ++run.current;
    s.cancel();
    const speakSegment = (i: number) => {
      if (token !== run.current) return;
      if (i >= script.length) { setStatus('idle'); setIndex(0); return; }
      setIndex(i); setStatus('playing');
      const seg = script[i], voice = englishVoice();
      seg.chunks.forEach((text, k) => {
        const u = new SpeechSynthesisUtterance(text);
        u.rate = r; u.lang = voice?.lang ?? 'en-GB'; if (voice) u.voice = voice;
        if (k === seg.chunks.length - 1) {
          u.onend = () => {
            if (token !== run.current) return;
            if (seg.pauseAfter) setStatus('waiting'); else speakSegment(i + 1);
          };
        }
        u.onerror = (e) => { if (token === run.current && e.error !== 'interrupted' && e.error !== 'canceled') setStatus('idle'); };
        s.speak(u);
      });
    };
    speakSegment(Math.max(0, Math.min(from, script.length - 1)));
  }, [script, rate]);

  const pause = useCallback(() => { run.current++; synth()?.cancel(); setStatus('paused'); }, []);
  const resume = useCallback(() => play(status === 'waiting' ? index + 1 : index), [play, status, index]);
  const skip = useCallback((d: number) => play(Math.max(0, Math.min(script.length - 1, index + d))), [play, index, script.length]);
  const setRate = useCallback((r: number) => {
    localStorage.setItem(RATE_KEY, String(r)); setRateState(r);
    if (status === 'playing') play(index, r);
  }, [status, play, index]);

  // Stop speaking when the lesson changes or the reader leaves.
  useEffect(() => () => { run.current++; synth()?.cancel(); }, [script]);
  // Voices load asynchronously in some browsers; touching the list starts the load.
  useEffect(() => { synth()?.getVoices(); }, []);

  return { supported, status, block: status === 'idle' ? -1 : script[index]?.block ?? -1, index, total: script.length, rate, play, pause, resume, stop, skip, setRate };
}
