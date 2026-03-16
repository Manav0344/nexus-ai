const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { upload, analyzeFile } = require('../controllers/uploadController');

router.use(protect);

router.post('/analyze', upload.single('file'), analyzeFile);

module.exports = router;
