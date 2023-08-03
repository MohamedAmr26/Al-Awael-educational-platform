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
    }catch(err){
        res.redirect('/');
        //console.log('error in checkToken [PlansService]', err);
    }
}
async function checkPlan(req, res, next){
    try{
        req.userPlan = await PlansLecturesCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}});
        next();
    }catch(err){
        console.log("error in checking the plan,"+ err);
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
                        const lectures = (await subjectCollection.find({}).toArray());
                        const filteredLectures = (await subjectCollection.find({}).toArray()).filter((ele) => {return ele.LectureTeacher === Teachers[x]|| ele.AssignmentTeacher === Teachers[x]});
                        let boughtlectureUser = (await BoughtLecturesCollection.find({phoneNumber: {$eq: phoneNumber}}).toArray()).filter((ele) => {return ele.LectureCollection === SubjectID || ele.AssignmentCollection === SubjectID}).filter((ele) => {return ele.LectureTeacher === Teachers[x]|| ele.AssignmentTeacher === Teachers[x]});
                        let nonfiltered_boughtlectureUser = (await BoughtLecturesCollection.find({phoneNumber: {$eq: phoneNumber}}).toArray()).filter((ele) => {return ele.LectureCollection === SubjectID || ele.AssignmentCollection === SubjectID});

                        async function getlastBoughtLecture(){
                            let index = 0;
                            for (let i = 0; i < lectures.length; i++){
                                const lectureName = await lectures[i]?.LectureName || await lectures[i]?.AssignmentName;
                                for (const boughtLec of nonfiltered_boughtlectureUser){
                                    const boughtLecName = await boughtLec?.LectureName || await boughtLec?.AssignmentName;
                                    if (lectureName === boughtLecName && i > index){
                                        index = i;
                                    }
                                }
                            }
                            return {lastBoughtLecture: lectures[index], index}
                        }

                        if (boughtlectureUser.length !== 0){
                            // get the last bought lecture
                            const {lastBoughtLecture, index} = await getlastBoughtLecture();
                            const lastBoughtLectureName = await lastBoughtLecture?.LectureName || await lastBoughtLecture?.AssignmentName;
                            let UpIndex = index+1;
                            async function search(indexx) {
                                const lectureNames = [];
                                let lecturesFound = 0;
                            
                                for (let z = indexx; z < lectures.length && lecturesFound < 8; z++) {
                                    if ((lectures[z].LectureTeacher && lectures[z].LectureTeacher === Teachers[x]) ||
                                        (lectures[z].AssignmentTeacher && lectures[z].AssignmentTeacher === Teachers[x])) {
                                        const lecName = await lectures[z]?.LectureName || await lectures[z]?.AssignmentName;
                                        lectureNames.push(lecName);
                                        lecturesFound++;
                                    }
                                }
                            
                                while (lectureNames.length < 8) {
                                    lectureNames.push("Upcoming");
                                }
                            
                                return lectureNames;
                            }
                            
                            const indexes = [UpIndex, UpIndex+1, UpIndex+2, UpIndex+3, UpIndex+4, UpIndex+5, UpIndex+6, UpIndex+7];
                            const promises = indexes.map((idx) => search(idx));
                            const lecturesArrays = await Promise.all(promises);
                            
                            newSubjects[SubjectID + " - " + Teachers[x]] = lecturesArrays[0];
                        }else{
                            async function search(indexx) {
                                const lectureNames = [];
                                let lecturesFound = 0;
                            
                                for (let z = indexx; z < lectures.length && lecturesFound < 8; z++) {
                                    if ((lectures[z].LectureTeacher && lectures[z].LectureTeacher === Teachers[x]) ||
                                        (lectures[z].AssignmentTeacher && lectures[z].AssignmentTeacher === Teachers[x])) {
                                        const lecName = await lectures[z]?.LectureName || await lectures[z]?.AssignmentName;
                                        lectureNames.push(lecName);
                                        lecturesFound++;
                                    }
                                }
                            
                                while (lectureNames.length < 8) {
                                    lectureNames.push("Upcoming");
                                }
                            
                                return lectureNames;
                            }
                            
                            const indexes = [0, 1, 2, 3, 4, 5, 6, 7];
                            const promises = indexes.map((idx) => search(idx));
                            const lecturesArrays = await Promise.all(promises);
                            
                            newSubjects[SubjectID + " - " + Teachers[x]] = lecturesArrays[0];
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

router.put('/renewPlan', checkToken, checkPlan, async (req, res) =>{
    // check that user has a plan
    if (req.userPlan){
        if (Number(String(formatDistanceToNowStrict(new Date(req.userPlan.SubscriptionDate), {includeSeconds: false, unit: 'day'})).split(" ")[0]) >= 30){
            try{
                const planDoc = await PlansCollection.findOne({PlanName: {$eq: req.userPlan.PlanName}});
                const priceByGrade = planDoc.Grades[TranslateGrade(req.userData.Grade)];

                if (req.userData.WalletBalance >= priceByGrade){
                    addLectures();
                }else{
                    res.send({cannotAfford: true});
                }
            }catch(err){
                res.send({err});
            }
        }else{
            res.send({planDidnotExpire: true});
        }
    }

    async function addLectures(){
        const Subjects = req.userPlan.Subjects;
        for (let i = 0; i < Object.keys(Subjects); i++){
            const SubjectsArray = Subjects[Object.keys(Subjects)[i]];
            const Teacher = Object.keys(Subjects)[i].split(" - ")[1];
            const SubjectID = Object.keys(Subjects)[i].split(" - ")[0];

            if (SubjectsArray.length === 0){
                // here get the last bought lecture
                /*try{
                    const subjectCollection = Subjects_Database.collection(SubjectID);
                    if (subjectCollection){
                        const lectures = (await subjectCollection.find({}).toArray());
                        const filteredLectures = (await subjectCollection.find({}).toArray()).filter((ele) => {return ele.LectureTeacher === Teachers[x]|| ele.AssignmentTeacher === Teachers[x]});
                        let boughtlectureUser = (await BoughtLecturesCollection.find({phoneNumber: {$eq: phoneNumber}}).toArray()).filter((ele) => {return ele.LectureCollection === SubjectID || ele.AssignmentCollection === SubjectID}).filter((ele) => {return ele.LectureTeacher === Teachers[x]|| ele.AssignmentTeacher === Teachers[x]});
                        let nonfiltered_boughtlectureUser = (await BoughtLecturesCollection.find({phoneNumber: {$eq: phoneNumber}}).toArray()).filter((ele) => {return ele.LectureCollection === SubjectID || ele.AssignmentCollection === SubjectID});

                        async function getlastBoughtLecture(){
                            let index = 0;
                            for (let i = 0; i < lectures.length; i++){
                                const lectureName = await lectures[i]?.LectureName || await lectures[i]?.AssignmentName;
                                for (const boughtLec of nonfiltered_boughtlectureUser){
                                    const boughtLecName = await boughtLec?.LectureName || await boughtLec?.AssignmentName;
                                    if (lectureName === boughtLecName && i > index){
                                        index = i;
                                    }
                                }
                            }
                            return {lastBoughtLecture: lectures[index], index}
                        }

                            // get the last bought lecture
                            const {lastBoughtLecture, index} = await getlastBoughtLecture();
                            const lastBoughtLectureName = await lastBoughtLecture?.LectureName || await lastBoughtLecture?.AssignmentName;
                            let UpIndex = index+1;
                            async function search(indexx) {
                                const lectureNames = [];
                                let lecturesFound = 0;
                            
                                for (let z = indexx; z < lectures.length && lecturesFound < 8; z++) {
                                    if ((lectures[z].LectureTeacher && lectures[z].LectureTeacher === Teachers[x]) ||
                                        (lectures[z].AssignmentTeacher && lectures[z].AssignmentTeacher === Teachers[x])) {
                                        const lecName = await lectures[z]?.LectureName || await lectures[z]?.AssignmentName;
                                        lectureNames.push(lecName);
                                        lecturesFound++;
                                    }
                                }
                            
                                while (lectureNames.length < 8) {
                                    lectureNames.push("Upcoming");
                                }
                            
                                return lectureNames;
                            }
                            
                            const indexes = [UpIndex, UpIndex+1, UpIndex+2, UpIndex+3, UpIndex+4, UpIndex+5, UpIndex+6, UpIndex+7];
                            const promises = indexes.map((idx) => search(idx));
                            const lecturesArrays = await Promise.all(promises);
                            
                            newSubjects[SubjectID + " - " + Teachers[x]] = lecturesArrays[0];
                    }
                }catch(err){
                    console.log(err)
                }*/
            }else{
                // get the last index
                // 2 possibilities "Upcoming", actualLecture
                // actualLecture, get 8 rounds after it
                // "Upcoming", add 8 rounds of "Upcoming"
            }
        }
    }
})

module.exports = router;

// when press renew the plan:-
// check that the user has a plan and for more than 30 days
// check that the user has the price of the plan in his wallet
// gives the user 8 rounds of lectures/assignments added on the previous array
// update the date of subscribe to the new one