const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');

// Ensure uploads/ directory exists
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ── Storage ───────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),

  filename: (_req, file, cb) => {
    // complaint-<timestamp>-<random>.<ext>  e.g. complaint-1711500000000-4f2a.jpg
    const unique = `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
    const ext    = path.extname(file.originalname).toLowerCase();
    cb(null, `complaint-${unique}${ext}`);
  },
});

// ── File filter — images only ─────────────────────────────────────
const fileFilter = (_req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp|heic/;
  const extOk   = allowed.test(path.extname(file.originalname).toLowerCase());
  const mimeOk  = allowed.test(file.mimetype);

  if (extOk && mimeOk) return cb(null, true);
  cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp, heic)'));
};

// ── Export configured multer instance ────────────────────────────
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
});

module.exports = upload;
