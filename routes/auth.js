const express = require('express');
const router = express.Router();
const passport = require('passport');
const authController = require('../controllers/authController');

router.get('/register', authController.renderRegister);

router.post('/register', authController.validateRegister, authController.register);

router.get('/login', authController.renderLogin);

router.post('/login', authController.login);

router.get('/logout', authController.logout);


module.exports = router;