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
        let newSubjects = {};

        try{
            for (let i = 0; i < Object.keys(subjects.Subjects).length; i++) {
                const ele = Object.keys(subjects.Subjects)[i];
                const teachers = (await TeachersCollection.find({}).toArray()).filter((elem) => {return elem.Subjects[ele]});
                if (teachers){
                    for (const teacher of teachers){
                        newSubjects[Object.values(subjects.Subjects)[i] + " - " + teacher.Name] = ele;
                    }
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
    plan.UserGradePrice = plan.Grades[TranslateGrade(req.userData.Grade)];
    const {Grade, StudyingSection, LanguageSection, WalletBalance, phoneNumber} = req.userData;
    const {Subjects, Teachers} = req.body;
    let pass = false;
    
    // check afford
    if (WalletBalance >= plan.UserGradePrice && plan.Grades[TranslateGrade(Grade)]){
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
            
            for (let x=0; x < Subjects.length; x++){
                const SubjectID = Subjects[x];
                try{
                    const subjectCollection = Subjects_Database.collection(SubjectID);
                    if (subjectCollection){
                        const lectures = (await subjectCollection.find({}).toArray()).filter((ele) => {return ele.LectureTeacher === Teachers[x]|| ele.AssignmentTeacher === Teachers[x]});
                        let boughtlectureUser = (await BoughtLecturesCollection.find({phoneNumber: {$eq: phoneNumber}}).toArray()).filter((ele) => {return ele.LectureCollection === SubjectID || ele.AssignmentCollection === SubjectID}).filter((ele) => {return ele.LectureTeacher === Teachers[x]|| ele.AssignmentTeacher === Teachers[x]});
                        
                        async function getlastBoughtLecture(boughtlecturesUser, subjectCollection){
                            const lecturesAssignments = await subjectCollection.find({}).toArray();
                            let index = 0;
                            function func(lectureName){
                                for(const lec of boughtlecturesUser){
                                    const lastBoughtLectureName = lec?.LectureName || lec?.AssignmentName;
                                    if (lectureName === lastBoughtLectureName){
                                        return true;
                                    }
                                }
                            }
                            for (let i =0; i < lecturesAssignments.length; i++){
                                const lectureName = lectures[i]?.LectureName || lectures[i]?.AssignmentName;

                                if (func(lectureName) === true){
                                    if (index > i){
                                        index = i;
                                    }
                                }
                            }
                            return boughtlecturesUser[index+1];
                        }

                        if (boughtlectureUser.length !== 0){
                            // get the last bought lecture
                            const lastBoughtLecture = await getlastBoughtLecture(boughtlectureUser, subjectCollection);
                            const lastBoughtLectureName = lastBoughtLecture?.LectureName || lastBoughtLecture?.AssignmentName;
                            for (let i = 0; i < lectures.length; i++){
                                const lecture = lectures[i];
                                const lectureName = lectures[i]?.LectureName || lectures[i]?.AssignmentName;
                                
                                if (lecture && lastBoughtLectureName === lectureName){
                                    function getLecture(val){
                                        let result;
                                        let valu = val+1;
                                        const startingLecture = lectures[i+valu];
                                        if (startingLecture){
                                            const startingLectureName = startingLecture?.LectureName || startingLecture?.AssignmentName;
                                            result = startingLectureName;
                                        }else{
                                            result = "Upcoming";
                                        }
                                        return result;
                                    }

                                    newSubjects[SubjectID  + " - " + Teachers[x]] = [getLecture(0), getLecture(1), getLecture(2), getLecture(3), getLecture(4), getLecture(5), getLecture(6), getLecture(7)]
                                    break;
                                }
                            }

                        }else{                            
                            function getLecture(i){
                                const lecture = lectures[i];
                                const lectureName = lectures[i]?.LectureName || lectures[i]?.AssignmentName || "Upcoming";
                                return lectureName;
                            }

                            newSubjects[SubjectID + " - " + Teachers[x]] = [getLecture(0), getLecture(1), getLecture(2), getLecture(3), getLecture(4), getLecture(5), getLecture(6), getLecture(7)]
                        }
                    }
                }catch{
                    res.send({error: 'something wrong happend!, try again later 500 [purchasePlan]'});
                }
            };

            try{
                await PlansLecturesCollection.insertOne({phoneNumber, PlanName: plan.PlanName, Subjects: newSubjects, SubscriptionDate: new Date()});
                await AccountsCollection.updateOne(req.userData, {$inc: {WalletBalance: -plan.UserGradePrice}});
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