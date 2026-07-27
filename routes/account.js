const express = require('express');
const router = express.Router();
const { ensureAuthenticatedView } = require('../middleware/auth');
const accountController = require('../controllers/accountController');

router.use(ensureAuthenticatedView);

router.get('/', accountController.renderAccount);

router.post('/', accountController.validateAccountUpdate, accountController.updateAccount);

module.exports = router;

