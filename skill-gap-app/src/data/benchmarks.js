/**
 * Industry benchmarks for entry-level roles (minimum % to be considered "meeting" the skill)
 * Scores below benchmark = skill gap
 */

export const BENCHMARKS = {
  fullstack: {
    frontend: 70,
    backend: 70,
    databases: 65,
    git: 70,
    apis: 70,
    algorithms: 60,
  },
  'data-analyst': {
    sql: 75,
    excel: 70,
    statistics: 70,
    visualization: 70,
    python: 65,
  },
  'product-manager': {
    'product-strategy': 70,
    'user-research': 70,
    prioritization: 70,
    roadmapping: 65,
    metrics: 70,
  },
  'ui-ux': {
    'design-principles': 70,
    wireframing: 70,
    usability: 75,
    figma: 70,
    accessibility: 65,
  },
  'python-data-scientist': {
    python: 75,
    pandas: 75,
    'ml-basics': 70,
    statistics: 75,
    visualization: 70,
  },
};

export const CATEGORY_LABELS = {
  frontend: 'Frontend (HTML/CSS/JS/React)',
  backend: 'Backend (Node.js/APIs)',
  databases: 'Databases (SQL)',
  git: 'Git & Version Control',
  apis: 'APIs & Integration',
  algorithms: 'Algorithms & Data Structures',
  sql: 'SQL',
  excel: 'Excel & Spreadsheets',
  statistics: 'Statistics',
  visualization: 'Data Visualization',
  python: 'Python',
  'product-strategy': 'Product Strategy',
  'user-research': 'User Research',
  prioritization: 'Prioritization',
  roadmapping: 'Roadmapping',
  metrics: 'Product Metrics',
  'design-principles': 'Design Principles',
  wireframing: 'Wireframing & Prototyping',
  usability: 'Usability',
  figma: 'Figma',
  accessibility: 'Accessibility',
  pandas: 'Pandas',
  'ml-basics': 'Machine Learning Basics',
};
