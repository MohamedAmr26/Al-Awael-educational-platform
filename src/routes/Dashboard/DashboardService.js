const express = require('express');
const router = express.Router();
const {client, Alweal_Users_Database, AccountsCollection, TokensCollection} = require('../../mongoDB');

router.get('/', (req, res) =>{
    res.redirect('/dashboard/accountData');
})
router.get('/accountData', (req, res) => {
    res.render('dashboard.hbs', {accountData: true});
})
router.get('/latestActivity', (req, res) => {
    res.render('dashboard.hbs', {latestActivity: true});
})
router.get('/wallet', (req, res) => {
    res.render('dashboard.hbs', {wallet: true});
})

module.exports = router;