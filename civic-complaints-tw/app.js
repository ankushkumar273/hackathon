// ── Shared utilities ──────────────────────────────────────────────

const STATUS = {
  pending:  { label: 'Pending',       tw: 'bg-amber-100 text-amber-800' },
  review:   { label: 'Under Review',  tw: 'bg-blue-100 text-blue-800'   },
  progress: { label: 'In Progress',   tw: 'bg-violet-100 text-violet-800'},
  resolved: { label: 'Resolved',      tw: 'bg-green-100 text-green-800' },
  rejected: { label: 'Rejected',      tw: 'bg-red-100 text-red-800'     },
};

const PRIORITY_COLOR = {
  Low:    'text-slate-500',
  Medium: 'text-amber-600',
  High:   'text-red-600',
  Urgent: 'text-violet-700 font-semibold',
};

/** Render a status badge */
function badge(status) {
  const s = STATUS[status] || STATUS.pending;
  return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide ${s.tw}">${s.label}</span>`;
}

/** Show a toast notification */
function toast(msg, type = 'success') {
  const colors = {
    success: 'bg-slate-800 text-white',
    error:   'bg-red-600 text-white',
  };
  const el = document.createElement('div');
  el.className = `toast fixed bottom-6 right-4 z-50 px-4 py-3 rounded-xl shadow-xl text-sm font-medium ${colors[type]}`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

/** Toggle mobile menu */
function toggleMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  if (menu) menu.classList.toggle('hidden');
}

/** Shared complaint data (simulated store) */
const COMPLAINTS = [
  { id:'CMP-001', title:'Pothole on Main Street',        category:'Roads',       location:'123 Main St',        user:'John Doe',    date:'Mar 20, 2026', status:'progress', priority:'High',   desc:'Large pothole causing vehicle damage near the intersection.' },
  { id:'CMP-002', title:'Broken Street Light',           category:'Utilities',   location:'45 Oak Ave',         user:'Jane Smith',  date:'Mar 18, 2026', status:'resolved', priority:'Medium', desc:'Street light has been out for 2 weeks creating a safety hazard.' },
  { id:'CMP-003', title:'Garbage Not Collected',         category:'Sanitation',  location:'Elm Street Block 4', user:'Bob Johnson', date:'Mar 15, 2026', status:'pending',  priority:'Medium', desc:'Garbage collection missed for the third consecutive week.' },
  { id:'CMP-004', title:'Illegal Dumping in Park',       category:'Environment', location:'Riverside Park',     user:'Alice Brown', date:'Mar 12, 2026', status:'review',   priority:'High',   desc:'Construction waste dumped illegally near the park entrance.' },
  { id:'CMP-005', title:'Water Pipe Leakage',            category:'Utilities',   location:'78 Pine Road',       user:'Carlos M.',   date:'Mar 10, 2026', status:'resolved', priority:'Urgent', desc:'Water leaking from underground pipe, causing road damage.' },
  { id:'CMP-006', title:'Overgrown Trees Blocking Signs',category:'Parks',       location:'Cedar Blvd',         user:'Sara Lee',    date:'Mar 8, 2026',  status:'pending',  priority:'Low',    desc:'Tree branches blocking traffic signs and street lights.' },
  { id:'CMP-007', title:'Noise — Construction After Hours',category:'Noise',     location:'200 West Ave',       user:'Mike T.',     date:'Mar 5, 2026',  status:'pending',  priority:'Medium', desc:'Construction work happening past permitted hours.' },
  { id:'CMP-008', title:'Damaged Sidewalk',              category:'Roads',       location:'55 Maple Dr',        user:'Nina P.',     date:'Mar 1, 2026',  status:'resolved', priority:'Low',    desc:'Cracked sidewalk posing trip hazard for pedestrians.' },
];
