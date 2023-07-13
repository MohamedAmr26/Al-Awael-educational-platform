const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const datefns = require('date-fns');
const path = require('path');
const publicDirectory = path.join(__dirname, '../../../public');
const {AccountsCollection, GradesCollection, Subjects_Database, TeachersCollection, BoughtLecturesCollection} = require('../../mongoDB');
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

async function assignChecking(req, res, next){
    const {Grade, phoneNumber} = req.userData;
    const TranslatedGrade = TranslateGrade(Grade);
    const {SubjectID, AssignmentName} = req.params;

    if (SubjectID.slice(0, 2) === TranslatedGrade){
        if ((await Subjects_Database.listCollections().toArray()).map(c => c.name).includes(SubjectID)){
            
            try{
                const BoughtAssignments = await BoughtLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}, AssignmentName: {$eq: AssignmentName}, AssignmentFinished: {$eq: false}});
                if (BoughtAssignments){
                    const assignmentDocument = await Subjects_Database.collection(SubjectID).findOne({AssignmentName: {$eq: AssignmentName}});
                    req.done = true;
                    req.assignmentDocument = assignmentDocument;
                    next();
                }else{
                    res.sendFile(path.join(publicDirectory, '404Page.html'));
                    next();
                }
            }catch{
                res.sendFile(path.join(publicDirectory, '404Page.html'));
                next();
            }
        }else{
            res.sendFile(path.join(publicDirectory, '404Page.html'));
            next();
        }
    }else{
        res.sendFile(path.join(publicDirectory, '404Page.html'));
        next();
    }
}
router.get('/:SubjectID/:AssignmentName/exercise', checkToken, assignChecking, async (req, res) => {
    const {Grade, phoneNumber} = req.userData;
    const TranslatedGrade = TranslateGrade(Grade);
    const {SubjectID, AssignmentName} = req.params;

    if (req.done){
        res.render('AssignmentExercise.hbs',{AssignmentName});
    }
})

router.get('/checkAfford/:SubjectID/:AssignmentName', checkToken, async (req, res) => {
    const {SubjectID, AssignmentName} = req.params;
    const {WalletBalance, phoneNumber} = req.userData;
    const subjectCollection = Subjects_Database.collection(SubjectID);

    try{
        const assignment = await subjectCollection.findOne({AssignmentName: {$eq: AssignmentName}});
        if (assignment){
            if (assignment.AssignmentPrice <= WalletBalance){
                CheckAlreadyIn();
            }else{
                res.send({noBalance: true})
            }

        }else{
            res.status(404);
        }
    }catch(err){
        res.send(err).status(500);
    }

    async function CheckAlreadyIn(){
        try{
            const BoughtAssignment = await BoughtLecturesCollection.findOne({AssignmentName: {$eq: AssignmentName}, phoneNumber: {$eq: phoneNumber}, AssignmentFinished: {$eq: false}});
            if (BoughtAssignment){
                res.send({alreadyIn: true});
            }else{
                res.send({success: true});
            }
        }catch(err){
            res.send(err).status(500);
        }
    }
})
router.post('/purchaseAssignment', checkToken, async (req, res) => {
    const {AssignmentName, SubjectID} = req.body;
    const {phoneNumber} = req.decoded;
    const subjectCollection = Subjects_Database.collection(SubjectID);

    // get the assignment document
    try{
        const assignmentDocument = await subjectCollection.findOne({AssignmentName: {$eq: AssignmentName}});

        if (assignmentDocument !== null){
            // decrease wallet balance
            AccountsCollection.updateOne(req.userData, {$inc:{WalletBalance: parseInt(-assignmentDocument.AssignmentPrice)}});

            try{
                await BoughtLecturesCollection.insertOne({
                    phoneNumber,
                    AssignmentName,
                    AssignmentPrice: assignmentDocument.AssignmentPrice,
                    AssignmentCollection: SubjectID,
                    AssignmentLength: assignmentDocument.AssignmentLength,
                    AssignmentFinished: false,
                    AssignmentScore: '0/0'
                })
                res.send({success: true});
            }catch(err){
                res.send(err).status(500);
            }

        }else{res.send(err).status(404);}
    }catch(err){
        res.send(err).status(500);
    }
})
router.get('/:SubjectID/:AssignmentName', checkToken, assignChecking, async (req, res) => {
    const {Grade, phoneNumber} = req.userData;
    const TranslatedGrade = TranslateGrade(Grade);
    const {SubjectID, AssignmentName} = req.params;

    if (req.done){
        res.render('AssignmentDash.hbs', {
            AssignmentName,
            AssignmentLength: req.assignmentDocument.AssignmentLength,
            QuestionsNumber: Object.keys(req.assignmentDocument.AssignmentContent).length,
            TriesNumber: req.assignmentDocument.TriesNumber,
            MinimumRate: req.assignmentDocument.MinimumRate
        });
    }
})
router.get('/getButtonSort', checkToken, async (req, res) => {
    const {Grade, phoneNumber} = req.userData;
    const {SubjectID} = req.query;
    let ButtonSort = [];
    const SubjectCollection = Subjects_Database.collection(SubjectID);
    const Assignments = (await SubjectCollection.find({}).toArray()).filter((ele) => {return ele.AssignmentName});

    Assignments.forEach(async (ele, x) => {
        const boughtOrNot = await BoughtLecturesCollection.findOne({AssignmentName: {$eq: Assignments[x].AssignmentName}, phoneNumber: {$eq: phoneNumber}, AssignmentFinished: {$eq: false}});
        if (boughtOrNot){
            ButtonSort.push("Bought");
        }else{
            ButtonSort.push("Buy");
        }

        if (x+1 === Assignments.length){
            res.send({ButtonSort});
        }
    })
})
router.get('/:SubjectID/:AssignmentName/loadAssignment', checkToken, assignChecking, async (req, res) => {
    const {Grade, phoneNumber} = req.userData;
    const TranslatedGrade = TranslateGrade(Grade);
    const {SubjectID, AssignmentName} = req.params;

    if (req.done){
        res.send({assignmentDocument: req.assignmentDocument});
    }
})

module.exports = router;