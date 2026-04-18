const express = require('express');
const locationController = require('../controllers/locationController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', authMiddleware, locationController.resolveLocation);

module.exports = router;
