/**
 * Parse job descriptions to extract role title and map to skill categories.
 * Used by the Custom Role Builder in Applicant Portal.
 */

// Keywords (lowercase) -> skill categories from our question bank
const KEYWORD_TO_CATEGORIES = {
  // Frontend / Web
  html: ['frontend'],
  css: ['frontend'],
  javascript: ['frontend'],
  js: ['frontend'],
  react: ['frontend'],
  vue: ['frontend'],
  angular: ['frontend'],
  typescript: ['frontend'],
  frontend: ['frontend'],
  'front-end': ['frontend'],
  'front end': ['frontend'],
  'user interface': ['frontend'],
  ui: ['frontend', 'design-principles'],
  web: ['frontend'],

  // Backend
  backend: ['backend'],
  'back-end': ['backend'],
  'back end': ['backend'],
  node: ['backend'],
  'node.js': ['backend'],
  express: ['backend'],
  python: ['python'],
  django: ['backend'],
  flask: ['backend'],
  java: ['frontend', 'algorithms'],
  spring: ['backend'],
  sql: ['sql', 'databases'],
  database: ['databases'],
  nosql: ['databases'],
  mongodb: ['databases'],
  postgresql: ['databases'],
  mysql: ['databases'],

  // APIs
  api: ['apis'],
  rest: ['apis'],
  graphql: ['apis'],
  microservices: ['apis', 'backend'],

  // Git
  git: ['git'],
  github: ['git'],
  gitlab: ['git'],
  'version control': ['git'],

  // Algorithms
  algorithms: ['algorithms'],
  'data structures': ['algorithms'],
  'data structure': ['algorithms'],
  'problem solving': ['algorithms'],

  // Data roles
  excel: ['excel'],
  spreadsheet: ['excel'],
  vlookup: ['excel'],
  'pivot table': ['excel'],
  statistics: ['statistics'],
  statistical: ['statistics'],
  pandas: ['pandas'],
  numpy: ['python'],
  visualization: ['visualization'],
  'data visualization': ['visualization'],
  tableau: ['visualization'],
  'power bi': ['visualization'],
  'machine learning': ['ml-basics'],
  'ml ': ['ml-basics'],
  ' ml ': ['ml-basics'],
  'data analyst': ['sql', 'excel', 'statistics', 'visualization', 'python'],
  analytics: ['statistics', 'visualization'],
  'data science': ['python', 'pandas', 'ml-basics', 'statistics'],

  // Product
  'product manager': ['product-strategy', 'prioritization', 'metrics'],
  'product management': ['product-strategy', 'roadmapping'],
  roadmap: ['roadmapping'],
  mvp: ['product-strategy'],
  'product-market fit': ['product-strategy'],
  'user research': ['user-research'],
  'user interview': ['user-research'],
  persona: ['user-research'],
  prioritization: ['prioritization'],
  rice: ['prioritization'],
  moscow: ['prioritization'],
  kpi: ['metrics'],
  dau: ['metrics'],
  retention: ['metrics'],
  conversion: ['metrics'],

  // Design
  ux: ['usability', 'design-principles'],
  'user experience': ['usability', 'design-principles'],
  figma: ['figma'],
  wireframe: ['wireframing'],
  prototype: ['wireframing'],
  'design system': ['design-principles'],
  accessibility: ['accessibility'],
  wcag: ['accessibility'],
  usability: ['usability'],
  heuristic: ['usability'],
};

// Job title patterns for extraction
const TITLE_PATTERNS = [
  /\b(senior|junior|entry-level|mid-level|lead|principal)\s+([\w\s-]+(?:developer|engineer|analyst|designer|manager|scientist))\b/i,
  /\b([\w\s-]+(?:developer|engineer|analyst|designer|manager|scientist))\b/i,
  /^([\w\s-]+(?:developer|engineer|analyst|designer|manager|scientist))$/im,
  /\bjob title\s*[:\-]\s*([^\n]+)/i,
  /\bposition\s*[:\-]\s*([^\n]+)/i,
  /\brole\s*[:\-]\s*([^\n]+)/i,
];

/** Extract role title from job description text. */
export function extractRoleTitle(text) {
  if (!text || typeof text !== 'string') return 'Custom Role';
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.length > 5);
  const full = text.toLowerCase();

  for (const pattern of TITLE_PATTERNS) {
    const m = text.match(pattern);
    if (m && m[1]) {
      const title = m[1].trim();
      if (title.length >= 5 && title.length <= 80) return title;
    }
  }

  // First non-empty line is often the title
  const firstLine = lines[0];
  if (firstLine && firstLine.length <= 60 && !/^[a-z]/.test(firstLine)) {
    return firstLine;
  }

  // Infer from common role mentions
  if (/\bfull-?stack|fullstack\b/i.test(full)) return 'Full-Stack Developer';
  if (/\bdata\s+analyst\b/i.test(full)) return 'Data Analyst';
  if (/\bproduct\s+manager\b/i.test(full)) return 'Product Manager';
  if (/\bui\/?ux|ux\s+designer|ui\s+designer\b/i.test(full)) return 'UI/UX Designer';
  if (/\bdata\s+scientist\b/i.test(full)) return 'Data Scientist';
  if (/\bfrontend|front-end\b/i.test(full)) return 'Frontend Developer';
  if (/\bbackend|back-end\b/i.test(full)) return 'Backend Developer';

  return 'Custom Role';
}

/** Extract skill categories from job description based on keyword matching. */
export function extractCategories(text) {
  if (!text || typeof text !== 'string') return [];
  const lower = text.toLowerCase();
  const categories = new Set();

  for (const [keyword, cats] of Object.entries(KEYWORD_TO_CATEGORIES)) {
    if (lower.includes(keyword)) {
      cats.forEach((c) => categories.add(c));
    }
  }

  return [...categories];
}

/** Parse job description: returns { roleName, categories }. */
export function parseJobDescription(text) {
  return {
    roleName: extractRoleTitle(text),
    categories: extractCategories(text),
  };
}
