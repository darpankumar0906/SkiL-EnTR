# AI-Powered Skill Gap Identifier

Demo-ready web app that identifies skill gaps via an adaptive assessment and generates a personalized learning roadmap.

## Quick Start

```bash
# Create project (already done if you have skill-gap-app)
npm create vite@latest skill-gap-app -- --template react
cd skill-gap-app

# Install dependencies
npm install
npm install tailwindcss @tailwindcss/vite chart.js react-chartjs-2 zustand

# Run dev server
npm run dev
```

Then open **http://localhost:5173**

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS
- **Charts**: Chart.js + react-chartjs-2 (radar & bar)
- **State**: Zustand
- **Data**: JSON/JS (questions, benchmarks, resources) — no backend

## Demo Flow

1. **Home** → Select target role (Full-Stack, Data Analyst, Product Manager, UI/UX, Python Data Scientist)
2. **Quiz** → Adaptive 15–25 question assessment (difficulty adjusts based on performance)
3. **Results** → Score breakdown, radar chart, gap analysis vs benchmarks
4. **Roadmap** → Prioritized learning plan with free resources and time estimates

## Architecture

```
src/
├── data/
│   ├── questions.js   # 200+ questions across 5 roles, by category & difficulty
│   ├── benchmarks.js  # Entry-level benchmarks per role/category
│   └── resources.js   # Free learning resources per category
├── store/
│   └── useQuizStore.js
├── utils/
│   └── adaptiveQuiz.js  # Next-question logic, scoring, gap analysis
├── components/
│   ├── Home.jsx
│   ├── AdaptiveQuiz.jsx
│   ├── Results.jsx
│   └── Roadmap.jsx
├── App.jsx
└── main.jsx
```

## Adaptive Logic

- Starts at **medium** difficulty
- **Correct** (2 in a row) → harder
- **Wrong** → easier
- 15–25 questions, then computes scores per category
- Gaps = categories below role benchmark
- Roadmap sorts gaps by gap size (weakest first) and suggests 2–4 resources each

## Dependencies

- react, react-dom
- tailwindcss, @tailwindcss/vite
- chart.js, react-chartjs-2
- zustand

## Build

```bash
npm run build
npm run preview  # preview production build
```
