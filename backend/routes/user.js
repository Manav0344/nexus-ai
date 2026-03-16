const router = require('express').Router();
const { protect } = require('../middleware/auth');
const {
  getProfile, updateProfile, updatePreferences, changePassword,
  getStats, savePrompt, deletePrompt, getSavedPrompts, deleteAccount
} = require('../controllers/userController');

router.use(protect);

router.get('/profile', getProfile);
router.patch('/profile', updateProfile);
router.patch('/preferences', updatePreferences);
router.patch('/password', changePassword);
router.get('/stats', getStats);
router.get('/prompts', getSavedPrompts);
router.post('/prompts', savePrompt);
router.delete('/prompts/:promptId', deletePrompt);
router.delete('/account', deleteAccount);

module.exports = router;
