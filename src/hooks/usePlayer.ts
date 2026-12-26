import { useCallback, useEffect, useRef, useState } from "react";
import type { CodecPresetId, PlaybackMode, RenderMeta } from "../types";
import { clamp } from "../lib/defaults";
import { getPlayback } from "../lib/api";
import type { Translator } from "../i18n";
import { localizeBackend } from "../i18n/backend";

interface PlayerOptions {
  meta: RenderMeta | null;
  useCodec: boolean;
  codecPreset: CodecPresetId;
  onError: (message: string) => void;
  t: Translator;
}

export interface PreviewPlayer {
  playing: boolean;
  loading: boolean;
  duration: number;
  mode: PlaybackMode;
  loop: boolean;
  bufferReady: boolean;
  clockVersion: number;
  togglePlay: () => void;
  pause: () => void;
  stop: () => void;
  seek: (sec: number) => void;
  setMode: (mode: PlaybackMode) => void;
  toggleLoop: () => void;
  getTime: () => number;
}

export function usePlayer({ meta, useCodec, codecPreset, onError, t }: PlayerOptions): PreviewPlayer {
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [duration, setDuration] = useState(0);
  const [mode, setModeState] = useState<PlaybackMode>("mix");
  const [loop, setLoopState] = useState(false);
  const [bufferReady, setBufferReady] = useState(false);
  const [clockVersion, setClockVersion] = useState(0);
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;
  const ctxRef = useRef<AudioContext | null>(null);
  const bufferRef = useRef<AudioBuffer | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const sourceTokenRef = useRef(0);
  const playingRef = useRef(false);
  const loopRef = useRef(false);
  const modeRef = useRef<PlaybackMode>("mix");
  const timeRef = useRef(0);
  const offsetRef = useRef(0);
  const startAtRef = useRef(0);
  const fetchSeq = useRef(0);
  const bufferKeyRef = useRef("");

  const ensureContext = useCallback((): AudioContext => {
    if (!ctxRef.current) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctxRef.current = new Ctor();
    }
    return ctxRef.current;
  }, []);

  const computeTime = useCallback((): number => {
    const buffer = bufferRef.current;
    const ctx = ctxRef.current;
    if (playingRef.current && buffer && ctx) {
      const elapsed = Math.max(0, ctx.currentTime - startAtRef.current);
      const raw = offsetRef.current + elapsed;
      if (loopRef.current && buffer.duration > 0) return raw % buffer.duration;
      return Math.min(buffer.duration, Math.max(0, raw));
    }
    const maxDur = buffer?.duration ?? duration;
    return clamp(timeRef.current, 0, maxDur > 0 ? maxDur : 0);
  }, [duration]);

  const detachSource = useCallback(() => {
    sourceTokenRef.current += 1;
    const src = sourceRef.current;
    sourceRef.current = null;
    if (src) {
      try {
        src.onended = null;
        src.stop();
      } catch {
        // источник уже остановлен
      }
      try {
        src.disconnect();
      } catch {
        // источник уже отключён
      }
    }
  }, []);

  const restartFrom = useCallback((sec: number) => {
    const buffer = bufferRef.current;
    const ctx = ctxRef.current;
    if (!buffer || !ctx) return;
    detachSource();
    if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
    let start = clamp(sec, 0, Math.max(0, buffer.duration - 0.002));
    if (!loopRef.current && start >= buffer.duration - 0.008) start = 0;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = loopRef.current;
    src.connect(ctx.destination);
    const token = ++sourceTokenRef.current;
    src.onended = () => {
      if (token !== sourceTokenRef.current) return;
      if (!loopRef.current && playingRef.current) {
        playingRef.current = false;
        timeRef.current = buffer.duration;
        setPlaying(false);
        setClockVersion((v) => v + 1);
      }
    };
    try {
      src.start(0, start);
    } catch {
      onErrorRef.current(t("Could not start playback. Press Play again."));
      return;
    }
    sourceRef.current = src;
    startAtRef.current = ctx.currentTime;
    offsetRef.current = start;
    timeRef.current = start;
    playingRef.current = true;
    setPlaying(true);
    setClockVersion((v) => v + 1);
  }, [detachSource, t]);

  // Подготовка PCM-буфера при смене микса, режима Solo/Bypass или Codec Preview.
  useEffect(() => {
    if (!meta) {
      fetchSeq.current += 1;
      if (playingRef.current) {
        playingRef.current = false;
        setPlaying(false);
      }
      detachSource();
      bufferRef.current = null;
      bufferKeyRef.current = "";
      timeRef.current = 0;
      offsetRef.current = 0;
      setBufferReady(false);
      setDuration(0);
      setLoading(false);
      setClockVersion((v) => v + 1);
      return;
    }
    const playbackCodec = useCodec && mode === "mix" && meta.activePreview === "codec";
    const key = `${meta.audioRevision}:${mode}:${playbackCodec ? `codec:${codecPreset}` : "pcm"}`;
    if (key === bufferKeyRef.current) return;
    const seq = ++fetchSeq.current;
    setLoading(true);
    void (async () => {
      try {
        const raw = await getPlayback(mode, playbackCodec, codecPreset);
        if (seq !== fetchSeq.current) return;
        const ctx = ensureContext();
        const decoded = await ctx.decodeAudioData(raw.slice(0));
        if (seq !== fetchSeq.current) return;
        const wasPlaying = playingRef.current;
        if (wasPlaying) timeRef.current = computeTime();
        else timeRef.current = clamp(timeRef.current, 0, decoded.duration);
        bufferRef.current = decoded;
        bufferKeyRef.current = key;
        setDuration(decoded.duration);
        setBufferReady(true);
        setLoading(false);
        if (wasPlaying) restartFrom(timeRef.current);
        else setClockVersion((v) => v + 1);
      } catch (error) {
        if (seq !== fetchSeq.current) return;
        setLoading(false);
        onErrorRef.current(t("Could not prepare audio for the player: {error}", { error: localizeBackend(String(error)) }));
      }
    })();
  }, [meta, mode, useCodec, codecPreset, ensureContext, computeTime, restartFrom, detachSource, t]);

  useEffect(() => {
    return () => {
      fetchSeq.current += 1;
      sourceTokenRef.current += 1;
      const src = sourceRef.current;
      sourceRef.current = null;
      if (src) {
        try {
          src.onended = null;
          src.stop();
          src.disconnect();
        } catch {
          // уже остановлен
        }
      }
      playingRef.current = false;
      const ctx = ctxRef.current;
      ctxRef.current = null;
      if (ctx) void ctx.close().catch(() => undefined);
    };
  }, []);

  const pause = useCallback(() => {
    if (!playingRef.current) return;
    timeRef.current = computeTime();
    playingRef.current = false;
    detachSource();
    setPlaying(false);
    setClockVersion((v) => v + 1);
  }, [computeTime, detachSource]);

  const play = useCallback(() => {
    if (!bufferRef.current) {
      if (!loading) onErrorRef.current(t("The audio is still being prepared. Try again in a moment."));
      return;
    }
    let start = clamp(timeRef.current, 0, bufferRef.current.duration);
    if (!loopRef.current && start >= bufferRef.current.duration - 0.01) start = 0;
    restartFrom(start);
  }, [loading, restartFrom, t]);

  const togglePlay = useCallback(() => {
    if (playingRef.current) pause();
    else play();
  }, [pause, play]);

  const stop = useCallback(() => {
    if (playingRef.current) {
      playingRef.current = false;
      detachSource();
      setPlaying(false);
    }
    timeRef.current = 0;
    offsetRef.current = 0;
    setClockVersion((v) => v + 1);
  }, [detachSource]);

  const seek = useCallback((sec: number) => {
    const maxDur = bufferRef.current?.duration ?? duration;
    if (maxDur <= 0) return;
    const next = clamp(sec, 0, Math.max(0, maxDur - 0.002));
    timeRef.current = next;
    offsetRef.current = next;
    if (playingRef.current) restartFrom(next);
    else setClockVersion((v) => v + 1);
  }, [duration, restartFrom]);

  const setMode = useCallback((next: PlaybackMode) => {
    if (modeRef.current === next) return;
    modeRef.current = next;
    setModeState(next);
  }, []);

  const toggleLoop = useCallback(() => {
    const next = !loopRef.current;
    if (playingRef.current) timeRef.current = computeTime();
    loopRef.current = next;
    setLoopState(next);
    if (playingRef.current) restartFrom(timeRef.current);
  }, [computeTime, restartFrom]);

  const getTime = useCallback(() => computeTime(), [computeTime]);

  return {
    playing,
    loading,
    duration,
    mode,
    loop,
    bufferReady,
    clockVersion,
    togglePlay,
    pause,
    stop,
    seek,
    setMode,
    toggleLoop,
    getTime,
  };
}
