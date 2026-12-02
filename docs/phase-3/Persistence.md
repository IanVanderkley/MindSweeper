# Batch 3D — Local Persistence

## Unfinished Practice games (3D.1–3D.3)

I originally planned to use SQLite, but AsyncStorage is enough for the way Practice saves games. A game is already a typed object, so it can be saved as JSON using the storage utility from Week 9.

The app keeps one unfinished game on the device, including the board, game ID, move count, time in whole seconds and Flag Mode. No account or internet is needed. Resume Game opens the saved board in a paused state. Starting over or replacing a game with progress requires confirmation.

The Practice screen manages the active game. The Practice Context loads and shares saved progress with Play and keeps storage writes in order. If a save cannot be read, the app shows an error instead of treating it as empty. When a game ends, its result is saved before the unfinished game is removed.

## Completed Practice games (3D.4)

Each game has an ID that stays the same when the game is resumed. Wins and losses save the final board, difficulty, time, moves and completion date. Leaving an unfinished game does not count as a win or loss.

I wanted to keep lifetime statistics without storing an unlimited number of boards. The app saves the most recent 100 completed boards and keeps lifetime totals for each difficulty. Overall statistics combine those totals. Removing an older board does not remove its contribution to the statistics.

Both the history and totals are stored in one JSON value so they stay together. Each cell is saved as four digits (neighbouring mine count, mine, revealed and flagged) and converted back into a cell object when loaded. This keeps the saved data small, especially for Expert boards. I decided to keep the final boards instead of recording every move, as originally planned in Phase 2.

The Practice Context checks game IDs on retries so the same result is not counted twice. On reload it also checks if a saved game already has a completed result. If the app is killed before a write finishes, the latest unsaved action can still be lost. Cloud sync is not part of this batch.

## Practice Statistics (3D.5)

The Statistics tab shows saved lifetime totals for All, Beginner, Intermediate and Expert. It reloads when the tab gains focus and offers a retry if the data cannot be read. Best and average winning times only include wins. Average times are rounded to whole seconds, and a dash means there are no wins yet.

Instead of the dropdown in my mockup, I reused OptionButton for the difficulty filters. Ranked statistics are not available yet. The Game History button opens the history screen added in 3D.6.

## Recent Game History (3D.6)

Game History opens with the selected difficulty from Statistics. Players can change the filter and view the latest 100 completed games, newest first. I changed the history list to use FlatList because that is what we covered in class for longer lists. It scrolls on its own, rather than inside a ScrollView.

Each game opens a details screen using its ID as a route parameter. It shows the saved board, time, moves, flags and the shared board legend. Players can zoom and scroll, but cannot change the board. Reviewing a game does not change statistics or unfinished progress. Both screens have loading, error and missing-data states. This is a review of the final board, not a move-by-move replay.

## Gameplay settings (3D.7)

Settings opens from Profile and works for guests. Players can choose long-press flagging (Flag Mode still works) or Flag Mode only. They can also choose tap-number chording or select a number and press the Chord button.

Preferences save automatically using AsyncStorage. Controls are disabled while saving and show saving feedback. Practice loads the preferences when it opens, including when resuming a game. Selecting a number does not count as a move. The engine checks whether chording is allowed, and the selected number is not saved.

I decided to leave sound, haptics, colour customization, Ranked notifications and Coaching preferences for later. I would rather finish the main features than have settings that don't work.

## Course references

- Local Storage (Week 9), slides 7–11, 13–15, 17, 22 and 24: AsyncStorage, JSON, generic utility functions, asynchronous loading, loading state, preferences, storage errors and useFocusEffect.
- Context API (Week 7), slides 6–11 and 13–14: context, provider, guarded custom hook, root layout and choosing state scope.
- Reusable Components, slides 5–7 and 11–13: typed props, Pressable, stable keys, reusable UI, derived state and FlatList for longer lists.
- Core Visual Components, slides 4–10 and 13: safe areas, View, Text, scrolling, StyleSheet and Flexbox.
- Stack Navigation (Week 6 Day 2), slides 6–7 and 9–11: root stack, router navigation, headers, parameters and dynamic routes.
- Mobile Architecture, slides 10–11, 25–26 and 28–32: separation of responsibilities and storage trade-offs.
- Week 13 Presentation v2, slides 22–23 and 25: refs and stale closures.

I also used the following examples from the course repo:

- [Week 9 demo repo](https://github.com/ashx3s/cprg-303-rn-demos/tree/1f3cb77f9001aa20d0d218c6e62ab4d76307b1b5): Uses AsyncStorage 2.2.0, the same version as MindSweeper.
- [ThemeContext](https://github.com/ashx3s/cprg-303-rn-demos/blob/1f3cb77f9001aa20d0d218c6e62ab4d76307b1b5/context/ThemeContext.tsx): Context provider and custom hook.
- [TodoList](https://github.com/ashx3s/cprg-303-rn-demos/blob/1f3cb77f9001aa20d0d218c6e62ab4d76307b1b5/components/TodoList.tsx): FlatList and typed props.
- [PressableDemo](https://github.com/ashx3s/cprg-303-rn-demos/blob/1f3cb77f9001aa20d0d218c6e62ab4d76307b1b5/components/PressableDemo.tsx): Confirmation dialogs.
- [dynamic document route](https://github.com/ashx3s/cprg-303-rn-demos/blob/1f3cb77f9001aa20d0d218c6e62ab4d76307b1b5/app/docs/%5Bid%5D.tsx): Finding a record using a route ID.

The storage utility follows the Local Storage slides rather than a repo example.

### Concepts beyond the lecture examples

Some of the storage and game logic is specific to Minesweeper rather than taken directly from the class examples:

- Promise write queue: keeps saves in order so an older board cannot overwrite a newer one.
- Runtime validation and TypeScript type predicates: check that saved data has the expected structure before using it.
- Compact cell storage, game IDs and lifetime totals: keep the history small and prevent duplicate results without another database dependency.
- AppState, BackHandler and timer cleanup: handle pausing and Android navigation.
- TypeScript utility types: describe related data without repeating entire interfaces.

If the history cannot be read, recovery stops because the app cannot tell whether the saved game has already been counted. It does not silently delete or reset the data.

## Testing

These are the manual checks I completed on the Android emulator during Batch 3D:

| Batch | Result |
|---|---:|
| 3D.2–3D.3 — Recovery and replacement | 28/28 |
| 3D.4 — Completed-game storage | 12/12 |
| 3D.5 — Statistics | 19/19 |
| 3D.6 — History and board review | 24/24 |
| 3D.7 — Gameplay settings | 23/23 |
| 3D.8 — Offline gameplay, recovery, history and settings | 24/24 |
| 3D.9 — History list, board legend and settings regression | 17/17 |
| **Total** | **147/147** |

The TypeScript and Expo dependency checks also passed during development. The offline tests were done with the running app in airplane mode. I still need to check a packaged app starting offline and test on iOS. More in-depth testing can be done once the rest of the app is finished.
