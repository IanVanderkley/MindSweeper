import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { loadSavedGame, writeSavedGame, type SavedGame } from "../lib/saved-game";

import { loadHistory, recordCompletedGame, type CompletedGame } from "../lib/game-history";

interface PracticeContextValue {
  savedGame: SavedGame | null;
  loading: boolean;
  loadError: boolean;
  saveError: boolean;
  reload: () => Promise<void>;
  save: (saved: SavedGame | null) => Promise<boolean>;
  complete: (result: CompletedGame) => Promise<boolean>;
}

const PracticeContext = createContext<PracticeContextValue | undefined>(undefined);

export function PracticeProvider({ children }: { children: ReactNode }) {
  const [savedGame, setSavedGame] = useState<SavedGame | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  // A timer tick, move and exit can request writes close together. Chain
  // those writes so an older board cannot overwrite a newer snapshot.
  const pendingWrite = useRef<Promise<void>>(Promise.resolve());

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      await pendingWrite.current;
      const saved = await loadSavedGame();
      // A crash between recording the result and removing the old snapshot
      // must not offer an already completed game for recovery.
      if (saved && (await loadHistory()).recent.some((item) => item.id === saved.gameId)) {
        await writeSavedGame(null);
        setSavedGame(null);
      } else {
        setSavedGame(saved);
      }
      setLoadError(false);
    } catch {
      // Do not treat an unreadable save as an empty slot and overwrite it.
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const save = useCallback((saved: SavedGame | null): Promise<boolean> => {
    const operation = pendingWrite.current.then(async () => {
      try {
        await writeSavedGame(saved);
        // Only advertise data that has actually been written successfully.
        setSavedGame(saved);
        setSaveError(false);
        return true;
      } catch {
        setSaveError(true);
        return false;
      }
    });
    pendingWrite.current = operation.then(() => undefined);
    return operation;
  }, []);

  const complete = useCallback((result: CompletedGame): Promise<boolean> => {
    const operation = pendingWrite.current.then(async () => {
      try {
        // Write the result before deleting the unfinished snapshot. Retrying
        // after a partial failure is safe because recording checks the ID.
        await recordCompletedGame(result);
        await writeSavedGame(null);
        setSavedGame(null);
        setSaveError(false);
        return true;
      } catch {
        setSaveError(true);
        return false;
      }
    });
    pendingWrite.current = operation.then(() => undefined);
    return operation;
  }, []);

  return (
    <PracticeContext.Provider value={{ savedGame, loading, loadError, saveError, reload, save, complete }}>
      {children}
    </PracticeContext.Provider>
  );
}

export function usePractice() {
  const context = useContext(PracticeContext);
  if (!context) throw new Error("usePractice must be used inside PracticeProvider");
  return context;
}
