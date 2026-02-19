/**
 * Parse resume or LinkedIn profile text to extract skills and pre-fill self-ratings.
 * Maps extracted skills to our category system for tailored assessments.
 */

import { CATEGORY_LABELS } from '../data/benchmarks';

// Keyword (lowercase) -> [{ category, weight }] — weight affects self-rating (1-5)
const SKILL_KEYWORDS = {
  html: [['frontend', 1]], css: [['frontend', 1]], javascript: [['frontend', 1]], js: [['frontend', 1]],
  react: [['frontend', 2]], vue: [['frontend', 2]], angular: [['frontend', 2]], typescript: [['frontend', 2]],
  frontend: [['frontend', 1]], 'front-end': [['frontend', 1]], 'user interface': [['frontend', 1]],
  node: [['backend', 2]], 'node.js': [['backend', 2]], express: [['backend', 2]],
  python: [['python', 1]], django: [['backend', 2]], flask: [['backend', 2]], java: [['backend', 1]],
  spring: [['backend', 2]], sql: [['sql', 1], ['databases', 1]], database: [['databases', 1]],
  mongodb: [['databases', 2]], postgresql: [['databases', 2]], mysql: [['databases', 2]],
  api: [['apis', 1]], rest: [['apis', 2]], graphql: [['apis', 2]], microservices: [['apis', 2]],
  git: [['git', 1]], github: [['git', 1]], gitlab: [['git', 1]], 'version control': [['git', 1]],
  algorithms: [['algorithms', 2]], 'data structures': [['algorithms', 2]], 'problem solving': [['algorithms', 1]],
  excel: [['excel', 1]], vlookup: [['excel', 2]], 'pivot table': [['excel', 2]], spreadsheet: [['excel', 1]],
  statistics: [['statistics', 1]], statistical: [['statistics', 1]], pandas: [['pandas', 2]],
  numpy: [['python', 1]], visualization: [['visualization', 1]], tableau: [['visualization', 2]],
  'power bi': [['visualization', 2]], 'machine learning': [['ml-basics', 2]], 'data science': [['python', 1], ['pandas', 1], ['ml-basics', 1]],
  'product manager': [['product-strategy', 2]], 'product management': [['product-strategy', 1]],
  roadmap: [['roadmapping', 2]], mvp: [['product-strategy', 1]], 'user research': [['user-research', 2]],
  prioritization: [['prioritization', 1]], kpi: [['metrics', 2]], retention: [['metrics', 1]], conversion: [['metrics', 1]],
  ux: [['usability', 1], ['design-principles', 1]], 'user experience': [['usability', 1]],
  figma: [['figma', 2]], wireframe: [['wireframing', 2]], prototype: [['wireframing', 1]],
  accessibility: [['accessibility', 2]], wcag: [['accessibility', 1]], usability: [['usability', 1]],
  'years of experience': [['product-strategy', 0]], 'years experience': [['product-strategy', 0]],
};

const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS);

/** Parse resume/LinkedIn text and return self-ratings per category (1-5). */
export function parseResumeForSelfRatings(text) {
  if (!text || typeof text !== 'string') return {};
  const lower = text.toLowerCase();
  const scores = {};

  for (const [keyword, mappings] of Object.entries(SKILL_KEYWORDS)) {
    if (lower.includes(keyword)) {
      const count = (lower.match(new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')) || []).length;
      const strength = Math.min(3, count); // cap repeats at 3
      for (const [cat, weight] of mappings) {
        if (!scores[cat]) scores[cat] = 0;
        scores[cat] += (weight + strength) * 0.8;
      }
    }
  }

  // Convert to 1-5 scale, cap at 5
  const ratings = {};
  for (const cat of ALL_CATEGORIES) {
    const raw = scores[cat] ?? 0;
    const rating = raw === 0 ? 0 : Math.min(5, Math.max(1, Math.round(raw)));
    if (rating > 0) ratings[cat] = rating;
  }

  return ratings;
}
