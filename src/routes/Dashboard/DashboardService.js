const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const {client, Alweal_Users_Database, AccountsCollection, TokensCollection} = require('../../mongoDB');

router.get('/', (req, res) =>{
    res.render('dashboard.hbs');
})
router.get('/accountData', (req, res) => {
    res.render('dashboard.hbs', {accountData: 'block'});
})

module.exports = router;