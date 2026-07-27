const express = require('express');
const router = express.Router();
const { ensureOwner, ensureOwnerView } = require('../middleware/auth');
const { body } = require('express-validator');
const ownerController = require('../controllers/ownerController');

router.get('/admins-view', ensureOwnerView, ownerController.renderAdminsView);

router.get('/customers-view', ensureOwnerView, ownerController.renderCustomersView);

router.get('/drivers-view', ensureOwnerView, ownerController.renderDriversView);

router.use(ensureOwner);


router.get('/admins', ownerController.getAdmins);

router.post('/admins', ownerController.validateCreateAdmin, ownerController.createAdmin);

router.delete('/admins/:id', ownerController.deleteAdmin);


router.get('/customers', ownerController.getCustomers);

router.get('/customers/:id', ownerController.getCustomerDetails);

router.get('/drivers', ownerController.getDrivers);
router.post('/drivers', ownerController.validateCreateDriver, ownerController.createDriver);
router.delete('/drivers/:id', ownerController.deleteDriver);

module.exports = router;