# MindSweeper Architecture

- **Course:** CPRG303 — Mobile Application Development
- **Developer:** Ian Vanderkley
- **Project:** MindSweeper
- **Platforms:** Android and iOS (tested on Android)

## 1. Project Overview

MindSweeper is a mobile Minesweeper game designed around three main ideas: playing, learning and improving. The application combines traditional Minesweeper gameplay with personal statistics, competitive rankings and AI Coaching.

Practice Mode is available offline without an account, while Ranked Mode and AI Coaching require an account, a completed player profile and an internet connection.

My main priority throughout development was to make the game itself enjoyable and reliable before expanding into more advanced features.

**Main User Story:** As a player, I want to play Minesweeper on my phone without needing internet access, so I can practice whenever I want.

## 2. Application Architecture

MindSweeper uses React Native, Expo and TypeScript. This allows the application to share a single codebase between Android and iOS rather than requiring separate implementations for each platform.

The application is divided into three main areas:

| Area | Responsibility |
|---|---|
| Mobile application | Screens, navigation, gameplay, user interaction and application state |
| Local storage | Saved Practice games, game history, lifetime statistics and gameplay preferences |
| Backend | Authentication, player profiles, Ranked progression, leaderboards and AI requests |

The Minesweeper engine runs directly on the device. Keeping gameplay independent of the backend means players do not need to wait for a database or API response every time they reveal a square, place a flag or chord a number.

Supabase handles the features that require an online connection. AI Coaching also uses a Supabase Edge Function to communicate with the OpenAI API without exposing private credentials through the application.

### Project Structure

| Directory | Purpose |
|---|---|
| `src/app/` | Application screens and Expo Router navigation |
| `src/components/` | Reusable interface and gameplay components |
| `src/context/` | Shared application state |
| `src/lib/` | Game logic, local storage and backend communication |
| `src/types/` | TypeScript types used throughout the application |
| `src/constants/` | Shared colours, typography and difficulty configurations |
| `src/schemas/` | Authentication form validation schemas |
| `supabase/migrations/` | Database structure, functions and permissions |
| `supabase/functions/` | Backend Edge Functions |
| `design/` | Mockups and branding assets |
| `docs/` | Project planning, design and development documentation |

Separating these responsibilities makes the application easier to maintain. Changes to the appearance of the board, for example, do not necessarily require changes to the Minesweeper engine.

## 3. Technologies and Dependencies

| Technology | Purpose |
|---|---|
| React Native | Mobile application development |
| Expo | Development environment and platform support |
| TypeScript | Type safety and application logic |
| Expo Router | File-based navigation |
| React Native StyleSheet | Component and screen styling |
| Expo Vector Icons | Application icons |
| Pressable | Tapping and holding gameplay controls |
| ScrollView | Scrollable screens and larger game boards |
| FlatList | Displaying game history |
| AsyncStorage | Saved games, statistics, preferences and authentication sessions |
| React Hook Form | Managing authentication forms |
| Zod | Form validation |
| Supabase Auth | Account registration and authentication |
| Supabase PostgreSQL | Player profiles, competitive rankings and coaching usage |
| Supabase Edge Functions | Processing AI requests on the backend |
| OpenAI API | AI Coaching and completed-game feedback |

The installed dependency versions are available in `package.json` and `package-lock.json`.

## 4. Navigation and Mobile Controls

MindSweeper uses five main tabs:

| Tab | Purpose |
|---|---|
| Play | Access Practice and Ranked Mode |
| Statistics | View Practice statistics, winning times and game history |
| Coaching | Learn Minesweeper strategies and communicate with the AI coach |
| Leaderboard | View Omniscient players and personal global position |
| Profile | Manage account access and gameplay settings |

Expo Router handles both tab and stack navigation. Gameplay, authentication, Settings, Game History and Game Details are accessed through separate screens.

The bottom navigation is hidden during gameplay to provide more space for the board.

Guests can play Practice Mode, access local statistics, change their gameplay settings and view the public leaderboard. Signing in unlocks Ranked Mode and AI Coaching once the player has a completed profile.

### Gameplay Controls

Minesweeper was originally designed around mouse input, so the controls needed to be adapted for mobile devices.

Players can choose between two flagging methods:

- **Long Press:** Tap a square to reveal it or hold it to place a flag.
- **Flag Mode:** Switch between revealing squares and placing flags using a dedicated control.

Chording also has two options:

- Tap a revealed number.
- Use a separate Chord button.

These preferences are saved locally and can be changed through Settings.

Game boards initially fit the available screen width. Players can zoom in, zoom out, fit the board to the screen and reposition it. Larger boards can also be scrolled.

This is particularly important for Expert difficulty, where displaying all 30 columns at once makes individual squares considerably smaller.

## 5. Minesweeper Game Engine

The Minesweeper engine is written in TypeScript and kept separate from the React Native components responsible for displaying the game. The engine handles the actual rules of Minesweeper, including generating the board, placing mines, calculating adjacent mine counts, revealing squares, flagging, chording and determining whether the player has won or lost.

When a player interacts with the board, the interface passes that action to the engine. The engine processes the action according to the game rules and returns an updated game state, which the interface then uses to display the board.

One of the main reasons for separating the game logic from the interface was to allow Practice and Ranked Mode to use the same engine. Rather than maintaining two separate implementations of Minesweeper, both modes follow the same rules while handling their own features, such as local game recovery in Practice and rating progression in Ranked.

### Difficulties

| Difficulty | Board Size | Mines |
|---|---|---:|
| Beginner | 9 × 9 | 10 |
| Intermediate | 16 × 16 | 40 |
| Expert | 16 × 30 | 99 |

Practice Mode supports all three difficulties. Ranked Mode uses Intermediate exclusively so that players compete under the same difficulty settings.

### Game Rules

- Mines are generated after the first reveal, ensuring that the selected square and its surrounding neighbours are safe.
- Revealing an empty square automatically reveals connected empty squares and their numbered boundaries.
- Players can flag hidden squares up to the total number of mines on the board.
- Flagged squares cannot be revealed until their flags are removed.
- Chording reveals surrounding unflagged squares when the number of adjacent flags matches the revealed number.
- Incorrect flags can cause a player to lose when chording.
- A game is won when every square that does not contain a mine has been revealed.
- Revealing a mine ends the game.

The timer begins on the first reveal and stops when the game ends. Completed games include the result, difficulty, duration, move count and final board.

Players can review their completed board without making additional moves.

More information about the game engine and mobile gameplay is available in [GameEngine.md](docs/phase-3/GameEngine.md) and [Gameplay.md](docs/phase-3/Gameplay.md).

## 6. Local Storage and Practice Mode

Practice Mode is designed to work without an account or internet connection.

Originally, I planned to use SQLite for game data and AsyncStorage for preferences. During development, I decided to use AsyncStorage for both because the application did not require complex relational queries for its local data.

The application stores:

- One unfinished Practice game.
- Lifetime Practice statistics.
- The latest 100 completed Practice games.
- Flagging and chording preferences.
- Authentication sessions.

### Saved Games

Players can manually pause their Practice game or leave the application and return later.

When the application moves into the background, the current Practice game automatically pauses. Its timer stops, and the board cannot receive gameplay input until the player resumes.

An unfinished game is saved with its board state, identifier, move count, elapsed time and Flag Mode state. Practice Context shares the saved game between screens and helps keep storage operations in order.

Starting another Practice game requires confirmation if doing so would replace an unfinished game.

### Statistics and Game History

The application keeps lifetime statistics for each difficulty, including:

- Games played.
- Victories and defeats.
- Win rate.
- Best winning time.
- Average winning time.

The most recent 100 completed Practice games retain their final boards, results, difficulty, move counts, completion dates and durations.

Lifetime statistics and recent game history are stored together. Removing an older game from the detailed history does not reduce the player's lifetime totals.

This keeps the amount of detailed data stored on the device manageable without losing the player's overall progress.

### Cloud Synchronization

Practice data currently remains on the device and is shared between guest and signed-in use. It does not synchronize between accounts or devices.

I originally planned to include cloud synchronization and the ability to import guest history after signing in. These features were deferred because they introduce additional challenges involving duplicate records, account separation and conflicting data between devices.

The current storage implementation is described in [Persistence.md](docs/phase-3/Persistence.md).

## 7. Authentication and Database

MindSweeper uses Supabase Auth for email and password authentication rather than implementing a separate authentication system.

Players can register, confirm their email address, sign in and sign out. Authentication sessions are stored locally so players do not have to sign in every time they reopen the application.

Account forms use React Hook Form and Zod to validate usernames, email addresses and passwords.

Usernames must contain between 3 and 20 characters and can include letters, numbers and underscores. The database also prevents duplicate usernames regardless of capitalization.

### Database Structure

Supabase PostgreSQL stores the application's online data.

| Table | Purpose |
|---|---|
| `profiles` | Player identifiers and unique usernames |
| `ranked_private.rankings` | Ranked Points, placement progress and demotion protection |
| `ranked_private.matches` | Ranked match identifiers, status and results |
| `coaching_usage` | Daily AI request usage for each player |

Practice games and statistics are not stored in the online database.

### Database Security

Row Level Security restricts which records players can access. Players can read and create their own profile but cannot directly modify their Ranked Points or coaching allowance.

Ranked operations are handled through database functions that validate the authenticated player and relevant match information before making changes.

The public leaderboard only returns the information needed to display competitive standings. Private account information, such as email addresses, is not included.

Authentication sessions are stored using AsyncStorage. While this provides persistent sessions, it is not encrypted storage.

Signing out clears the authentication session but does not delete locally stored Practice data.

Additional account management features, including password recovery, username changes, account deletion and Google Sign-In, were considered during the planning stage but were deferred to keep the project within a manageable scope. These features require additional authentication flows, account security considerations and testing. I chose to prioritize a reliable email-based authentication system that supports the application's core online features.

See [Authentication.md](docs/phase-3/Authentication.md) for more information.

## 8. Ranked Mode

Ranked Mode gives players a competitive way to track their performance and progress through different ranks.

Players must be signed in, have a completed profile and maintain an internet connection for the required Ranked operations.

Every Ranked match uses an Intermediate board with 40 mines.

### Placement Matches and Ranked Points

New players begin with 1,000 hidden Ranked Points (RP) and must complete ten placement matches before receiving their first visible rank.

| Match Type | Victory | Defeat or Forfeit |
|---|---:|---:|
| Placement | +40 RP | −40 RP |
| Regular | +20 RP | −20 RP |

Ranked Points are independent of Practice statistics and are not affected by game completion time.

The mobile application uses the same rank names as my related INTP302 project, but follows a simpler fixed-point ranking system.

### Rank Distribution

| Rank | Division III | Division II | Division I |
|---|---|---|---|
| Copper | Below 100 | 100–199 | 200–299 |
| Bronze | 300–399 | 400–499 | 500–599 |
| Silver | 600–699 | 700–799 | 800–899 |
| Gold | 900–999 | 1,000–1,099 | 1,100–1,199 |
| Platinum | 1,200–1,299 | 1,300–1,399 | 1,400–1,499 |
| Emerald | 1,500–1,599 | 1,600–1,699 | 1,700–1,799 |
| Diamond | 1,800–1,899 | 1,900–1,999 | 2,000–2,099 |
| Omniscient | 2,100 RP and above | — | — |

Division III is the lowest division within a rank, and Division I is the highest.

Negative RP is permitted and is displayed as Copper III. Omniscient does not contain divisions or an upper RP limit.

### Demotion Protection

Demotion protection gives players an opportunity to recover after falling below a major rank threshold.

For example, a player at Gold III with 900 RP who loses a match drops to 880 RP but temporarily retains Gold III.

If the player loses again without recovering, they are demoted to Silver I. If they return to the Gold threshold, their protection is restored.

Protection is stored separately from RP because the player's displayed rank may temporarily differ from the rank associated with their current points.

Demotion protection does not apply between divisions or when dropping out of Omniscient.

### Match Management

Players can only have one unfinished Ranked match at a time.

The backend creates a unique match identifier and rejects attempts to start another match while one is unfinished.

Ranked games can be paused during the current application session. Unlike Practice Mode, the board is hidden while a Ranked game is paused.

Resuming a match requires a connection so the application can check that the match is still active. If the application is closed entirely, the unfinished match must be forfeited before starting another game. Forfeiting counts as a defeat.

### Result Processing

Ranked Points are managed through Supabase rather than being calculated and updated by the mobile application. When a match ends, the application submits the result to the backend, where the appropriate RP changes are calculated and applied.

Each Ranked match has a unique identifier that allows the backend to determine whether its result has already been processed. This is particularly important when a player experiences connection issues, as retrying a request should not affect their rating more than once.

While this approach provides greater control over the ranking system, it still relies on the application to report match outcomes accurately. A more secure competitive environment would require server-side validation of individual gameplay actions, which is something I would like to explore in future development.

### Leaderboard

The public leaderboard displays up to 100 Omniscient players, ordered by RP. Players with equal RP are ordered by username.

Players who have completed their placements can also view their own global position, regardless of their current rank.

Dropping below 2,100 RP removes a player from the public Omniscient leaderboard.

The Ranked implementation is described in [Ranked.md](docs/phase-3/Ranked.md).

## 9. AI Coaching

The purpose of AI Coaching is to help players understand Minesweeper rather than simply tell them which squares to reveal.

The current application includes two AI-assisted features:

### AI Chatbot

Players can ask questions about Minesweeper mechanics, strategies and common patterns.

For example, a player might ask how a 1-2-1 pattern works or when it is appropriate to chord a revealed number.

The chatbot is intended to provide explanations that players can apply to future games.

### Completed Game Feedback

Players can view additional information about completed Practice games and request AI feedback.

The application calculates information from the final board locally. When AI feedback is requested, the backend receives the game difficulty, outcome, duration, move count and final-board statistics.

Because the application does not retain a complete move history, the AI cannot reliably identify the exact decision that caused a player to lose. Its feedback is limited to the information available from the completed game.

### API Communication

Rather than communicating with OpenAI directly from the mobile application, MindSweeper uses a Supabase Edge Function to process AI requests. I chose this approach to keep sensitive credentials, request validation and usage restrictions under the control of the backend.

When a player submits a question or requests feedback on a completed game, the application sends an authenticated request to the Edge Function. Before communicating with OpenAI, the backend verifies the player's identity, confirms that they have a completed profile, validates the submitted information and checks whether they have any remaining daily requests. It also checks for unfinished Ranked matches to prevent players from accessing AI assistance during competitive gameplay.

Once these conditions have been met, the backend reserves a request from the player's daily allowance and communicates with the OpenAI API. The response is then returned to the application and displayed to the player.

Keeping this process on the backend is important because mobile applications cannot securely store private API keys. If the OpenAI API key were included in the application, someone could potentially extract it and make unauthorized requests at my expense.

Managing usage through the backend also means that modifying the mobile application or its locally stored data will not allow a player to increase their daily allowance. Although this approach requires more backend development, it provides greater control over security, API usage and operating costs while keeping the mobile application focused on the user experience.

### Request Limits

Each account receives ten AI requests per day, resetting at midnight UTC.

Chatbot questions and completed-game feedback share the same allowance. Refreshing the allowance does not consume a request.

An AI request is reserved from the player's daily allowance before it is sent to OpenAI. This operation is handled atomically by the database to prevent multiple simultaneous requests from exceeding the player's daily limit.

If an error occurs after a request has been reserved, it still counts towards the daily allowance, even if the player does not receive a response. This is because a failed response does not necessarily mean that OpenAI failed to process the request, and the API may have already incurred a cost.

Although automatically refunding failed requests would provide a better user experience, it would require additional logic to distinguish between requests that were never processed and requests that were processed but failed to return a response. For the current implementation, I chose to prioritize predictable API usage, cost management and preventing abuse of the daily allowance.

Before processing an AI request, the backend checks if the player has an unfinished Ranked match. This helps prevent players from using AI Coaching during competitive games. However, this check only happens when an AI request is made, not continuously throughout the match.

Practice remains available if the AI service is unavailable or the daily allowance has been reached.

More information is available in [Coaching.md](docs/phase-3/Coaching.md).

## 10. Testing Approach

I tested MindSweeper throughout development, focusing on each feature individually before testing how it worked alongside the rest of the application. This made it easier to identify issues early and ensure that new features did not interfere with existing functionality.

Most testing was performed manually using an Android emulator, alongside TypeScript validation, dependency checks and independent checks of the game logic.

| Area | Testing Focus |
|---|---|
| Game Engine | Board generation, mine placement and gameplay rules |
| Gameplay | Touch controls, flagging, chording and zooming |
| Local Storage | Saving, restoring and replacing games |
| Offline Functionality | Playing and accessing local data without internet |
| Statistics | Accuracy of statistics, filters and game history |
| Authentication | Form validation, account access and session persistence |
| Ranked Mode | Placements, RP calculations, demotions and forfeits |
| Leaderboard | Player eligibility and ranking accuracy |
| AI Coaching | Responses, daily request limits and error handling |
| User Interface | Navigation, layout consistency and usability |

I also revisited previously tested features after making significant changes to ensure they continued to work as expected.

The project relies primarily on manual testing and independent logic checks rather than a dedicated automated testing framework. Android was the primary development and testing platform, and iOS remains untested.

A more detailed breakdown of the testing process, results and known limitations is available in [Testing.md](docs/phase-3/Testing.md).

## 11. Development Priorities and Scope

My original plans for MindSweeper were more ambitious than what was realistically necessary for this course.

I wanted to include features such as advanced AI hints, cloud synchronization, detailed competitive statistics, customizable colours and a more advanced Ranked recovery system.

As development progressed, I decided to prioritize three areas:

1. A complete and reliable Minesweeper game with offline functionality.
2. A competitive system with accounts, rankings and leaderboards.
3. AI Coaching that helps players improve their understanding of the game.

Completing these features was more valuable than partially implementing a larger number of features.

The original Phase 2 mockups and planning documents remain in the repository. Significant differences between those plans and the current application are explained in [ScopeChanges.md](docs/phase-3/ScopeChanges.md).

## 12. Main Architecture Decisions

### 12.1 React Native and Expo

I chose React Native and Expo because they provide a shared development environment for Android and iOS without requiring separate native implementations. This allows the majority of the application's logic, components and styling to be reused across both platforms.

These technologies also align with what we covered throughout CPRG303, allowing me to build on familiar concepts while exploring more advanced mobile development challenges.

Although sharing a codebase reduces development and maintenance effort, differences in platform behaviour, navigation and touch interactions still require independent testing.

### 12.2 Tab and Stack Navigation

I structured the application's navigation around five main tabs to give players consistent access to its primary features without navigating through unnecessary screens.

Stack navigation is used for more focused interactions, such as gameplay, authentication, settings and reviewing completed games. Separating these screens from the main tab navigation creates a clearer hierarchy and allows gameplay to occupy more of the available screen space.

This structure also makes it easier to expand individual sections of the application without significantly changing the overall navigation experience.

### 12.3 Separate Game Logic

I structured the application so that the Minesweeper engine handles the rules of the game independently of the React Native interface. The engine is responsible for operations such as mine placement, revealing squares, flagging, chording and determining game outcomes, while the interface is responsible for displaying the board and handling player interactions.

When a player interacts with the board, the action is processed by the game logic, and the interface reflects the resulting changes to the game state.

This structure allows Practice and Ranked Mode to reuse the same underlying gameplay rules while independently managing features such as local saves, statistics and competitive ranking progression.

Sharing the game engine reduces code duplication and means that improvements or bug fixes to the core gameplay can benefit both modes. It also allows the game rules to be tested without relying on the mobile interface. The main consideration with this approach is ensuring that changes to the game state are consistently reflected in what the player sees on their screen.

### 12.4 Mobile Board Controls

One of the challenges of adapting Minesweeper to mobile devices is maintaining precise controls within a limited screen size. This becomes particularly noticeable on Expert difficulty, where the board contains 30 columns.

I implemented adjustable zoom levels, scrolling and customizable flagging and chording controls to accommodate different board sizes and player preferences.

I chose to use existing React Native components for zooming and scrolling to provide reliable board controls without introducing unnecessary complexity.

I also considered implementing pinch-to-zoom, but since I do not have access to a physical Android device, my ability to properly test multi-touch gestures is limited. Although the Android emulator supports simulated gestures, it is difficult to accurately evaluate how natural and responsive these interactions feel on a physical touchscreen.

Given that precision is particularly important in Minesweeper, where an accidental reveal can result in a loss, I decided to prioritize controls that I could confidently implement and test. Pinch-to-zoom remains a feature I would like to introduce once I have access to suitable testing hardware.

### 12.5 AsyncStorage Instead of SQLite

My original approach was to use SQLite for storing game history and AsyncStorage for gameplay preferences. However, after evaluating the application's actual storage requirements, I determined that a relational database was unnecessary for the current implementation.

The application primarily stores structured game objects, a limited collection of completed games, aggregate statistics and user preferences. These can be serialized as JSON and managed effectively through AsyncStorage.

This decision reduced the number of dependencies and simplified the persistence layer without sacrificing the required functionality. If the application eventually introduces more extensive game history, complex queries or advanced synchronization, a relational database may become a more appropriate solution.

### 12.6 Limited Detailed Game History

Retaining every completed game board indefinitely would result in unnecessary growth in local storage usage, particularly for players who regularly play Expert difficulty.

To address this, the application maintains lifetime statistics independently from its detailed game history. The most recent 100 completed boards remain available for individual review, while older results continue to contribute to the player's lifetime statistics.

This provides a balance between preserving meaningful player data and maintaining manageable storage requirements. The main trade-off is that individual boards can no longer be reviewed once they fall outside the retained history.

### 12.7 Supabase Authentication and Database

I chose Supabase because it provides authentication, PostgreSQL and access control within a single backend service. Having worked with Supabase throughout CPRG303, I felt comfortable building on what I had already learned in class.

Using Supabase Auth allowed me to avoid the complexity of developing my own authentication system while maintaining control over the application's database structure and business logic.

Row Level Security and restricted database functions were particularly valuable for protecting player data, competitive rankings and AI request limits from unauthorized access or modification.

Overall, Supabase was a practical choice that allowed me to apply concepts from the course while expanding my understanding of database security and backend development.

### 12.8 Fixed Ranked Points

For the current competitive system, I chose fixed Ranked Point changes rather than implementing a more complex performance-based rating algorithm.

A fixed-point system provides predictable progression, allowing players to understand exactly how victories, defeats and forfeits affect their rating. It also makes placement matches, rank thresholds and demotion protection easier to validate.

While this approach provides a suitable foundation for Ranked Mode, it does not account for differences in individual performance beyond the final match outcome.

In future development, I would like to explore a more comprehensive rating system that considers completion time, board completion and other gameplay metrics. I am also interested in exploring how these metrics could be used alongside server-side gameplay validation to help identify unusual playing patterns and potential AI-assisted cheating. As AI becomes more accessible, maintaining a fair competitive environment is something I believe will become increasingly important.

### 12.9 Backend-Controlled Rankings

Competitive ranking data is managed by the backend rather than being directly controlled by the mobile application.

When a Ranked match concludes, the application submits the match outcome to Supabase, where a database function validates the request, calculates the appropriate RP adjustment and updates the player's competitive records.

Each match has a unique identifier, allowing the backend to prevent duplicate result processing if a request is repeated due to connection issues or application errors.

Although this architecture protects ranking records from direct unauthorized modification, match outcomes are still reported by the client. A more comprehensive competitive system would require server-side gameplay validation to establish greater confidence in the legitimacy of submitted results.

### 12.10 AI Feedback and Game Analysis

One of my main considerations when designing AI Coaching was the accuracy of AI-generated explanations. AI can provide convincing answers without necessarily being correct, which is a concern in a game that relies heavily on logical deduction.

The current implementation provides the AI with statistics calculated directly from completed Practice boards. This gives the model reliable information to reference when generating feedback.

For a future live-hint system, I would like to use a deterministic Minesweeper solver to verify logical deductions before passing them to the AI. This would allow the AI to focus on explaining why a move is safe rather than being responsible for determining whether it is safe in the first place.

### 12.11 Server-Side AI Requests

I chose to process AI requests through a Supabase Edge Function rather than communicating directly with OpenAI from the mobile application.

This establishes a controlled point of access where authentication, request validation, competitive restrictions and daily usage limits can be enforced before an external API request is made.

Keeping the OpenAI API key on the backend also prevents it from being distributed with the application, reducing the risk of unauthorized usage and unexpected costs.

Although this introduces an additional layer of communication between the application and OpenAI, it provides greater control over security, resource consumption and how players interact with the coaching service.


## 13. Design Files and Development Workflow

MindSweeper is an individual project managed through GitHub.

The original 37 screen mockups are available in `design/mockups/`, while branding assets are stored in `design/assets/branding/`.

User flows, interface requirements and design standards are available in `docs/phase-2/`.

The [MindSweeper Kanban board](https://github.com/users/IanVanderkley/projects/1) was used to organize development tasks through the following stages:

- Backlog
- Ready
- In Progress
- In Review
- Done

GitHub Issues were used to define feature requirements, acceptance criteria and design references. Feature branches and pull requests were used to separate development work from the main branch.

Changes to the original plans were documented throughout development.

## 14. Additional Documentation

- [Phase 2 Interface Scope](docs/phase-2/InterfaceScope.md)
- [Phase 2 Design Standards](docs/phase-2/DesignStandards.md)
- [Phase 2 User Flows](docs/phase-2/UserFlows.md)
- [Phase 3 Scope Changes](docs/phase-3/ScopeChanges.md)
- [Testing](docs/phase-3/Testing.md)
- [AI Usage and Development Contributions](AI-USAGE.md)