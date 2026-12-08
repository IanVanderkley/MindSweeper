# AI Usage

Throughout the development of MindSweeper, I used ChatGPT to assist with debugging, troubleshooting, code review and development support. AI was used as both a development tool and a learning resource to help me more confidently apply concepts covered throughout CPRG303.

## UI Design and Branding

I used AI to help create and refine the UI mockups and branding assets for MindSweeper. I provided the application requirements and design preferences, then reviewed the generated files and requested changes until they aligned with my vision for the application.

## Documentation

I used AI to improve parts of my Phase 2 documentation, including formatting the design standards and refining the wording.

AI also assisted with improving the readability, organization and formatting of my Markdown documentation throughout the project.

## Game Engine and Application Development

I received assistance from AI when rebuilding the game engine using concepts discussed in class. When I encountered difficulties during development, I asked AI for guidance, suggestions and explanations to help me work through the problems.

AI assisted with improving code readability, refining code structure and enhancing comments to provide clearer explanations of the application's logic and implementation decisions.

When I encountered unfamiliar concepts or implementation difficulties, I used AI to explain potential solutions, provide examples and help me understand how those solutions could be applied within MindSweeper.

## Local Persistence

I used AI to help me understand and apply the concepts covered in the Local Storage PowerPoint presentation.

AI also assisted with optimizing local storage by helping me develop a compact board serialization method that represents each cell using four digits, reducing storage requirements while preserving completed game boards and lifetime statistics.

## Ranked Mode and Database Development

AI assisted with the design and implementation of the Ranked database architecture, including database transactions, row-level locking, partial unique indexes and RPC-based rating settlement to maintain data integrity, prevent duplicate RP adjustments and protect competitive records from unauthorized modification.

Several of the database techniques used in Ranked Mode extend beyond the examples covered in CPRG303. AI helped explain these concepts and how they could be applied to the application's requirements. Supporting technical documentation is included in [Ranked.md](docs/phase-3/Ranked.md).

## AI Coaching

I used AI to explore different approaches to implementing a chatbot within my application. AI recommended processing requests through a Supabase Edge Function rather than communicating directly with OpenAI from the mobile application.

I then used AI as a learning resource to help me understand how to implement this approach effectively.

## Testing and Validation

I used AI to help develop structured testing checklists that I could follow manually to identify issues and verify the application's functionality.

AI also assisted with creating and executing SQL tests to validate database functionality, including Ranked Point calculations, match settlement, leaderboard eligibility and access permissions. These tests were performed within transactions and rolled back afterwards to prevent permanent changes to existing player data.

## AI Prompt References

Some of the prompts used during the design process are saved in [`docs/aiPrompts/`](docs/aiPrompts/) for reference.

**Additional Context Regarding AI Usage**

MindSweeper shares its concept with my INTP302 project, which involved AI-generated code. After discussing this with my instructor, I continued with the same concept while focusing on adapting and optimizing the implementation for React Native and addressing the specific challenges of mobile application development.

During development, I used AI to help me understand how to modify and refine portions of the other applications code, some of its modifications were included in the following sections of the code:

- Minesweeper game logic and its integration with React Native components.
- Local storage functionality, including compact board serialization, asynchronous storage operations and saved-game recovery.
- React Native components, navigation and state management.
- Ranked database migrations and functions, particularly database transactions, row-level locking, partial unique indexes and rating settlement.
- Supabase Edge Function implementation, including AI request validation and daily usage limits.
- Independent game logic tests and SQL validation scripts.