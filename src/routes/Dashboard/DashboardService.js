const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const {client, Alweal_Users_Database, AccountsCollection, TokensCollection} = require('../../mongoDB');

router.get('/', (req, res) =>{
    res.redirect('/dashboard/accountData')
})
router.get('/accountData', (req, res) => {
    res.render('dashboard.hbs', {accountData: true});
})
router.get('/latestActivity', (req, res) => {
    res.render('dashboard.hbs', {latestActivity: true});
})

module.exports = router;