const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { exportChat, exportAllChats } = require('../controllers/exportController');

router.use(protect);

router.get('/chat/:id', exportChat);
router.get('/all', exportAllChats);

module.exports = router;
