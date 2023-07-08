const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const datefns = require('date-fns');
const path = require('path');
const publicDirectory = path.join(__dirname, '../../../public');
const {AccountsCollection, GradesCollection, Subjects_Database, TeachersCollection, BoughtLecturesCollection} = require('../../mongoDB');
require('dotenv').config();
const cookieParser = require('cookie-parser');

router.get('/', (req, res) => {
    res.render('AssignmentDash.hbs');
})

module.exports = router;