# Authentication

## Supabase setup

MindSweeper has its own Supabase project, separate from the INTP302 project. The client uses the project's URL and publishable key from `.env.local`. The `.env.example` file shows the two variables needed to run the online features. The publishable key is meant for client use; secret keys and database passwords do not belong in the app.

## Auth Context

The authentication setup follows the same Context pattern as Practice and the Week 12 authentication assignment. Supabase stores native login sessions using AsyncStorage. `AuthProvider` loads the saved session, listens for auth changes and makes sign-in, sign-up and sign-out functions available through `useAuth()`.

Practice does not need an account, so the root layout does not redirect guests to a login page. Missing Supabase configuration leaves local features available. Token refresh follows the app's foreground state on native devices, using the Supabase React Native guide.

The five Android foundation checks passed. Practice, history, statistics and Settings still work without an account.

## Course references

- Week 12 Presentation, slides 6 and 8: environment variables, client setup and session storage.
- Week 12 Presentation, slides 9–11 and 16–18: Context, auth events, saved sessions and user information.
- Week 12 Presentation, slide 12: route protection adapted for guest Practice.
- [CPRG303 authentication assignment](https://github.com/IanVanderkley/CPRG303-Supabase-Auth): existing client and AuthContext patterns.
- [Supabase React Native quickstart](https://supabase.com/docs/guides/auth/quickstarts/react-native): publishable key and foreground token refresh.

## Account forms

The sign-in and registration screens use React Hook Form, Zod and Controller, like the Week 8 forms and Week 12 auth examples. The fields follow the Phase 2 mockups and use a shared AuthField component. The sign-up schema checks username format and password requirements, and refine checks that both passwords match. Supabase handles email and password authentication. When sign-up returns no session, the app shows the Check Email screen.

The username from registration is saved in Auth metadata as a suggestion for the profile form. It is not used for permissions. Local Practice data stays on this device. Email confirmation uses the link from Supabase. Password recovery is deferred.

- Forms Validation, slides 8, 10–11, 13 and 15: schemas, useForm, Controller and inline errors.
- Week 12 Presentation, slides 13, 15 and 17–18: account forms, matching passwords, sign-out and user display.
- [Previous auth assignment](https://github.com/IanVanderkley/CPRG303-Supabase-Auth): form and confirmation-screen patterns.

All 17 Android account form checks passed, including email confirmation, sign-in, sign-out and session restoration. The five foundation checks also passed (22/22 before adding profiles).

## Player profiles

After signing in, a player confirms their username in Profile. The form starts with the name they requested at registration. I chose to create the profile after email confirmation instead of adding a database trigger to the signup process. This also lets existing accounts choose a name. If someone else already has that name, the player can choose another one without creating a new account.

The profiles table uses the Auth user ID as its primary key and a foreign key to auth.users. A check constraint limits usernames to 3–20 letters, numbers or underscores. A unique index on lower(username) prevents duplicate names regardless of capitalization. The database is the source of truth for player names.

RLS lets authenticated players read and create their own profile. Guest access, updates and deletes are not granted. A username change feature and public leaderboard access are not included yet. Email stays in Supabase Auth, not the profiles table. Practice and its local history are still device-local and do not require a profile.

The schema was applied to MindSweeper-Mobile as migration 20261202232803_create_player_profiles. The matching SQL is in supabase/migrations; it is already applied to this project, so it should not be run again manually. The database permissions and unique index were checked after migration. All five Android profile checks passed, including saving the username, restarting the app and returning to guest Practice.

- Week 13 Presentation, slides 4, 7–11: constraints, foreign keys and RLS.
- Week 13 Presentation, slides 13, 15–16: queries, maybeSingle and separate database functions.
- [Sign-up form assignment](https://github.com/IanVanderkley/Sign-Up-Form-with-validation): validated input, reusable fields and field-level errors.
- [Supabase RLS guide](https://supabase.com/docs/guides/database/postgres/row-level-security): explicit grants and ownership policies.

## Current scope and testing

I decided to leave password recovery and custom SMTP out of the MVP so I can focus on Ranked and Coaching. Supabase's built-in email service has limited recipients and delivery rates, so I will provide a confirmed demo account for grading separately from the repository. Google sign-in, username changes, account deletion and cross-device Practice sync are also deferred.

- Authentication foundation: 5/5 passed.
- Sign-in and registration: 17/17 passed.
- Player profiles: 5/5 passed.
- Total Batch 3E Android checks: 27/27 passed.

The profile migration was checked for RLS, grants and the unique index. Testing duplicate usernames through two separate accounts and testing on iOS are still outstanding. The Supabase security advisor also flagged its automatic RLS event-trigger function and disabled leaked-password protection; these project-level warnings still need review. Native auth sessions are stored in AsyncStorage, as in the Week 12 example, rather than encrypted storage. The existing Expo dependency audit warnings remain unchanged.

Ranked and AI Coaching now require an account and a completed player profile. Practice, history and settings are still shared on the device, not synced to a player's account.
