const express = require('express');
const locationsCrudController = require('../controllers/locationsCrudController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', locationsCrudController.list);
router.post('/', locationsCrudController.create);
router.put('/:id', locationsCrudController.update);
router.delete('/:id', locationsCrudController.destroy);

module.exports = router;
