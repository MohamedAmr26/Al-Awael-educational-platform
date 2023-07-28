const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const datefns = require('date-fns');
const path = require('path');
const publicDirectory = path.join(__dirname, '../../../public');
const {AccountsCollection, PlansLecturesCollection, GradesCollection, Subjects_Database, TeachersCollection, BoughtLecturesCollection} = require('../../mongoDB');
require('dotenv').config();
const cookieParser = require('cookie-parser');

async function checkToken(req, res, next){
    try{
        const stringifiedToken = jwt.verify(req.cookies.token, process.env.JWT_SECRET_KEY);
        req.decoded = stringifiedToken;
        // Optional (Get user data)
        req.userData = await AccountsCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}});

        next();
    }catch{
        res.redirect('/mySubjects');
    }
}

async function getUserDataFromToken(token){
    try{
        const stringifiedToken = await jwt.verify(token, process.env.JWT_SECRET_KEY);
        return stringifiedToken;
    }catch(err){
        return {error: true};
    }
}

async function checkLecture(req, res, next){
    try{
        const billingLec = await BoughtLecturesCollection.findOne({LectureName: {$eq: req.params.LectureName}, phoneNumber: {$eq: req.decoded.phoneNumber}, HomeworkFinished: {$eq: false}});
        if (billingLec === null){
            req.result = "noLecture";
        }else{
            if (billingLec.LectureRemainingTime === process.env.REMAINING_TIME_FINISHED){
                req.result = "homeworkMode";
            }else{
                req.result = "watchingMode";
            }
        }
        next();
    }catch(err){
        res.sendFile(path.join(publicDirectory, '404Page.html'));
        next();
    }
}

router.get('/checkAfford/:SubjectID/:LectureName', checkToken, async (req, res) => {
    const {SubjectID, LectureName} = req.params;
    const {WalletBalance, phoneNumber} = req.userData;
    const subjectCollection = Subjects_Database.collection(SubjectID);

    try{
        const lecture = await subjectCollection.findOne({LectureName: {$eq: LectureName}});
        if (lecture){
            if (WalletBalance >= lecture.LecturePrice){
                try{
                    const doc = await PlansLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}});
                    if (doc){
                        Object.keys(doc.Subjects).forEach((ele, index) => {
                            if (ele === SubjectID){
                                if (Object.values(doc.Subjects)[index].includes(LectureName) == true){
                                    res.send({lectureInPlan: true});
                                }else{
                                    if(index+1 === Object.keys(doc.Subjects).length){
                                        res.send({success: true});
                                    }
                                }    
                            }
                        })
                    }else{
                        res.send({success: true});
                    }
                }catch(err){
                    res.status(500).send(err);
                }
            }else{
                res.send({fail: true})
            }
        }else{
            res.status(404);
        }
    }catch(err){
        res.send(err).status(500);
    }
})

router.get('/homeWorkReport', (req, res) => {
    const AnswersCorrection = req.query.AnswersCorrection;
    const UnmarkedAnswers = req.query.UnmarkedAnswers;
    
    res.render('HomeworkPageReport.hbs');
})

router.get('/loadRemainingTime', checkToken, async (req, res) => {
    const LectureName = Object.keys(req.query)[1];
    const phoneNumber = Object.keys(req.query)[0];

    const billingLec = await BoughtLecturesCollection.findOne({LectureName: {$eq: LectureName}, phoneNumber: {$eq: phoneNumber}, LectureRemainingTime: {$ne: process.env.REMAINING_TIME_FINISHED}});
    if (billingLec){
        res.send({RemainingTime: billingLec.LectureRemainingTime});
    }else{
        res.send({error: true});
    }
})

router.put('/', checkToken, async (req, res) => {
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

async function checkPlan(req, res, next){
    try{
        const doc = await PlansLecturesCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}});
        if (doc){
            Object.keys(doc.Subjects).forEach((ele, index) => {
                if (ele === req.body.LectureCollection){
                    if (Object.values(doc.Subjects)[index].includes(req.body.LectureName) == true){
                        req.inPlan = true;
                        next();
                    }else{
                        if(index+1 === Object.keys(doc.Subjects).length){
                            req.normal = true;
                            next();
                        }
                    }    
                }
            })
        }else{
            req.normal = true;
            next();
        }
    }catch(err){
        res.status(500).send(err);
    }
}

router.post('/', checkToken, checkPlan, async (req, res) => {
    async function insertBoughtLecture(value){
        await BoughtLecturesCollection.insertOne({
            phoneNumber: req.body.phoneNumber,
            LectureName: req.body.LectureName,
            LectureTeacher: req.body.LectureTeacher,
            LecturePrice: Number(req.body.LecturePrice),
            LectureCollection: req.body.LectureCollection,
            LectureEstimatedTime: req.body.LectureEstimatedTime,
            LectureRemainingTime: req.body.LectureEstimatedTime,
            HomeworkFinished: false,
            HomeworkScore: '',
            PlanLecture: value
        });
    }

    try{
        // Withdraw from user balance
        if (req.normal){
            await insertBoughtLecture(false);
            AccountsCollection.updateOne(req.userData, {$inc:{WalletBalance: Number(-req.body.LecturePrice)}});
            res.send({success: true});
        }else{
            const doc = await PlansLecturesCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}});
            if (doc){
                await insertBoughtLecture(true);
                PlansLecturesCollection.updateOne(doc, {$pull:{[`Subjects.${req.body.LectureCollection}`]: {$eq: req.body.LectureName}}});
                res.send({success: true});
            }else{
                res.status(404);
            }
        }
    }catch(err){
        res.status(500).send(err);
    }
})

router.get('/loadHomework', async (req, res) => {
    const subjectID = req.query.subjectID;
    const LectureName = req.query.LectureName;
    const token = req.cookies.token;

    // Decode the token, catch any error to know whether token is right or not
    // List subjects collections and check if the subjectID query is available between the collections
    // Find the LectureName query between Subject documents, catch any errors
    // Get Questions from 'LectureHomework' document
    // Get Question Images from 'LectureHomeworkImageURLs'
    // Send them to the response to the client
    
    try{
        const stringifiedToken = await getUserDataFromToken(token);
        if (stringifiedToken.error){return res.status(401).send(' .something wrong, try again!')};
            const AllSubjects = await Subjects_Database.listCollections().toArray();
    
            for (let i =0; i < AllSubjects.length; i++){
                if (subjectID === AllSubjects[i].name){
                    try{
                        const Lecture = await Subjects_Database.collection(AllSubjects[i].name).findOne({LectureName: {$eq: LectureName}});
                        var Homework = Lecture.LectureHomework;
                        var HomeworkImageURLs = Lecture.LectureHomeworkImageURLs;
                        res.send({Homework, HomeworkImageURLs});
                    }catch(err){
                        res.status(401).send(' .something wrong, try again!');
                    }
                    break;
                }else if(i+1 === AllSubjects.length && subjectID != AllSubjects[i].name){
                    res.status(401).send(', subjectID is invalid!');
                }
            }    
    }catch(err){
        res.status(401).send(' ,refresh and try again!');
    }
})

router.put('/loadHomework', checkToken, async (req, res) => {
    const homeworkScore = req.body.HomeworkScore;
    const lectureName = req.body.LectureName;
    const phoneNumber = req.decoded.phoneNumber;

    try{
        const billingLec = await BoughtLecturesCollection.findOne({LectureName: {$eq: lectureName}, phoneNumber: {$eq: phoneNumber}, LectureRemainingTime: {$eq: process.env.REMAINING_TIME_FINISHED}, HomeworkFinished: {$eq: false}});

        if (billingLec){
            BoughtLecturesCollection.updateOne(billingLec, {$set:{HomeworkFinished: true, HomeworkScore: homeworkScore}});
            res.send({success: true});
        }else{
            res.status(401).send(err+ ' , the lecture is not available!');
        }
    }catch(err){
        res.status(401).send(err+ ' , problem in searching for user bought lecture!');
    }
})

router.get('/checkCurrentLecture', checkToken, async (req, res) => {
    const phoneNumber = req.decoded.phoneNumber;

    try{
        const billingLec = await BoughtLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}, HomeworkFinished: {$eq: false}});
        if (billingLec){
            // User has an ongoing lecture (unfinished homework)
            res.send({fail: true});
        }else{
            // User is not in a lecture
            res.send({success: true});
        }
    }catch(err){
        res.status(404).send(err+ ' , problem in searching for user bought lecture!');
    }
});

router.get('/toHomework', checkToken, async (req, res) => {
    const phoneNumber = req.query.phoneNumber;
    const LectureName = req.query.LectureName;

    const billingLec = await BoughtLecturesCollection.findOne({LectureName: {$eq: LectureName}, phoneNumber: {$eq: phoneNumber}, HomeworkFinished: {$eq: false}});
    if (billingLec){
        BoughtLecturesCollection.updateOne(billingLec, {$set:{LectureRemainingTime: process.env.REMAINING_TIME_FINISHED}});
        res.send({success: true});
    }else{
        res.send({error: true});
    }
})

router.get('/:subjectID/:LectureName', checkToken, checkLecture, async (req, res) => {
    const subjectID = req.params.subjectID;
    const LectureName = req.params.LectureName;
    const SubjectCollection = Subjects_Database.collection(subjectID);
    if (req.result === "homeworkMode"){
        res.render('HomeworkPage.hbs', {LectureName})
    }else if(req.result === "watchingMode"){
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
    }else{
        res.redirect('/');
    }
})

module.exports = router;