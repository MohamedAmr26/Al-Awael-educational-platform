const express = require('express');
const router = express.Router();
const {client, PlansCollection, Alweal_Users_Database, AccountsCollection, TokensCollection, PlansLecturesCollection} = require('../../mongoDB');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
require('dotenv').config();
const {TranslateGrade} = require('../../TranslateGrade');
const {format, formatDistance, formatDistanceToNowStrict, formatRelative, addDays, parseISO} = require('date-fns');

async function checkToken(req, res, next){
    try{
        const stringifiedToken = jwt.verify(req.cookies.token, process.env.JWT_SECRET_KEY);
        req.decoded = stringifiedToken;
        
        // Optional (Get user data)
        req.userData = await AccountsCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}});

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
router.get('/plans', checkToken, async (req, res) => {
    let plansCards = (await PlansCollection.find().toArray()).filter((ele) => {return Object.keys(ele.Grades).includes(TranslateGrade(req.userData.Grade))});
    const currentPlan = await PlansLecturesCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}});
    plansCards.forEach((ele) => {
        ele.UserGradePrice = ele.Grades[TranslateGrade(req.userData.Grade)];
        ele.UserGradePriceBDiscount = ele.UserGradePrice / (1 - (ele.Discount/100));
        // Original Price = Price After Discount / (1 - Discount Percentage)
    });

    if (currentPlan && currentPlan.SubscriptionDate){
        res.render('dashboard.hbs', {plans: true, name: "الباقات", plansCards, currentPlan, SubscriptionDate: addDays(currentPlan.SubscriptionDate, 30)});
    }else{
        res.render('dashboard.hbs', {plans: true, name: "الباقات", plansCards});
    }
})

module.exports = router;