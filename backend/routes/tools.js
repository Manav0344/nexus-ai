const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { generateCode, debugCode, summarizeText, generateImage, explainCode } = require('../controllers/toolsController');

router.use(protect);

router.post('/code/generate', generateCode);
router.post('/code/debug', debugCode);
router.post('/code/explain', explainCode);
router.post('/summarize', summarizeText);
router.post('/image/generate', generateImage);

module.exports = router;
