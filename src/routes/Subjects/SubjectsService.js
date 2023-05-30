const express = require('express');
const router = express.Router();
const path = require('path');
const jwt = require('jsonwebtoken');
const datefns = require('date-fns');
const publicDirectory = path.join(__dirname, '../../../public');
const {AccountsCollection, GradesCollection, Subjects_Database, TeachersCollection, BoughtLecturesCollection} = require('../../mongoDB');

function TranslateGrade(Grade){
    switch(Grade){
        case "middleFirst":
            return "1P";
            break;
        case "middleSecond":
            return "2P";
            break;
        case "middleThird":
            return "3P";
            break;
        case "secondaryOne":
            return "1S";
            break;
        case "secondaryTwo":
            return "2S";
            break;
        case "secondaryThree":
            return "3S";
            break;
    }
}

router.get('/', (req, res) =>{
    res.render('MySubjects.hbs');
})
router.get('/videoTest', (req, res) => {
    res.sendFile(path.join(publicDirectory, 'test.html'));
})

router.get('/lecture/redirector', async (req, res) => {
    // Check that subjectID is valid
    const AllSubjects = await Subjects_Database.listCollections().toArray();
    for (let i =0; i < AllSubjects.length; i++){
        if (req.query.subjectID === AllSubjects[i].name){
            // subjectID Validated
            
            const result = await Subjects_Database.collection(AllSubjects[i].name).findOne({LectureName: {$eq: req.query.LectureName}});
            if (result) {
                // Lecture Name Validated
                const billingList = await BoughtLecturesCollection.find({LectureName: {$eq: req.query.LectureName}, phoneNumber: {$eq: req.query.phoneNumber}}).toArray();
                for (let x = 0; x < billingList.length; x++){
                    if (billingList[x].LectureRemainingTime !== process.env.REMAINING_TIME_FINISHED){
                        // Bought
                        res.send({success: true});
                        break;
                    }else if(billingList[x].LectureRemainingTime === process.env.REMAINING_TIME_FINISHED && billingList[x].HomeworkFinished === false){
                        // Homework
                        res.send({Homework: true});
                        break;
                    }else if(billingList[x].LectureRemainingTime === process.env.REMAINING_TIME_FINISHED && billingList[x].HomeworkFinished === true && x+1 === billingList.length){
                        // Buy
                        res.send({failed: true});
                    }
                }
            }else{
                // Lecture Name is not valid
                res.send({failed: true});
            }
            break;
        } else if(req.query.subjectID !== AllSubjects[i].name && i+1 === AllSubjects.length){
            // subjectID is not valid
            console.log(req.query.subjectID, AllSubjects[i].name)
            res.send({failed: true});
        }
    }
})

router.get('/lecture', async (req, res) => {
    const subjectID = Object.keys(req.query)[0];
    const LectureName = Object.keys(req.query)[1];
    const SubjectCollection = Subjects_Database.collection(subjectID);

    if (Object.keys(req.query)[2] && Object.keys(req.query)[2] === "HomeworkTRUE"){
        res.render('HomeworkPage.hbs')
    }else{
        // Get lecture content from the database
        const LectureDocument = await SubjectCollection.findOne({LectureName: {$eq: LectureName}});
        if (LectureDocument){
            res.render('LecturePage.hbs', {
                LectureContent: LectureDocument.LectureContent,
                LectureName
            });
        }else{
            res.status(500).send({err: 'cannot find the lecture!'});
        }
    }
})

router.get('/lecture/loadRemainingTime', async (req, res) => {
    const LectureName = Object.keys(req.query)[1];
    const phoneNumber = Object.keys(req.query)[0];

    const billingLec = await BoughtLecturesCollection.findOne({LectureName: {$eq: LectureName}, phoneNumber: {$eq: phoneNumber}, LectureRemainingTime: {$ne: process.env.REMAINING_TIME_FINISHED}});
    if (billingLec){
        res.send({RemainingTime: billingLec.LectureRemainingTime});
    }else{
        res.send({error: true});
    }
})

router.put('/lecture', async (req, res) => {
    // Save the remaining time
    const RemainingTime = req.body.RemainingTime;
    const phoneNumber = req.body.phoneNumber;
    const LectureName = req.body.LectureName;
    
    const billingLec = await BoughtLecturesCollection.findOne({LectureName: {$eq: LectureName}, phoneNumber: {$eq: phoneNumber}, LectureRemainingTime: {$ne: process.env.REMAINING_TIME_FINISHED}});
    if (billingLec){
        BoughtLecturesCollection.updateOne(billingLec, {$set:{LectureRemainingTime: RemainingTime}});
        res.send({success: true});
    }else{
        res.send({error: true});
    }
})

router.post('/lecture', async (req, res) => {
    try{
        // Withdraw from user balance
        const UserData = await AccountsCollection.findOne({phoneNumber: {$eq: req.body.phoneNumber}});
        if (UserData){
            await BoughtLecturesCollection.insertOne({
                phoneNumber: req.body.phoneNumber,
                LectureName: req.body.LectureName,
                LecturePrice: Number(req.body.LecturePrice),
                LectureCollection: req.body.LectureCollection,
                LectureEstimatedTime: req.body.LectureEstimatedTime,
                LectureRemainingTime: req.body.LectureEstimatedTime,
                HomeworkFinished: false
            });
            
            AccountsCollection.updateOne(UserData, {$inc:{WalletBalance: Number(-req.body.LecturePrice)}});
            res.send({success: true});
        }else{
            res.status(500).send({err: 'error while finding the account!'});
        }
    }catch(err){
        res.status(500).send(err);
    }
})
router.get('/getButtonSort', async (req, res) => {
    var ButtonSort = [];
    const SubjectCollection = Subjects_Database.collection(req.query.subjectID);
    const Lectures = await SubjectCollection.find({}).toArray();
    const UserData = await AccountsCollection.findOne({phoneNumber: {$eq: req.query.phoneNumber}});

    for (let x = 0; x < Lectures.length; x++){
        const boughtOrNot = await BoughtLecturesCollection.findOne({LectureName: {$eq: Lectures[x].LectureName}, phoneNumber: {$eq: UserData.phoneNumber}, LectureRemainingTime: {$ne: process.env.REMAINING_TIME_FINISHED}});
        if (boughtOrNot){
            ButtonSort.push("Bought");
        }else{
            const HomeworkCheck = await BoughtLecturesCollection.findOne({LectureName: {$eq: Lectures[x].LectureName}, phoneNumber: {$eq: UserData.phoneNumber}, LectureRemainingTime: {$eq: process.env.REMAINING_TIME_FINISHED}, HomeworkFinished: {$eq: false}});
            if (HomeworkCheck){
                ButtonSort.push("Homework");
            }else{
                ButtonSort.push("Buy");
            }
        }
    }

    res.send({ButtonSort});
})
router.get('/:subjectID&:token', async (req, res) => {
    //const Result = await Subjects_Database.listCollections().toArray();
    const token = req.params.token;
    const subjectID = req.params.subjectID;

    try{
        const stringifiedToken = await jwt.verify(token, process.env.JWT_SECRET_KEY);
        try{
            const UserData = await AccountsCollection.findOne({phoneNumber: {$eq: stringifiedToken.phoneNumber}});
            if (UserData){
                const LanguageSection = UserData.LanguageSection;
                const StudyingSection = UserData.StudyingSection;
                var Grade = TranslateGrade(UserData.Grade);

                const RequiredSubjects = await GradesCollection.findOne({Grade: {$eq: Grade}, StudyingSection: {$eq: StudyingSection}, LanguageSection: {$eq: LanguageSection}});
                for (let i = 0; i < Object.values(RequiredSubjects.Subjects).length; i++){
                    if (Object.keys(RequiredSubjects.Subjects)[i] === subjectID){
                        const SubjectCollection = Subjects_Database.collection(subjectID);
                        const TeacherObject = await TeachersCollection.find({[`Subjects.${subjectID}`]: {$exists: true}}).toArray();

                        const Lectures = await SubjectCollection.find({}).toArray();
                        const WalletBalance = UserData.WalletBalance;

                        res.render('SubjectPage.hbs', {SubjectName: Object.values(RequiredSubjects.Subjects)[i],
                                TeacherName: TeacherObject[0].Name,
                                TeacherDescription: TeacherObject[0].JobDescription,
                                Lectures,
                                WalletBalance
                            });
                        break;
                    }else if(Object.keys(RequiredSubjects.Subjects)[i] !== subjectID && i+1 === Object.values(RequiredSubjects.Subjects).length){
                        res.sendFile(path.join(publicDirectory, '404Page.html'));
                    }
                }
            }else{
                // Error happened while collecting the user data
                res.sendFile(path.join(publicDirectory, '404Page.html'));
            }
        }catch(err){
            console.log(err)
            res.sendFile(path.join(publicDirectory, '404Page.html'));
        }
        
    }catch(err){
        // token is invalid
        res.sendFile(path.join(publicDirectory, '404Page.html'));
    }
})

router.post('/', (req, res) =>{
    const UserData = req.body;

    const LanguageSection = UserData.LanguageSection;
    const StudyingSection = UserData.StudyingSection;
    var GradeVal = TranslateGrade(UserData.Grade);

    GradesCollection.findOne({Grade: {$eq: GradeVal}, LanguageSection: {$eq: LanguageSection}, StudyingSection: {$eq: StudyingSection}}).then(response => {
        res.send(response);
    }).catch(err => console.log(err));
})

module.exports = router;