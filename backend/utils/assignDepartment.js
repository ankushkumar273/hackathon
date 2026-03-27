/**
 * Automatically assigns a department based on keywords found
 * in the complaint title + description.
 *
 * Rules are evaluated in order — the first match wins.
 * Falls back to 'General' when nothing matches.
 */

const RULES = [
  {
    department: 'Water & Sewage',
    keywords: [
      'water', 'sewage', 'sewer', 'pipe', 'leak', 'flood', 'drain',
      'drainage', 'plumbing', 'burst', 'waterlog',
    ],
  },
  {
    department: 'Roads & Infrastructure',
    keywords: [
      'road', 'pothole', 'pavement', 'sidewalk', 'footpath', 'bridge',
      'highway', 'asphalt', 'crack', 'curb', 'traffic', 'signal',
      'sign', 'crosswalk', 'intersection',
    ],
  },
  {
    department: 'Sanitation & Waste',
    keywords: [
      'garbage', 'trash', 'waste', 'rubbish', 'litter', 'dump', 'dumping',
      'bin', 'collection', 'sanitation', 'smell', 'odor', 'overflow',
      'compost', 'recycle',
    ],
  },
  {
    department: 'Electricity & Utilities',
    keywords: [
      'electricity', 'electric', 'power', 'light', 'streetlight', 'outage',
      'blackout', 'wire', 'cable', 'transformer', 'voltage', 'spark',
    ],
  },
  {
    department: 'Parks & Environment',
    keywords: [
      'park', 'tree', 'garden', 'grass', 'playground', 'bench', 'green',
      'environment', 'pollution', 'illegal dump', 'wildlife', 'overgrown',
      'weed', 'forest',
    ],
  },
  {
    department: 'Noise Control',
    keywords: [
      'noise', 'loud', 'sound', 'music', 'construction noise', 'disturbance',
      'nuisance', 'horn', 'barking',
    ],
  },
  {
    department: 'Public Safety',
    keywords: [
      'safety', 'danger', 'hazard', 'fire', 'crime', 'theft', 'vandalism',
      'graffiti', 'broken glass', 'unsafe', 'accident', 'injury',
    ],
  },
  {
    department: 'Roads & Infrastructure',
    // second-pass catch for "street" which is ambiguous — only if nothing above matched
    keywords: ['street', 'puddle'],
  },
];

/**
 * @param {string} title
 * @param {string} description
 * @returns {{ department: string, matchedKeyword: string|null }}
 */
function assignDepartment(title = '', description = '') {
  // Combine and normalise to lowercase for matching
  const text = `${title} ${description}`.toLowerCase();

  for (const rule of RULES) {
    const hit = rule.keywords.find(kw => text.includes(kw));
    if (hit) {
      return { department: rule.department, matchedKeyword: hit };
    }
  }

  return { department: 'General', matchedKeyword: null };
}

module.exports = assignDepartment;
