# AI Coaching

## Scope

For the mobile version, I chose to keep coaching simple by implementing a Minesweeper question-and-answer screen and feedback based on completed Practice game statistics.

## Daily request limit

The `coaching_usage` table tracks how many AI requests each player has used throughout the day. Each player has one record per UTC date, with a primary key preventing duplicate records. When a new day begins, a new counter is created when needed, so there is no need for a scheduled reset.

Before sending a request to OpenAI, the backend calls the `coaching_claim_request` function to check and update the player's daily allowance in a single database operation. This prevents multiple simultaneous requests from exceeding the daily limit.

The function returns one of three results:

- `0–9`: The request was accepted, and this is the number of remaining requests.
- `-1`: The player has an unfinished Ranked match.
- `-2`: The player has reached their daily request limit.

Once a request has been accepted, it counts towards the daily allowance even if OpenAI fails to return a response. The check for an unfinished Ranked match takes place when the request is reserved rather than continuously throughout the request.

Row Level Security and database permissions prevent players from directly accessing or modifying their request counters. Only the backend can reserve requests.

The Edge Function verifies the player's access token to identify which account is making the request, rather than trusting a player ID provided by the application. A completed player profile is also required, which is enforced through a foreign key in the database.

## Verification

The database migration for tracking AI request limits was applied to the MindSweeper-Mobile Supabase project.

SQL tests were used to confirm that players could make ten requests, that an eleventh request was rejected and that the database accurately recorded the number of requests used. Testing also confirmed that players with an unfinished Ranked match could not reserve an AI request.

These tests were performed using the backend service role and rolled back afterwards, ensuring that no test requests permanently affected the database.

Additional permission checks confirmed that guests and signed-in players cannot call the request reservation function directly or modify their daily request allowance. This ensures that AI usage remains controlled by the backend.

## Chatbot implementation

The Coaching tab now uses an authenticated Edge Function to send questions to OpenAI. The function validates the session with Supabase Auth, checks the completed profile, and reserves an allowance before sending a question. It uses GPT-4.1 mini with a 450-token output limit, 600-character questions and up to six recent messages as context. The API key is stored as an Edge Function secret and is never exposed through an `EXPO_PUBLIC_` environment variable. The app retains only the last twenty messages in memory and clears them when the account changes. It does not store chats in Supabase. Basic tips remain available to guests. The status request reads the current UTC allowance without consuming it.

The Supabase Edge Function runs separately from the mobile application using Deno, so it is not included in the application's TypeScript checks.

The backend prevents players from requesting AI assistance if they have an unfinished Ranked match. However, this does not prevent players from using external AI tools or starting a Ranked match while an existing coaching request is being processed.

The daily request limit applies to individual accounts rather than the entire application. While this helps control individual usage, it does not guarantee a maximum overall API cost.

All nine chatbot tests passed, including two live AI requests and verification of the shared daily allowance. Further testing is needed to verify how the system handles multiple accounts and simultaneous requests.

## Completed Practice game feedback

The Game Details screen analyzes the saved final board to calculate the number of revealed safe squares and correctly and incorrectly placed flags. These calculations are performed locally and remain available without an account or internet connection. Since only the final board is saved, the application cannot determine the exact sequence of moves or identify the specific decisions that caused a loss.

Signed-in players can request AI feedback based on their game results, difficulty, completion time, move count and final-board statistics. Personal information, game identifiers and individual board coordinates are not included in the AI prompt.

Feedback is not saved and does not modify existing game history or statistics. It uses the same backend and daily request allowance as the chatbot, including the restriction on AI requests during unfinished Ranked matches.

All seven Android game feedback tests passed, including a live AI response and verification of the shared daily allowance. TypeScript validation also passed before the final integration changes.
