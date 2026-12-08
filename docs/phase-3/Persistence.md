# Local Persistence

## Unfinished Practice Games

I originally planned to use SQLite for storing game data, but after evaluating the application's storage requirements, I decided that AsyncStorage was sufficient. The game state is already represented as a structured TypeScript object, allowing it to be serialized as JSON using the storage approach covered in Week 9.

The application stores one unfinished Practice game on the device, including the board state, game ID, move count, elapsed time and Flag Mode state. This functionality is available without an account or internet connection.

When a player resumes a saved game, the board opens in a paused state. Starting over or replacing an unfinished game requires confirmation to prevent players from accidentally losing their progress.

The Practice screen manages the active game, while the Practice Context manages saved progress and makes it accessible across relevant screens. Storage operations are processed in order to prevent older saves from overwriting more recent progress.

If saved data cannot be read, the application displays an error rather than assuming that no saved game exists. When a game is completed, its results are saved before the unfinished game is removed.

## Completed Practice Games

Each Practice game receives a unique identifier that remains consistent throughout the game's lifecycle, including when it is paused and resumed.

Completed games retain the following information:

- Unique game ID.
- Final board state.
- Difficulty.
- Game outcome.
- Elapsed time.
- Move count.
- Completion date.

Leaving an unfinished Practice game does not contribute to the player's wins or losses.

The application maintains the most recent 100 completed game boards alongside lifetime statistics for each difficulty. Older games continue to contribute to lifetime statistics even after their individual boards are removed from the history.

### Storage Efficiency

Game history and lifetime statistics are stored together in a single JSON value to maintain consistency between the two.

To reduce storage requirements, each board cell is represented by four digits containing its adjacent mine count, whether it contains a mine, whether it has been revealed and whether it has been flagged. These values are converted back into cell objects when the board is loaded.

This approach is particularly useful for Expert games, where storing every cell as a complete object would significantly increase the amount of data retained on the device.

The current implementation stores completed boards rather than recording every individual move, as originally proposed in Phase 2.

### Data Consistency and Recovery

Completed game IDs are checked when retrying a save to prevent the same result from being recorded more than once.

When loading an unfinished game, the Practice Context also checks whether its result has already been recorded. This prevents an already completed game from being offered for recovery if the application closes before its unfinished save is removed.

Although these measures improve data consistency, the most recent action may still be lost if the application is terminated before a storage operation finishes.

Practice data currently remains local to the device and does not synchronize between accounts or devices.

## Practice Statistics

The Statistics tab displays lifetime Practice results across all difficulties, with individual filters for Beginner, Intermediate and Expert.

Players can view their total games, wins, losses, win rate, best winning time and average winning time.

Best and average completion times are calculated using victories only. Average times are rounded to whole seconds, and a dash is displayed when no winning times are available.

Statistics are refreshed when the screen regains focus, ensuring that recently completed games are reflected in the displayed results. If the data cannot be loaded, the application provides an option to retry.

Instead of the dropdown originally included in my mockups, I reused the `OptionButton` component for difficulty selection. This maintains consistency with the application's existing controls.

The Statistics tab also provides access to the player's completed game history. Detailed Ranked statistics are not included in the current implementation.

## Recent Game History

Game History displays the most recent 100 completed Practice games, ordered from newest to oldest. The selected difficulty filter carries over from the Statistics screen and can be changed while viewing the history.

I used React Native's `FlatList` component because it is designed for displaying longer collections of data and follows the list-rendering concepts covered in class. The list manages its own scrolling rather than being nested inside a `ScrollView`.

Each completed game opens a Game Details screen using its unique identifier as a route parameter.

The Game Details screen displays the final board, elapsed time, move count, flag information and board legend. Players can zoom and scroll around the board, but cannot interact with individual squares or modify the completed game.

Reviewing a completed game does not affect existing statistics or unfinished game progress.

Both the history and details screens handle loading states, storage errors and missing records. The current implementation provides a review of the final board rather than a complete move-by-move replay.

## Gameplay Settings

Gameplay settings are accessible through the Profile tab and do not require an account.

Players can customize the following controls:

| Setting | Available Options |
|---|---|
| Flagging | Long Press or Flag Mode |
| Chording | Tap Number or Chord Button |

When Long Press is selected, players can still use the Flag Mode toggle during gameplay. Selecting Flag Mode as the preferred control disables long-press flagging.

Gameplay preferences are saved automatically using AsyncStorage. While a preference is being saved, the settings controls are temporarily disabled to prevent overlapping changes, and the application displays saving feedback.

Practice loads the saved preferences when a game is opened or resumed.

When using the Chord Button, selecting a revealed number does not count as a gameplay move. The game engine determines whether chording is permitted, and the temporary selection is not included in the saved game state.

Additional customization options, including sound effects, haptic feedback, colour customization, Ranked notifications and Coaching preferences, were deferred. Further information is available in [ScopeChanges.md](ScopeChanges.md).

## Course References

The persistence implementation builds on several concepts covered throughout CPRG303.

| Course Material | Application |
|---|---|
| Local Storage (Week 9), slides 7–11, 13–15, 17, 22 and 24 | AsyncStorage, JSON serialization, reusable storage utilities, asynchronous loading, preferences, error handling and `useFocusEffect` |
| Context API (Week 7), slides 6–11 and 13–14 | Context providers, custom hooks, root layout and shared application state |
| Reusable Components, slides 5–7 and 11–13 | Typed props, Pressable, stable keys, reusable components, derived state and FlatList |
| Core Visual Components, slides 4–10 and 13 | Safe areas, View, Text, scrolling, StyleSheet and Flexbox |
| Stack Navigation (Week 6 Day 2), slides 6–7 and 9–11 | Stack navigation, headers, route parameters and dynamic routes |
| Mobile Architecture, slides 10–11, 25–26 and 28–32 | Separation of responsibilities and storage considerations |
| Week 13 Presentation v2, slides 22–23 and 25 | React refs and stale closures |

I also referenced the following examples from the course repository:

- [Week 9 Demo](https://github.com/ashx3s/cprg-303-rn-demos/tree/1f3cb77f9001aa20d0d218c6e62ab4d76307b1b5) — Uses AsyncStorage 2.2.0, the same version used in MindSweeper.
- [ThemeContext](https://github.com/ashx3s/cprg-303-rn-demos/blob/1f3cb77f9001aa20d0d218c6e62ab4d76307b1b5/context/ThemeContext.tsx) — Context providers and custom hooks.
- [TodoList](https://github.com/ashx3s/cprg-303-rn-demos/blob/1f3cb77f9001aa20d0d218c6e62ab4d76307b1b5/components/TodoList.tsx) — FlatList and typed component props.
- [PressableDemo](https://github.com/ashx3s/cprg-303-rn-demos/blob/1f3cb77f9001aa20d0d218c6e62ab4d76307b1b5/components/PressableDemo.tsx) — Confirmation dialogs.
- [Dynamic Document Route](https://github.com/ashx3s/cprg-303-rn-demos/blob/1f3cb77f9001aa20d0d218c6e62ab4d76307b1b5/app/docs/%5Bid%5D.tsx) — Retrieving individual records using route identifiers.

The application's storage utility follows the approach covered in the Local Storage lecture slides rather than a specific repository example.

## Concepts Beyond the Course Examples

Some aspects of the persistence implementation extend beyond the examples covered in class to address requirements specific to MindSweeper. The following resources provide additional technical context for these concepts.

| Concept | Purpose | Supporting Documentation |
|---|---|---|
| Promise-based write queue | Processes storage operations sequentially, preventing older saves from overwriting newer game states. | [MDN — Using Promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises) |
| Runtime validation and TypeScript type predicates | Verifies the structure of stored data before it is used by the application. | [TypeScript — Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) |
| Compact board serialization | Reduces the storage required for completed game boards while preserving their original information. | [AsyncStorage — Storage Limits](https://react-native-async-storage.github.io/2.0/advanced/Limits/), [MDN — JSON](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON) |
| Unique game identifiers | Identifies individual games and prevents duplicate results during save retries and recovery. | [MDN — Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date), [Math.random()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/random), [Array.some()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/some) |
| Lifetime statistics | Preserves overall player progress independently of the limited game history. | MindSweeper-specific implementation |
| AppState and BackHandler | Handles application backgrounding, automatic pausing and Android navigation. | [React Native — AppState](https://reactnative.dev/docs/appstate), [BackHandler](https://reactnative.dev/docs/backhandler) |
| Timer and event listener cleanup | Prevents unnecessary timers and event listeners from remaining active. | [React — useEffect](https://react.dev/reference/react/useEffect) |
| TypeScript utility types | Reuses existing type definitions through utility types such as `Omit` and `Record`. | [TypeScript — Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html) |

Data integrity was an important consideration when implementing local persistence. If game history cannot be loaded successfully, recovery is stopped to avoid recording duplicate results or overwriting existing player data.

AI also assisted with refining and teaching me some of these implementation techniques. Further information about its involvement is documented in [AI-USAGE.md](../../AI-USAGE.md).

## Testing

Local persistence was tested manually throughout development using an Android emulator.

| Testing Area | Result |
|---|---:|
| Saved-game recovery and replacement | 28/28 |
| Completed-game storage | 12/12 |
| Practice statistics | 19/19 |
| Game history and board review | 24/24 |
| Gameplay settings | 23/23 |
| Offline gameplay, recovery, history and settings | 24/24 |
| History, board legend and settings regression testing | 17/17 |
| **Total** | **147/147** |

TypeScript validation and Expo dependency compatibility checks were also completed successfully.

Offline functionality was verified by enabling airplane mode while the application was running. Starting a packaged application without an internet connection and testing on iOS remain unverified.

Further information regarding application testing and remaining limitations is available in [Testing.md](Testing.md).