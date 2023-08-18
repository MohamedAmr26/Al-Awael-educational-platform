const express = require('express');
const router = express.Router();
require('dotenv').config();

router.get('/', (req, res) =>{
    res.render('HelpPage.hbs');
})
router.get('/articles/createaccount', (req, res) =>{
    res.render('Article.hbs', {createaccount: true});
})
router.get('/articles/accountdata', (req, res) =>{
    res.render('Article.hbs', {accountdata: true});
})
router.get('/articles/latestActivity', (req, res) =>{
    res.render('Article.hbs', {latestActivity: true});
})
router.get('/articles/wallet', (req, res) =>{
    res.render('Article.hbs', {wallet: true});
})
router.get('/articles/plans', (req, res) =>{
    res.render('Article.hbs', {plans: true});
})
router.get('/articles/subjects', (req, res) =>{
    res.render('Article.hbs', {subjects: true});
})
router.get('/articles/mysubjects', (req, res) =>{
    res.render('Article.hbs', {mysubjects: true});
})
router.get('/articles/logout', (req, res) =>{
    res.render('Article.hbs', {logout: true});
})
router.get('/termsOfUse', (req, res) =>{
    res.render('TermsOfUse.hbs', {logout: true});
})

module.exports = router;