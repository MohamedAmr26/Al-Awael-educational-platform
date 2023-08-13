const express = require('express');
const router = express.Router();
const path = require('path');
const {client, TeachersCollection, Alweal_Users_Database, AccountsCollection, TokensCollection, PlansCollection, ID, Subjects_Database, GradesCollection, PlansLecturesCollection, BoughtLecturesCollection} = require('../../mongoDB');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
require('dotenv').config();
const {TranslateGrade} = require('../../TranslateGrade');
const publicDirectory = path.join(__dirname, '../../../public');
const {format, formatDistance, differenceInDays, formatDistanceToNowStrict, formatRelative, subDays, parseISO} = require('date-fns');

/*async function checkSubscription(req, res, next) {
    if (!req.decoded || !req.decoded.phoneNumber){next();}

    const date = await PlansLecturesCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}});
    const {WalletBalance, Grade} = await AccountsCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}});

    if (date && date.SubscriptionDate){
        const subscriptionDate = date.SubscriptionDate;
        const currentDate = new Date();
    
        const diffInDays = differenceInDays(currentDate, subscriptionDate);
        console.log(diffInDays)

        if (diffInDays >= 30) {
            res.redirect('/plans/autoRenewPlan');
            console.log('User has 30 days of subscription.');
            next();
        } else {
            console.log('User does not have 30 days of subscription yet.');
            next();
        }    
    }else{next();}
}*/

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
router.get('/change/:_id', checkToken, async (req, res) =>{
    const {_id} = req.params;
    let plan;
    try{
        plan = await PlansCollection.findOne({_id: {$eq: new ID(_id.slice(1, _id.length))}});
    }catch{
        res.sendFile(path.join(publicDirectory, "/404Page.html"));
    }    
    let userPlan = await PlansLecturesCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}});

    const {Grade, StudyingSection, LanguageSection} = req.userData;

    if (userPlan && plan && plan.Grades[TranslateGrade(Grade)]){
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
    const {Subjects, Teachers, ChangePlan} = req.body;

    if (ChangePlan == false){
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
                let LastSubjectsLecture = {};
    
                for (let x=0; x < Subjects.length; x++){
                    const SubjectID = Subjects[x];
                    try{
                        const subjectCollection = Subjects_Database.collection(SubjectID);
                        if (subjectCollection){
                            const lectures = (await subjectCollection.find({}).toArray());
    
                            async function search(indexx, sendOnlyLast) {
                                const lectureNames = [];
                                let lecturesFound = 0;
                                let maxIndex = 8;

                                for (let z = indexx; z < lectures.length && lecturesFound < 8; z++) {
                                    if ((lectures[z].LectureTeacher && lectures[z].LectureTeacher === Teachers[x]) ||
                                        (lectures[z].AssignmentTeacher && lectures[z].AssignmentTeacher === Teachers[x])) {
                                            const lecName = await lectures[z]?.LectureName || await lectures[z]?.AssignmentName;
                                            if (await BoughtLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}, AssignmentName: {$eq: lecName}})){
                                                maxIndex -= 1;
                                            }else{
                                                lectureNames.push(lecName);
                                                lecturesFound++;    
                                            }
                                    }
                                }
                            
                                while (lectureNames.length < maxIndex) {
                                    lectureNames.push("Upcoming");
                                }
                                
                                if (sendOnlyLast){
                                    return lectureNames[lectureNames.length-1];
                                }else{
                                    return lectureNames;
                                }
                            }
                            
                            const lecturesArray = await search(0);
                            const lecturesArray2 = await search(0, true);
    
                            newSubjects[SubjectID + " - " + Teachers[x]] = lecturesArray;
                            LastSubjectsLecture[SubjectID + " - " + Teachers[x]] = lecturesArray2;
                            }
                    }catch{
                        res.send({error: 'something wrong happend!, try again later 500 [purchasePlan]'});
                    }
                };
    
                try{
                    await PlansLecturesCollection.insertOne({phoneNumber, PlanName: plan.PlanName, Subjects: newSubjects, LastSubjectsLecture, SubscriptionDate: new Date()});
                    await AccountsCollection.updateOne(req.userData, {$inc: {WalletBalance: -plan.UserGradePrice}});
                    res.send({success: true});
                }catch{
                    res.send({error: 'something wrong happend!, try again later 500 [purchasePlan]'});
                }
            }
        }else{
            res.send({cannotAfford: true});
        }    
    }else{
        try{
            const userPlan = await PlansLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}});
            if (userPlan){
                if (WalletBalance >= plan.UserGradePrice && plan.Grades[TranslateGrade(Grade)]){
                    // make new document in plansLectures, take money from the wallet
                    let newSubjects = {};
                    let LastSubjectsLecture = {};
    
                    for (let x=0; x < Subjects.length; x++){
                        const SubjectID = Subjects[x];
                        try{
                            const subjectCollection = Subjects_Database.collection(SubjectID);
                            if (subjectCollection){
                                const lectures = (await subjectCollection.find({}).toArray());
    
                                async function search(indexx, sendOnlyLast) {
                                    const lectureNames = [];
                                    let lecturesFound = 0;
                                    let maxIndex = 8;

                                    for (let z = indexx; z < lectures.length && lecturesFound < 8; z++) {
                                        if ((lectures[z].LectureTeacher && lectures[z].LectureTeacher === Teachers[x]) ||
                                            (lectures[z].AssignmentTeacher && lectures[z].AssignmentTeacher === Teachers[x])) {
                                            const lecName = await lectures[z]?.LectureName || await lectures[z]?.AssignmentName;
                                            if (await BoughtLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}, AssignmentName: {$eq: lecName}})){
                                                maxIndex -= 1;
                                            }else{
                                                lectureNames.push(lecName);
                                                lecturesFound++;    
                                            }
                                        }
                                    }
                                
                                    while (lectureNames.length < maxIndex) {
                                        lectureNames.push("Upcoming");
                                    }

                                    if (sendOnlyLast){
                                        return lectureNames[lectureNames.length-1];
                                    }else{
                                        return lectureNames;
                                    }
                                }

                                if (userPlan.Subjects[SubjectID + ' - ' + Teachers[x]]){
                                    let lecturesArray = userPlan.Subjects[SubjectID + ' - ' + Teachers[x]]

                                    if (userPlan.Subjects[SubjectID + ' - ' + Teachers[x]].length === 8 || userPlan.Subjects[SubjectID + ' - ' + Teachers[x]].length > 8){
                                        lecturesArray = userPlan.Subjects[SubjectID + ' - ' + Teachers[x]];
                                    }else if(userPlan.Subjects[SubjectID + ' - ' + Teachers[x]].length < 8){
                                        if (userPlan.Subjects[SubjectID + ' - ' + Teachers[x]][userPlan.Subjects[SubjectID + ' - ' + Teachers[x]].length-1] === "Upcoming"){
                                            lecturesArray = userPlan.Subjects[SubjectID + ' - ' + Teachers[x]];
                                            while (lecturesArray.length < 8) {
                                                lecturesArray.push("Upcoming");
                                            }
                                        }else{
                                            let lastLec = userPlan.Subjects[SubjectID + ' - ' + Teachers[x]][userPlan.Subjects[SubjectID + ' - ' + Teachers[x]].length-1];
                                            let index = 0;
                                            for (let i = 0; i < lectures.length; i++){
                                                const oppName = lectures[i]?.LectureName || lectures[i]?.AssignmentName;
                                                console.log(lastLec, oppName)
                                                if (lastLec === oppName){
                                                    index = i+1;
                                                }
                                            }
                                            
                                            lecturesArray = userPlan.Subjects[SubjectID + ' - ' + Teachers[x]].concat(await search(index));    
                                        }
                                    }

                                    const lecturesArray2 = lecturesArray[lecturesArray.length-1];

                                    newSubjects[SubjectID + " - " + Teachers[x]] = lecturesArray;
                                    LastSubjectsLecture[SubjectID + " - " + Teachers[x]] = lecturesArray2;
                                }else{
                                    const lecturesArray = await search(0);
                                    const lecturesArray2 = await search(0, true);

                                    newSubjects[SubjectID + " - " + Teachers[x]] = lecturesArray;
                                    LastSubjectsLecture[SubjectID + " - " + Teachers[x]] = lecturesArray2;
                                }
                                }
                        }catch{
                            res.send({error: 'something wrong happend!, try again later 500 [purchasePlan]'});
                        }
                    };
    
                    try{
                        await PlansLecturesCollection.replaceOne(userPlan, {phoneNumber, PlanName: plan.PlanName, Subjects: newSubjects, LastSubjectsLecture, SubscriptionDate: new Date()});
                        await AccountsCollection.updateOne(req.userData, {$inc: {WalletBalance: -plan.UserGradePrice}});
                        res.send({success: true});
                    }catch{
                        res.send({error: 'something wrong happend!, try again later 500 [purchasePlan]'});
                    }
                }else{
                    res.send({cannotAfford: true});
                }
            }else{
                res.send({noPlan: true});
            }
        }catch(err){
            res.send({error: 'something wrong happend!, try again later 500 [purchasePlan] [changePlan]'});
        }
    }
})
router.delete('/cancelPlan', checkToken, checkPlan, async (req, res) =>{
    if (req.userPlan){
        try{
            const plan = await PlansLecturesCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}});
            if (plan){
                await PlansLecturesCollection.deleteOne(plan);
                res.send({success: true});
            }else{
                res.send({err: "cannot find the plan to delete!"});
            }
        }catch(err){
            res.send({err});
        }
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
        
                for (let i = 0; i < Object.keys(Subjects).length; i++){
                    const SubjectsArray = Subjects[Object.keys(Subjects)[i]];
                    const Teacher = Object.keys(Subjects)[i].split(" - ")[1];
                    const SubjectID = Object.keys(Subjects)[i].split(" - ")[0];
                    const lastSubjectLecture = req.userPlan.LastSubjectsLecture[Object.keys(Subjects)[i]];
                    
        
                    try{
                        const subjectCollection = Subjects_Database.collection(SubjectID);
                        if (subjectCollection){
                            const lectures = (await subjectCollection.find({}).toArray());
        
                            async function search(indexx, sendOnlyLast) {
                                if (indexx !== "Upcoming"){
                                    const lectureNames = [];
                                    let lecturesFound = 0;
            
                                    for (let z = indexx; z < lectures.length && lecturesFound < 8; z++) {
                                        if ((lectures[z].LectureTeacher && lectures[z].LectureTeacher === Teacher) ||
                                            (lectures[z].AssignmentTeacher && lectures[z].AssignmentTeacher === Teacher)) {
                                            const lecName = await lectures[z]?.LectureName || await lectures[z]?.AssignmentName;
                                            lectureNames.push(lecName);
                                            lecturesFound++;
                                        }
                                    }
                                
                                    while (lectureNames.length < 8) {
                                        lectureNames.push("Upcoming");
                                    }
                                    
                                    if (sendOnlyLast === true){
                                        return lectureNames[lectureNames.length-1];
                                    }else{
                                        return lectureNames;
                                    }    
                                }else{
                                    const lectureNames = [];
        
                                    while (lectureNames.length < 8) {
                                        lectureNames.push("Upcoming");
                                    }
        
                                    if (sendOnlyLast === true){
                                        return lectureNames[lectureNames.length-1];
                                    }else{
                                        return lectureNames;
                                    }    
                                }
                            }
        
                            let index;
                            // getting the index of lastSubjectLecture
                            for (let i = 0; i < lectures.length; i++){
                                const lecName = await lectures[i]?.LectureName || await lectures[i]?.AssignmentName;
                                if (lastSubjectLecture === lecName){
                                    index = i+1;
                                    break;
                                }
                            }
                            if (index == undefined){
                                index = "Upcoming";
                            }
                            const lecturesArray = await search(index);
                            const lecturesArray2 = await search(index, true);
                            
                            try{
                                await PlansLecturesCollection.updateOne(
                                    await PlansLecturesCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}}),
                                    { $push: { [`Subjects.${Object.keys(Subjects)[i]}`]: { $each: lecturesArray } } }
                                );
                                await PlansLecturesCollection.updateOne(
                                    await PlansLecturesCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}}),
                                    { $set: { [`LastSubjectsLecture.${Object.keys(Subjects)[i]}`]: lecturesArray2 } }
                                );
                                await PlansLecturesCollection.updateOne(
                                    await PlansLecturesCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}}),
                                    { $set: { SubscriptionDate: new Date() } }
                                );
                            }catch(err){
                                res.send({err});
                            }
                        }
                    }catch(err){
                        res.send({err});
                    }
                }
                res.send({success: true})
    }
})

module.exports = router;