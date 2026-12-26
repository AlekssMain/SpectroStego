import { useCallback, useMemo, useReducer } from "react";
import type { Project } from "../types";
import { deepClone } from "../lib/defaults";

interface HistoryState {
  past: Project[];
  present: Project;
  future: Project[];
  lastKey?: string;
  lastAt: number;
}

type Action =
  | { type: "commit"; recipe: (draft: Project) => Project; coalesceKey?: string; now: number }
  | { type: "undo"; now: number }
  | { type: "redo"; now: number }
  | { type: "reset"; project: Project }
  | { type: "breakCoalesce" };

const MAX_HISTORY = 100;
const COALESCE_MS = 850;

function reducer(state: HistoryState, action: Action): HistoryState {
  switch (action.type) {
    case "commit": {
      const draft = deepClone(state.present);
      const next = action.recipe(draft);
      if (JSON.stringify(next) === JSON.stringify(state.present)) return state;
      const canCoalesce =
        Boolean(action.coalesceKey) &&
        action.coalesceKey === state.lastKey &&
        (action.coalesceKey!.startsWith("stroke:") || action.now - state.lastAt < COALESCE_MS) &&
        state.past.length > 0;
      if (canCoalesce) {
        return { ...state, present: next, future: [], lastKey: action.coalesceKey, lastAt: action.now };
      }
      return {
        past: [...state.past, state.present].slice(-MAX_HISTORY),
        present: next,
        future: [],
        lastKey: action.coalesceKey,
        lastAt: action.now,
      };
    }
    case "undo": {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [state.present, ...state.future].slice(0, MAX_HISTORY),
        lastKey: undefined,
        lastAt: action.now,
      };
    }
    case "redo": {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      return {
        past: [...state.past, state.present].slice(-MAX_HISTORY),
        present: next,
        future: state.future.slice(1),
        lastKey: undefined,
        lastAt: action.now,
      };
    }
    case "reset":
      return { past: [], present: action.project, future: [], lastKey: undefined, lastAt: 0 };
    case "breakCoalesce":
      return state.lastKey === undefined ? state : { ...state, lastKey: undefined };
    default:
      return state;
  }
}

export function useHistory(initial: Project) {
  const [state, dispatch] = useReducer(reducer, {
    past: [],
    present: initial,
    future: [],
    lastAt: 0,
  });

  const commit = useCallback((recipe: (draft: Project) => Project, coalesceKey?: string) => {
    dispatch({ type: "commit", recipe, coalesceKey, now: Date.now() });
  }, []);

  const undo = useCallback(() => dispatch({ type: "undo", now: Date.now() }), []);
  const redo = useCallback(() => dispatch({ type: "redo", now: Date.now() }), []);
  const reset = useCallback((project: Project) => dispatch({ type: "reset", project }), []);
  const beginCoalesce = useCallback(() => dispatch({ type: "breakCoalesce" }), []);

  return useMemo(
    () => ({
      project: state.present,
      commit,
      undo,
      redo,
      reset,
      beginCoalesce,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
    }),
    [state.present, state.past.length, state.future.length, commit, undo, redo, reset, beginCoalesce],
  );
}
