/**
 * Learning resources mapped by category
 * Each category has 2-4 free/open resources with estimated time to close gap
 */

export const RESOURCES = {
  frontend: [
    { name: 'freeCodeCamp - Responsive Web Design', url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/', type: 'Course', estWeeks: '2-3', hrsPerWeek: 5 },
    { name: 'freeCodeCamp - JavaScript Algorithms', url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/', type: 'Course', estWeeks: '3-4', hrsPerWeek: 5 },
    { name: 'React Official Tutorial', url: 'https://react.dev/learn', type: 'Docs', estWeeks: '1-2', hrsPerWeek: 5 },
    { name: 'Web Dev Simplified (YouTube)', url: 'https://www.youtube.com/c/WebDevSimplified', type: 'YouTube', estWeeks: '1-2', hrsPerWeek: 3 },
  ],
  backend: [
    { name: 'Node.js Official Docs', url: 'https://nodejs.org/docs/latest/api/', type: 'Docs', estWeeks: '2-3', hrsPerWeek: 5 },
    { name: 'freeCodeCamp - Backend Development', url: 'https://www.freecodecamp.org/learn/back-end-development-and-apis/', type: 'Course', estWeeks: '4-6', hrsPerWeek: 5 },
    { name: 'Express.js Guide', url: 'https://expressjs.com/en/starter/installing.html', type: 'Docs', estWeeks: '1-2', hrsPerWeek: 5 },
    { name: 'Traversy Media - Node Crash Course', url: 'https://www.youtube.com/watch?v=fBNz5xF-Kx4', type: 'YouTube', estWeeks: '1', hrsPerWeek: 3 },
  ],
  databases: [
    { name: 'freeCodeCamp - Relational Database', url: 'https://www.freecodecamp.org/learn/relational-database/', type: 'Course', estWeeks: '3-4', hrsPerWeek: 5 },
    { name: 'SQLBolt - Interactive SQL', url: 'https://sqlbolt.com/', type: 'Tutorial', estWeeks: '1-2', hrsPerWeek: 3 },
    { name: 'PostgreSQL Tutorial', url: 'https://www.postgresqltutorial.com/', type: 'Docs', estWeeks: '2-3', hrsPerWeek: 5 },
    { name: 'GeeksforGeeks - SQL', url: 'https://www.geeksforgeeks.org/sql-tutorial/', type: 'Articles', estWeeks: '1-2', hrsPerWeek: 3 },
  ],
  git: [
    { name: 'freeCodeCamp - Version Control', url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/', type: 'Course', estWeeks: '1', hrsPerWeek: 3 },
    { name: 'Git Documentation', url: 'https://git-scm.com/doc', type: 'Docs', estWeeks: '1-2', hrsPerWeek: 3 },
    { name: 'Atlassian Git Tutorials', url: 'https://www.atlassian.com/git/tutorials', type: 'Tutorial', estWeeks: '1', hrsPerWeek: 3 },
  ],
  apis: [
    { name: 'REST API Tutorial', url: 'https://restfulapi.net/', type: 'Tutorial', estWeeks: '1-2', hrsPerWeek: 3 },
    { name: 'freeCodeCamp - APIs', url: 'https://www.freecodecamp.org/learn/back-end-development-and-apis/', type: 'Course', estWeeks: '2-3', hrsPerWeek: 5 },
    { name: 'MDN - Fetch API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API', type: 'Docs', estWeeks: '1', hrsPerWeek: 2 },
  ],
  algorithms: [
    { name: 'freeCodeCamp - Data Structures', url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/', type: 'Course', estWeeks: '4-6', hrsPerWeek: 5 },
    { name: 'GeeksforGeeks - DSA', url: 'https://www.geeksforgeeks.org/data-structures/', type: 'Articles', estWeeks: '2-4', hrsPerWeek: 5 },
    { name: 'LeetCode (Easy problems)', url: 'https://leetcode.com/problemset/?difficulty=EASY', type: 'Practice', estWeeks: '2-4', hrsPerWeek: 5 },
  ],
  sql: [
    { name: 'SQLBolt', url: 'https://sqlbolt.com/', type: 'Tutorial', estWeeks: '1-2', hrsPerWeek: 3 },
    { name: 'Mode Analytics SQL Tutorial', url: 'https://mode.com/sql-tutorial/', type: 'Tutorial', estWeeks: '2-3', hrsPerWeek: 5 },
    { name: 'Coursera - SQL for Data Science', url: 'https://www.coursera.org/learn/sql-for-data-science', type: 'Course', estWeeks: '2-3', hrsPerWeek: 5 },
  ],
  excel: [
    { name: 'Microsoft Excel Help', url: 'https://support.microsoft.com/en-us/excel', type: 'Docs', estWeeks: '1-2', hrsPerWeek: 3 },
    { name: 'Coursera - Excel Skills', url: 'https://www.coursera.org/learn/excel-basics-data-analysis-ibm', type: 'Course', estWeeks: '2-3', hrsPerWeek: 5 },
    { name: 'Chandoo - Excel Tips', url: 'https://chandoo.org/', type: 'Blog', estWeeks: '2', hrsPerWeek: 3 },
  ],
  statistics: [
    { name: 'Khan Academy - Statistics', url: 'https://www.khanacademy.org/math/statistics-probability', type: 'Course', estWeeks: '3-4', hrsPerWeek: 5 },
    { name: 'StatQuest (YouTube)', url: 'https://www.youtube.com/c/joshstarmer', type: 'YouTube', estWeeks: '2-3', hrsPerWeek: 3 },
    { name: 'edX - Probability and Statistics', url: 'https://www.edx.org/learn/statistics', type: 'Course', estWeeks: '4-6', hrsPerWeek: 5 },
  ],
  visualization: [
    { name: 'Tableau Public (free)', url: 'https://www.tableau.com/products/public', type: 'Tool', estWeeks: '2-3', hrsPerWeek: 5 },
    { name: 'Storytelling with Data', url: 'https://www.storytellingwithdata.com/blog', type: 'Blog', estWeeks: '1-2', hrsPerWeek: 3 },
    { name: 'Coursera - Data Visualization', url: 'https://www.coursera.org/learn/data-visualization', type: 'Course', estWeeks: '3-4', hrsPerWeek: 5 },
  ],
  python: [
    { name: 'freeCodeCamp - Python', url: 'https://www.freecodecamp.org/learn/scientific-computing-with-python/', type: 'Course', estWeeks: '3-4', hrsPerWeek: 5 },
    { name: 'Python.org Tutorial', url: 'https://docs.python.org/3/tutorial/', type: 'Docs', estWeeks: '2-3', hrsPerWeek: 5 },
    { name: 'Corey Schafer Python (YouTube)', url: 'https://www.youtube.com/playlist?list=PL-osiE80TeTt2d9bfVyTiXJA-UTHn6WwU', type: 'YouTube', estWeeks: '2-3', hrsPerWeek: 5 },
  ],
  'product-strategy': [
    { name: 'Coursera - Digital Product Management', url: 'https://www.coursera.org/learn/uva-darden-digital-product-management', type: 'Course', estWeeks: '4-6', hrsPerWeek: 5 },
    { name: 'Product School (YouTube)', url: 'https://www.youtube.com/c/ProductSchool', type: 'YouTube', estWeeks: '2-3', hrsPerWeek: 3 },
    { name: 'Lenny\'s Newsletter', url: 'https://www.lennysnewsletter.com/', type: 'Newsletter', estWeeks: '2-4', hrsPerWeek: 2 },
  ],
  'user-research': [
    { name: 'Nielsen Norman Group', url: 'https://www.nngroup.com/articles/', type: 'Articles', estWeeks: '2-3', hrsPerWeek: 3 },
    { name: 'Coursera - User Research', url: 'https://www.coursera.org/learn/user-research', type: 'Course', estWeeks: '3-4', hrsPerWeek: 5 },
    { name: 'dscout Research Blog', url: 'https://www.dscout.com/people-nerds', type: 'Blog', estWeeks: '2', hrsPerWeek: 2 },
  ],
  prioritization: [
    { name: 'Product Prioritization (Atlassian)', url: 'https://www.atlassian.com/agile/product-management/prioritization', type: 'Articles', estWeeks: '1-2', hrsPerWeek: 3 },
    { name: 'Reforge - Prioritization', url: 'https://www.reforge.com/', type: 'Course', estWeeks: '2-3', hrsPerWeek: 5 },
    { name: 'Intercom - Product Prioritization', url: 'https://www.intercom.com/blog/product-prioritization/', type: 'Articles', estWeeks: '1', hrsPerWeek: 2 },
  ],
  roadmapping: [
    { name: 'Product Roadmaps (Product Plan)', url: 'https://www.productplan.com/learn/product-roadmap/', type: 'Guide', estWeeks: '1-2', hrsPerWeek: 3 },
    { name: 'Aha! Roadmapping Guide', url: 'https://www.aha.io/roadmapping/guide', type: 'Guide', estWeeks: '2', hrsPerWeek: 3 },
  ],
  metrics: [
    { name: 'Amplitude - Product Analytics', url: 'https://amplitude.com/blog', type: 'Blog', estWeeks: '2-3', hrsPerWeek: 3 },
    { name: 'Coursera - Marketing Analytics', url: 'https://www.coursera.org/learn/analytics-metrics', type: 'Course', estWeeks: '3-4', hrsPerWeek: 5 },
    { name: 'North Star Playbook', url: 'https://www.producttalk.org/north-star-playbook/', type: 'Guide', estWeeks: '1-2', hrsPerWeek: 3 },
  ],
  'design-principles': [
    { name: 'Laws of UX', url: 'https://lawsofux.com/', type: 'Resource', estWeeks: '1-2', hrsPerWeek: 3 },
    { name: 'Refactoring UI', url: 'https://www.refactoringui.com/', type: 'Book/Course', estWeeks: '2-3', hrsPerWeek: 5 },
    { name: 'Nielsen Norman Group', url: 'https://www.nngroup.com/articles/ten-usability-heuristics/', type: 'Articles', estWeeks: '1-2', hrsPerWeek: 3 },
  ],
  wireframing: [
    { name: 'Figma - Wireframing', url: 'https://www.figma.com/resources/learn-design/wireframe/', type: 'Tutorial', estWeeks: '1-2', hrsPerWeek: 5 },
    { name: 'Balsamiq - Wireframing Guide', url: 'https://balsamiq.com/learn/articles/what-are-wireframes/', type: 'Guide', estWeeks: '1', hrsPerWeek: 3 },
  ],
  usability: [
    { name: 'Nielsen Norman Group', url: 'https://www.nngroup.com/articles/how-to-conduct-a-heuristic-evaluation/', type: 'Articles', estWeeks: '2-3', hrsPerWeek: 3 },
    { name: 'Coursera - UX Research', url: 'https://www.coursera.org/learn/ux-research', type: 'Course', estWeeks: '4-5', hrsPerWeek: 5 },
    { name: 'Usability.gov', url: 'https://www.usability.gov/', type: 'Resource', estWeeks: '2-3', hrsPerWeek: 3 },
  ],
  figma: [
    { name: 'Figma Learn', url: 'https://www.figma.com/resources/learn-design/', type: 'Tutorial', estWeeks: '2-3', hrsPerWeek: 5 },
    { name: 'Figma YouTube Channel', url: 'https://www.youtube.com/c/Figmadesign', type: 'YouTube', estWeeks: '1-2', hrsPerWeek: 3 },
    { name: 'DesignCourse - Figma Tutorial', url: 'https://www.youtube.com/results?search_query=figma+tutorial', type: 'YouTube', estWeeks: '2', hrsPerWeek: 5 },
  ],
  accessibility: [
    { name: 'WCAG Guidelines', url: 'https://www.w3.org/WAI/WCAG21/quickref/', type: 'Docs', estWeeks: '2-3', hrsPerWeek: 3 },
    { name: 'freeCodeCamp - Accessibility', url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/', type: 'Course', estWeeks: '1-2', hrsPerWeek: 5 },
    { name: 'A11y Project', url: 'https://www.a11yproject.com/', type: 'Resource', estWeeks: '1-2', hrsPerWeek: 3 },
  ],
  pandas: [
    { name: 'Pandas Documentation', url: 'https://pandas.pydata.org/docs/user_guide/index.html', type: 'Docs', estWeeks: '3-4', hrsPerWeek: 5 },
    { name: 'Kaggle - Pandas', url: 'https://www.kaggle.com/learn/pandas', type: 'Course', estWeeks: '2-3', hrsPerWeek: 5 },
    { name: 'DataCamp - Pandas (free tier)', url: 'https://www.datacamp.com/courses/pandas-foundations', type: 'Course', estWeeks: '2-3', hrsPerWeek: 5 },
  ],
  'ml-basics': [
    { name: 'Coursera - Machine Learning (Andrew Ng)', url: 'https://www.coursera.org/learn/machine-learning', type: 'Course', estWeeks: '8-12', hrsPerWeek: 5 },
    { name: 'scikit-learn Documentation', url: 'https://scikit-learn.org/stable/user_guide.html', type: 'Docs', estWeeks: '2-4', hrsPerWeek: 5 },
    { name: 'StatQuest ML (YouTube)', url: 'https://www.youtube.com/playlist?list=PLblh5JKOoLUICTaGLRoHQDuF_7q2GfuJF', type: 'YouTube', estWeeks: '2-3', hrsPerWeek: 3 },
    { name: 'Kaggle Learn', url: 'https://www.kaggle.com/learn/intro-to-machine-learning', type: 'Course', estWeeks: '1-2', hrsPerWeek: 5 },
  ],
};
