const express = require('express');
const router = express.Router();
const {client, Alweal_Users_Database, AccountsCollection, TokensCollection} = require('../../mongoDB');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
require('dotenv').config();

function checkToken(req, res, next){
    try{
        const stringifiedToken = jwt.verify(req.cookies.token, process.env.JWT_SECRET_KEY);
        req.decoded = stringifiedToken;
        next();
    }catch{
        res.redirect('/');
    }
}

router.get('/', checkToken, (req, res) =>{
    res.redirect('/dashboard/accountData');
})
router.get('/accountData', checkToken, (req, res) => {
    res.render('dashboard.hbs', {accountData: true, name: "بيانات الحساب"});
})
router.get('/latestActivity', checkToken, (req, res) => {
    res.render('dashboard.hbs', {latestActivity: true, name: "النشاط مؤخراً"});
})
router.get('/wallet', checkToken, (req, res) => {
    res.render('dashboard.hbs', {wallet: true, name: "المحفظة"});
})
router.get('/plans', checkToken, (req, res) => {
    res.render('dashboard.hbs', {plans: true, name: "الباقات"});
})

module.exports = router;