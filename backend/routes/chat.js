const router = require('express').Router();
const { protect } = require('../middleware/auth');
const {
  getChats, getChat, getSharedChat, createChat, sendMessage,
  renameChat, deleteChat, togglePin, toggleShare, updateTags,
  addReaction, clearAllChats, archiveChat, getArchivedChats,
  getFolders, regenerateMessage
} = require('../controllers/chatController');

router.use(protect);

router.get('/', getChats);
router.post('/', createChat);
router.post('/message', sendMessage);
router.delete('/all', clearAllChats);
router.get('/archived', getArchivedChats);
router.get('/folders', getFolders);
router.get('/shared/:shareId', getSharedChat);
router.get('/:id', getChat);
router.patch('/:id/rename', renameChat);
router.patch('/:id/pin', togglePin);
router.patch('/:id/share', toggleShare);
router.patch('/:id/tags', updateTags);
router.patch('/:id/reaction', addReaction);
router.patch('/:id/archive', archiveChat);
router.post('/:id/regenerate', regenerateMessage);
router.delete('/:id', deleteChat);

module.exports = router;
