const express = require('express');
const router = express.Router();
const path = require('path');
const {client, Alweal_Users_Database, AccountsCollection, TokensCollection, PlansCollection, ID, Subjects_Database, GradesCollection} = require('../../mongoDB');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
require('dotenv').config();
const {TranslateGrade} = require('../../TranslateGrade');
const publicDirectory = path.join(__dirname, '../../../public');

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

router.get('/form/:_id', checkToken, async (req, res) =>{
    const {_id} = req.params;
    const plan = await PlansCollection.findOne({_id: {$eq: new ID(_id.slice(1, _id.length))}});
    const {Grade, StudyingSection, LanguageSection} = req.userData;

    if (plan && plan.Grades.includes(TranslateGrade(Grade))){
        const subjects = await GradesCollection.findOne({Grade: {$eq: TranslateGrade(Grade)}, LanguageSection: {$eq: LanguageSection}, StudyingSection: {$eq: StudyingSection}});
        if (subjects){
            res.render('PlanForm.hbs', {plan, subjects: subjects.Subjects});    
        }else{
            res.sendFile(path.join(publicDirectory, "/404Page.html"));
        }
    }else{
        res.sendFile(path.join(publicDirectory, "/404Page.html"));
    }
})

module.exports = router;