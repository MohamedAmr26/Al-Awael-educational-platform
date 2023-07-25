const express = require('express');
const router = express.Router();
const path = require('path');
const {client, Alweal_Users_Database, AccountsCollection, TokensCollection, PlansCollection, ID, Subjects_Database, GradesCollection, PlansLecturesCollection} = require('../../mongoDB');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
require('dotenv').config();
const {TranslateGrade} = require('../../TranslateGrade');
const publicDirectory = path.join(__dirname, '../../../public');
const {format, formatDistance, formatDistanceToNowStrict, formatRelative, subDays, parseISO} = require('date-fns');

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
    let plan;
    try{
        plan = await PlansCollection.findOne({_id: {$eq: new ID(_id.slice(1, _id.length))}});
    }catch{
        res.sendFile(path.join(publicDirectory, "/404Page.html"));
    }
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

router.post('/purchasePlan/:_id', checkToken, async (req, res) => {
    const {_id} = req.params;
    let plan;
    try{
        plan = await PlansCollection.findOne({_id: {$eq: new ID(_id.slice(1, _id.length))}});
    }catch{
        res.send({error: 'we cannot find the plan you are looking for!'});
    }
    const {Grade, StudyingSection, LanguageSection, WalletBalance, phoneNumber} = req.userData;
    const {Subjects} = req.body;
    let pass = false;

    // check afford
    if (WalletBalance >= plan.PriceAfterDiscount && plan.Grades.includes(TranslateGrade(Grade))){
        // check that user isn't in on another plan (alreadyIn)
        try{
            const doc = await PlansLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}});
            if (doc){
                if (Number(String(formatDistanceToNowStrict(new Date(doc.SubscriptionDate), {includeSeconds: false, unit: 'day'})).split(" ")[0]) >= 30){
                    //delete previous plan
                    try{
                        await PlansLecturesCollection.deleteOne(doc);
                        pass = true;
                    }catch{
                        res.send({error: 'something wrong happend!, try again later 500'});
                    }
                }else{
                    res.send({alreadyIn: true});
                }
            }else{
                pass = true;
            }
        }catch(err){
            res.send({error: 'something wrong happend!, try again later 500'});
        }

        if (pass == true){
            // make new document in plansLectures, take money from the wallet
            let newSubjects = {};
            for (const ele of Subjects){
                try{
                    const subjectCollection = Subjects_Database.collection(ele);
                    if (subjectCollection){
                        const lectures = (await subjectCollection.find({}).toArray()).filter((ele) => {return ele.LectureName}).map((ele) => {return ele.LectureName}).filter((ele, index) => {return index < plan.SubjectsNumber});
                        newSubjects[ele] = lectures;

                        if (lectures.length < 8) {
                            do
                            newSubjects[ele].push('Upcoming');
                            while(lectures.length < 8)
                        }
                    }
                }catch{
                    res.send({error: 'something wrong happend!, try again later 500'});
                }
            };    

            try{
                await PlansLecturesCollection.insertOne({phoneNumber, PlanName: plan.PlanName, Subjects: newSubjects, SubscriptionDate: new Date()});
                await AccountsCollection.updateOne(req.userData, {$inc: {WalletBalance: -plan.PriceAfterDiscount}});
                res.send({success: true});
            }catch{
                res.send({error: 'something wrong happend!, try again later 500'});
            }
        }
    }else{
        res.send({cannotAfford: true});
    }
})

module.exports = router;