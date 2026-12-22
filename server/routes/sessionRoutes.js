const express = require('express');
const {
  createSession,
  getSessions,
  getTodaySessions,
  getSessionById,
  updateSession,
  updateSessionStatus,
  deleteSession,
} = require('../controllers/sessionController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Every study session endpoint requires a valid JWT.
router.use(protect);

// Static route MUST be declared before parameterized /:id route.
router.get('/today', getTodaySessions);

router.route('/').get(getSessions).post(createSession);

router.patch('/:id/status', updateSessionStatus);

router.route('/:id').get(getSessionById).put(updateSession).delete(deleteSession);

module.exports = router;
