![CodeLens Banner](/public/banner.png)

[`CodeLens`](https://clens.vercel.app/)
# Ship quality at scale.
### Review smart. Merge fast. Ship better.


CodeLens brings instant insight to your codebase. Spot issues, track changes, and review with confidence. Because clean code isn't a luxury, it's a standard.

## The Problem

In today's ai generated messy code, Humans miss out reviewing them properly.. leading to vulnerable code that is pushed to production. CodeLens bridges this gap by providing:

- Proper Code analysis to identify potential bugs before they reach production
- Automated vulnerability scanning to keep your applications secure
- AI-powered code review suggestions that help developers learn and improve
- Time savings of up to 60% in the code review process

## Features

- **Smart Code Analysis**: Automatically detect code errors, anti-patterns, and potential bugs
- **Vulnerability Scanning**: Identify security issues before they become exploitable
- **AI-Powered Reviews**: Get intelligent suggestions to improve code quality

## Technologies

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- AI SDK (OpenAI-compatible provider, ai.marban.lol)

## Getting Started

### Prerequisites
- Node.js 20.x or higher
- npm or yarn or bun

### Installation

1. Clone this repository
   ```bash
   git clone https://github.com/rahuletto/codelens.git
   cd codelens
   ```

2. Install dependencies
   ```bash
   npm install
   # or
   yarn install
   # or
   bun install
   ```

3. Set up environment variables
    `.env`
   ```bash
   VITE_AI_MARBAN_API_KEY=""
   ```

4. Start the development server
   ```bash
   npm run dev
   # or
   yarn dev
   # or 
   bun dev
   ```

## Code Quality

Linting and formatting are handled by oxlint and oxfmt:

```bash
bun run lint          # check for lint errors
bun run lint:fix      # fix auto-fixable lint errors
bun run format        # format files with oxfmt
bun run format:check  # check formatting without writing files
```

## Usage Guide

1. **Upload Code**: Paste your code or upload a file
2. **Analyze**: Click the "Analyze" button to start the review process
3. **Review**: Examine the suggestions and metrics provided by CodeLens
4. **Implement**: Apply the recommended changes to improve your code

## Screenshots
![Home page](/public/homepage.png)
![Code Review Interface](/public/review.png)
![Vulnerability Interface](/public/review2.png)

### [Demo](https://youtu.be/GTuf863pShE)


## License
This project is licensed under the Apache 2.0 License - see the LICENSE file for details.
