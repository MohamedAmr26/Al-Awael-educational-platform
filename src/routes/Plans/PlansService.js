const express = require('express');
const router = express.Router();
const path = require('path');
const {client, TeachersCollection, Alweal_Users_Database, AccountsCollection, TokensCollection, PlansCollection, ID, Subjects_Database, GradesCollection, PlansLecturesCollection, BoughtLecturesCollection} = require('../../mongoDB');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
require('dotenv').config();
const {TranslateGrade} = require('../../TranslateGrade');
const publicDirectory = path.join(__dirname, '../../../public');
const {format, formatDistance, formatDistanceToNowStrict, formatRelative, subDays, parseISO} = require('date-fns');
const { promises } = require('dns');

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
async function checkPlan(req, res, next){
    try{
        req.userPlan = await PlansLecturesCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}});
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

    if (plan && plan.Grades[TranslateGrade(Grade)]){
        const subjects = await GradesCollection.findOne({Grade: {$eq: TranslateGrade(Grade)}, LanguageSection: {$eq: LanguageSection}, StudyingSection: {$eq: StudyingSection}});
        let newSubjects = [];

        try{
            for (let i = 0; i < Object.keys(subjects.Subjects).length; i++) {
                const ele = Object.keys(subjects.Subjects)[i];
                const teachers = (await TeachersCollection.find({}).toArray()).filter((elem) => {return elem.Subjects[ele]});
                if (teachers){
                    teachers.forEach((teacher) => {
                        newSubjects.push(Object.values(subjects.Subjects)[i] + " - " + teacher.Name);
                    })
                }
            };
        }catch{
            res.sendFile(path.join(publicDirectory, "/404Page.html"));
        }

        if (subjects){
            plan.UserGradePrice = plan.Grades[TranslateGrade(req.userData.Grade)];
            plan.UserGradePriceBDiscount = plan.UserGradePrice / (1 - (plan.Discount/100));
        
            res.render('PlanForm.hbs', {plan, subjects: newSubjects});    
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
                        res.send({error: 'something wrong happend!, try again later 500 [purchasePlan]'});
                    }
                }else{
                    res.send({alreadyIn: true});
                }
            }else{
                pass = true;
            }
        }catch(err){
            res.send({error: 'something wrong happend!, try again later 500 [purchasePlan]'});
        }

        if (pass == true){
            // make new document in plansLectures, take money from the wallet
            let newSubjects = {};

            for (const SubjectID of Subjects){
                try{
                    const subjectCollection = Subjects_Database.collection(SubjectID);
                    if (subjectCollection){
                        const lectures = (await subjectCollection.find({}).toArray()).filter((ele) => {return ele.LectureName}).map((ele) => {return ele.LectureName}).filter((ele, index) => {return index < 8});
                        newSubjects[SubjectID] = lectures;

                        for (const ele of lectures) {
                            const boughtPlansLectures = await BoughtLecturesCollection.findOne({LectureName: {$eq: ele}, PlanLecture: {$eq: true}});
                            
                            if (boughtPlansLectures && newSubjects[SubjectID].includes(boughtPlansLectures.LectureName) == true){
                                newSubjects[SubjectID] = newSubjects[SubjectID].filter(item => item !== boughtPlansLectures.LectureName);
                                newSubjects[SubjectID].push('Upcoming');
                            }
                        }

                        if (newSubjects[SubjectID].length < 8) {
                            do
                            newSubjects[SubjectID].push('Upcoming');
                            while(newSubjects[SubjectID].length < 8)
                        }
                    }
                }catch{
                    res.send({error: 'something wrong happend!, try again later 500 [purchasePlan]'});
                }
            };

            try{
                await PlansLecturesCollection.insertOne({phoneNumber, PlanName: plan.PlanName, Subjects: newSubjects, SubscriptionDate: new Date()});
                await AccountsCollection.updateOne(req.userData, {$inc: {WalletBalance: -plan.PriceAfterDiscount}});
                res.send({success: true});
            }catch{
                res.send({error: 'something wrong happend!, try again later 500 [purchasePlan]'});
            }
        }
    }else{
        res.send({cannotAfford: true});
    }
})

module.exports = router;