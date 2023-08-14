const express = require('express');
const router = express.Router();
const {client, PlansCollection, Alweal_Users_Database, AccountsCollection, GradesCollection, TokensCollection, PlansLecturesCollection} = require('../../mongoDB');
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
    let currentPlan = await PlansLecturesCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}});
    let color1 = "";
    for (const ele of plansCards){
        ele.UserGradePrice = ele.Grades[TranslateGrade(req.userData.Grade)];
        ele.UserGradePriceBDiscount = ele.UserGradePrice / (1 - (ele.Discount/100));
        // Original Price = Price After Discount / (1 - Discount Percentage)
        
        if (currentPlan && currentPlan.PlanName && ele.PlanName === currentPlan.PlanName){
            color1 = ele.color1;
        }
    };
    if (currentPlan && currentPlan.SubscriptionDate){
        let fontawesome = "";
        switch (currentPlan.PlanName){
            case "باقة الأوائل الفضية":
                fontawesome = "fa-ring"
                break
            case "باقة الأوائل الذهبية":
                fontawesome = "fa-coins"
                break
            case "باقة الأوائل الألماسية":
                fontawesome = "fa-diamond"
                break
            default:
                fontawesome = "fa-circle-question"
                break;
        }
        res.render('dashboard.hbs', {plans: true, name: "الباقات", plansCards, fontawesome, color1, currentPlan, SubscriptionDate: addDays(currentPlan.SubscriptionDate, 30)});
    }else{
        for (let ele of plansCards){
            ele["PurchaseAllowed"] = true;
        }
        res.render('dashboard.hbs', {plans: true, name: "الباقات", plansCards});
    }
})
router.get("/planSubjects", checkToken, async (req, res) => {
    let currentPlan = await PlansLecturesCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}});
    if (currentPlan && currentPlan.Subjects){
        let newSubjects = [];
        const subjects = await GradesCollection.findOne({Grade: {$eq: TranslateGrade(req.userData.Grade)}, LanguageSection: {$eq: req.userData.LanguageSection}, StudyingSection: {$eq: req.userData.StudyingSection}});
        for (let i =0; i < Object.keys(currentPlan.Subjects).length; i++){
            let subject = Object.keys(currentPlan.Subjects)[i];
            if (Object.keys(subjects.Subjects).includes(subject.split(" - ")[0]) === true){
                newSubjects.push(subjects.Subjects[subject.split(" - ")[0]] + " - " + subject.split(" - ")[1])
            }
        }
        res.render('dashboard.hbs', {planSubjects: true, name: "المواد الدراسية", currentPlan, subjects: newSubjects});
    }else{
        res.render('dashboard.hbs', {planSubjects: true, name: "المواد الدراسية"});
    }
})

module.exports = router;