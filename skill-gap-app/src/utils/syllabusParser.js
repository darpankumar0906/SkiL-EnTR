/**
 * Parse syllabus text into semester-by-semester structure
 * Supports: Semester 1, Year 1, First Semester, I Semester, etc.
 */
const SEMESTER_PATTERNS = [
  /semester\s*[i1]\b|\b(i|1)(?:st)?\s*semester\b|first\s*semester/gi,
  /semester\s*[ii2]\b|\b(ii|2)(?:nd)?\s*semester\b|second\s*semester/gi,
  /semester\s*[iii3]\b|\b(iii|3)(?:rd)?\s*semester\b|third\s*semester/gi,
  /semester\s*[iv4]\b|\b(iv|4)(?:th)?\s*semester\b|fourth\s*semester/gi,
  /semester\s*[v5]\b|\b(v|5)(?:th)?\s*semester\b|fifth\s*semester/gi,
  /semester\s*[vi6]\b|\b(vi|6)(?:th)?\s*semester\b|sixth\s*semester/gi,
  /year\s*1\b|first\s*year/gi,
  /year\s*2\b|second\s*year/gi,
  /year\s*3\b|third\s*year/gi,
  /year\s*4\b|fourth\s*year/gi,
];

// Map course keywords to our skill categories for resource recommendations
export const COURSE_TO_CATEGORY = {
  programming: ['frontend', 'algorithms'],
  python: ['python'],
  java: ['frontend', 'algorithms'],
  javascript: ['frontend'],
  html: ['frontend'],
  css: ['frontend'],
  react: ['frontend'],
  'data structure': ['algorithms'],
  algorithms: ['algorithms'],
  database: ['databases'],
  sql: ['sql', 'databases'],
  git: ['git'],
  api: ['apis'],
  backend: ['backend'],
  node: ['backend'],
  statistics: ['statistics'],
  excel: ['excel'],
  visualization: ['visualization'],
  pandas: ['pandas'],
  'machine learning': ['ml-basics'],
  ml: ['ml-basics'],
};

export function parseSyllabus(text) {
  if (!text || typeof text !== 'string') return { semesters: [], rawText: '' };

  const rawText = text.trim();
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const semesters = [];
  let currentSemester = null;
  let currentCourses = [];

  const flushSemester = (title) => {
    if (currentSemester && (currentCourses.length > 0 || currentSemester.raw)) {
      semesters.push({
        title: currentSemester.title,
        courses: currentCourses.filter((c) => c.length > 2),
      });
    }
    currentSemester = title ? { title } : null;
    currentCourses = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lower = line.toLowerCase();

    // Check for semester header
    let semMatch = null;
    if (/semester\s*[i1]\b|first\s*semester|year\s*1\b/i.test(lower)) semMatch = 'Semester 1';
    else if (/semester\s*[ii2]\b|second\s*semester|year\s*2\b/i.test(lower)) semMatch = 'Semester 2';
    else if (/semester\s*[iii3]\b|third\s*semester|year\s*3\b/i.test(lower)) semMatch = 'Semester 3';
    else if (/semester\s*[iv4]\b|fourth\s*semester|year\s*4\b/i.test(lower)) semMatch = 'Semester 4';
    else if (/semester\s*[v5]\b|fifth\s*semester/i.test(lower)) semMatch = 'Semester 5';
    else if (/semester\s*[vi6]\b|sixth\s*semester/i.test(lower)) semMatch = 'Semester 6';

    if (semMatch) {
      flushSemester(semMatch);
      currentSemester = { title: semMatch };
      continue;
    }

    // Course-like line: has code (CS101, CSE-101) or "Introduction to", numbered list, etc.
    const looksLikeCourse =
      /^[a-z]{2,4}[\s-]?\d{3}/i.test(line) ||
      /^(introduction|fundamentals|principles)\s+to/i.test(lower) ||
      /^(data structures?|programming|database|web|software)/i.test(lower) ||
      /^[\d]+[.)]\s+.+/.test(line);

    if (currentSemester && looksLikeCourse && line.length > 5) {
      // Extract course name (remove leading numbers/codes)
      const cleaned = line.replace(/^[\d.)\s]+/, '').replace(/^[A-Z]{2,4}[\s-]?\d{3}[\s:-]+/i, '').trim();
      if (cleaned) currentCourses.push(cleaned);
    } else if (currentSemester && line.length > 10 && !/^\d+$/.test(line)) {
      // Might be course description or sub-topic
      if (!looksLikeCourse && !line.endsWith(':') && currentCourses.length > 0) {
        // Could be module/topic - add as sub-item or skip
      } else if (line.length < 100 && /^[A-Z]|[a-z].*[a-z]/.test(line)) {
        currentCourses.push(line);
      }
    }
  }

  flushSemester();

  // If no semesters found, try to group by empty-line breaks
  if (semesters.length === 0 && lines.length > 0) {
    const chunks = [];
    let chunk = [];
    for (const line of lines) {
      if (line.length < 3) {
        if (chunk.length) chunks.push(chunk);
        chunk = [];
      } else {
        chunk.push(line);
      }
    }
    if (chunk.length) chunks.push(chunk);

    chunks.forEach((c, i) => {
      if (c.length > 0) {
        semesters.push({
          title: `Semester ${i + 1}`,
          courses: c.filter((l) => l.length > 5),
        });
      }
    });
  }

  return { semesters, rawText };
}

export function getCategoriesForCourse(courseName) {
  const lower = courseName.toLowerCase();
  const categories = new Set();
  for (const [keyword, cats] of Object.entries(COURSE_TO_CATEGORY)) {
    if (lower.includes(keyword)) {
      cats.forEach((c) => categories.add(c));
    }
  }
  return [...categories];
}
