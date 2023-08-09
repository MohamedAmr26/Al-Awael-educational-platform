const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const datefns = require('date-fns');
const path = require('path');
const publicDirectory = path.join(__dirname, '../../../public');
const {AccountsCollection, PlansLecturesCollection, GradesCollection, Subjects_Database, TeachersCollection, BoughtLecturesCollection} = require('../../mongoDB');
require('dotenv').config();
const cookieParser = require('cookie-parser');
const {TranslateGrade} = require('../../TranslateGrade');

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
        const BoughtAssignments = await BoughtLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}, AssignmentName: {$eq: AssignmentName}, AssignmentFinished: {$eq: false}, AssignmentScore: {$eq: '0/0'}});
        if (BoughtAssignments){
            res.render('AssignmentExercise.hbs',{AssignmentName, AssignmentLength: req.assignmentDocument.AssignmentLength});
        }else{
            const BoughtAssignments2 = await BoughtLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}, AssignmentName: {$eq: AssignmentName}, AssignmentFinished: {$eq: false}, AssignmentScore: {$ne: '0/0'}});
            if (BoughtAssignments2){
                const ScorePercentage = parseInt((BoughtAssignments2.AssignmentScore.split('/')[1]*100)/BoughtAssignments2.AssignmentScore.split('/')[0]);
                if (ScorePercentage >= parseInt(BoughtAssignments2.MinimumRate)){
                    res.redirect(`/assignment/${SubjectID}/${AssignmentName}/${BoughtAssignments2.AssignmentScore.split('/').join('&')}/result`)
                }
                else{
                    if (BoughtAssignments2.AlterAssignmentScore !== "0/0"){
                        res.redirect(`/assignment/${SubjectID}/${AssignmentName}/${BoughtAssignments2.AlterAssignmentScore.split('/').join('&')}/result`)
                    }else{
                        res.render('AssignmentExercise.hbs',{AssignmentName, AssignmentLength: req.assignmentDocument.AssignmentLength});
                    }
                }
            }else{
                res.sendFile(path.join(publicDirectory, '404Page.html'));
            }
        }
    }
})

router.get('/checkAfford/:SubjectID/:AssignmentName', checkToken, async (req, res) => {
    const {SubjectID, AssignmentName} = req.params;
    const {WalletBalance, phoneNumber} = req.userData;
    const subjectCollection = Subjects_Database.collection(SubjectID);

    try{
        const assignment = await subjectCollection.findOne({AssignmentName: {$eq: AssignmentName}});
        console.log(AssignmentName)
        if (assignment){
            const doc = await PlansLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}});
            if (doc && doc.Subjects[SubjectID + ' - ' + assignment.AssignmentTeacher] && doc.Subjects[SubjectID + ' - ' + assignment.AssignmentTeacher].includes(AssignmentName) === true){
                CheckAlreadyIn();
            }else{
                if (assignment.AssignmentPrice <= WalletBalance){
                    const BoughtAssignment = await BoughtLecturesCollection.findOne({AssignmentName: {$eq: AssignmentName}, phoneNumber: {$eq: phoneNumber}, AssignmentFinished: {$eq: true}});
                    if (BoughtAssignment){
                        res.send({alreadyBought: true})
                    }else{
                        CheckAlreadyIn();
                    }
                }else{
                    res.send({noBalance: true})
                }    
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
            const doc = await PlansLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}});
            if (doc && doc.Subjects[SubjectID + ' - ' + assignmentDocument.AssignmentTeacher] && doc.Subjects[SubjectID + ' - ' + assignmentDocument.AssignmentTeacher].includes(AssignmentName) === true){
                PlansLecturesCollection.updateOne(doc, {$pull:{[`Subjects.${SubjectID + ' - ' + assignmentDocument.AssignmentTeacher}`]: {$eq: AssignmentName}}});
            }else{
                // decrease wallet balance
                AccountsCollection.updateOne(req.userData, {$inc:{WalletBalance: parseInt(-assignmentDocument.AssignmentPrice)}});
            }
            let PlanAssignment = false;
            const userPlan = await PlansLecturesCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}});
            if (userPlan && userPlan.Subjects[SubjectID + ' - ' + assignmentDocument.AssignmentTeacher] && userPlan.Subjects[SubjectID + ' - ' + assignmentDocument.AssignmentTeacher].includes(AssignmentName) === true){
                PlanAssignment = true;
            }

            await BoughtLecturesCollection.insertOne({
                phoneNumber,
                AssignmentName,
                AssignmentTeacher: assignmentDocument.AssignmentTeacher,
                AssignmentPrice: assignmentDocument.AssignmentPrice,
                AssignmentCollection: SubjectID,
                AssignmentFinished: false,
                AssignmentScore: "0/0",
                TriesNumber: 0,
                MinimumRate: assignmentDocument.MinimumRate,
                AlterAssignmentScore: "0/0",
                PlanAssignment
            })

            res.send({success: true});
        }else{res.send(err).status(404);}
    }catch(err){
        res.send(err).status(500);
        console.log('yeah')
    }
})
router.get('/:SubjectID/:AssignmentName', checkToken, assignChecking, async (req, res) => {
    const {Grade, phoneNumber} = req.userData;
    const TranslatedGrade = TranslateGrade(Grade);
    const {SubjectID, AssignmentName} = req.params;

    if (req.done){
        const BoughtAssignments = await BoughtLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}, AssignmentName: {$eq: AssignmentName}, AssignmentFinished: {$eq: false}, AssignmentScore: {$eq: '0/0'}});
        if (BoughtAssignments){
            res.render('AssignmentDash.hbs', {
                AssignmentName,
                AssignmentLength: req.assignmentDocument.AssignmentLength,
                QuestionsNumber: Object.keys(req.assignmentDocument.AssignmentContent).length,
                MinimumRate: req.assignmentDocument.MinimumRate,
                Board: true
            });
        }else{
            const BoughtAssignments = await BoughtLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}, AssignmentName: {$eq: AssignmentName}, AssignmentFinished: {$eq: false}, AssignmentScore: {$ne: '0/0'}});
            if (BoughtAssignments){
                res.redirect(`/assignment/${SubjectID}/${AssignmentName}/${BoughtAssignments.AssignmentScore.split('/').join("&")}/result`);
            }else{
                res.sendFile(path.join(publicDirectory, '404Page.html'));
            }
        }
    }
})
router.get('/getButtonSort', checkToken, async (req, res) => {
    const {Grade, phoneNumber} = req.userData;
    const {SubjectID} = req.query;
    let ButtonSort = [];
    const SubjectCollection = Subjects_Database.collection(SubjectID);
    const Assignments = (await SubjectCollection.find({}).toArray()).filter((ele) => {return ele.AssignmentName});

    await Promise.all(
        Assignments.map(async (assign, i) => {
            const boughtOrNot = await BoughtLecturesCollection.findOne({AssignmentName: {$eq: assign.AssignmentName}, phoneNumber: {$eq: phoneNumber}, AssignmentFinished: {$eq: false}});
            if (boughtOrNot && assign.AssignmentName === boughtOrNot.AssignmentName){
                ButtonSort.push("Bought&"+assign.AssignmentName);
            }else{
                const boughtOrNot = await BoughtLecturesCollection.findOne({AssignmentName: {$eq: assign.AssignmentName}, phoneNumber: {$eq: phoneNumber}, AssignmentFinished: {$eq: true}});
                if (!boughtOrNot){
                    try{
                        const doc = await PlansLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}});
                        if (doc){
                            Object.keys(doc.Subjects).forEach((data, index) => {
                                const ele = data.split(" - ")[0];
                                const teacher = data.split(" - ")[1];
                                if (ele === SubjectID){
                                    if (Object.values(doc.Subjects)[index].includes(assign.AssignmentName) == true && assign.AssignmentTeacher === teacher){
                                        ButtonSort.push("Got&"+ assign.AssignmentName);
                                    }else{
                                        if (assign.AssignmentName){
                                            ButtonSort.push("Buy&"+ assign.AssignmentName);
                                        }
                                    }
                                }
                            })
                        }else{
                            ButtonSort.push("Buy&"+ assign.AssignmentName);
                        }
                    }catch(err){
                        console.log(err)
                        res.status(500).send(err);
                    }
                }else{
                    ButtonSort.push("Done&"+ assign.AssignmentName);
                }
            }
        })
    );
    res.send({ButtonSort});
})
router.get('/:SubjectID/:AssignmentName/loadAssignment', checkToken, assignChecking, async (req, res) => {
    const {Grade, phoneNumber} = req.userData;
    const TranslatedGrade = TranslateGrade(Grade);
    const {SubjectID, AssignmentName} = req.params;

    if (req.done){
        const BoughtAssignments = await BoughtLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}, AssignmentName: {$eq: AssignmentName}, AssignmentFinished: {$eq: false}});
        if (BoughtAssignments){
            if (BoughtAssignments.AssignmentScore !== "0/0"){
                res.send({assignmentDocument: req.assignmentDocument, failed: true});
            }else{
                res.send({assignmentDocument: req.assignmentDocument});
            }
        }else{
            res.send({});
        }
    }
})
router.get('/:SubjectID/:AssignmentName/:Score/result', checkToken, assignChecking, async (req, res) => {
    const {phoneNumber} = req.userData;
    const {SubjectID, AssignmentName, Score} = req.params;
    const ScorePercentage = (parseInt(Score.split('&')[1]) * 100)/parseInt(Score.split('&')[0]);

    async function makeItTrue(){
        try{
            const document = await BoughtLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}, AssignmentName: {$eq: AssignmentName}, AssignmentFinished: {$eq: false}, AssignmentScore: {$ne: '0/0'}});
            if (document){
                await BoughtLecturesCollection.updateOne(document, {$set: {AssignmentFinished: true}});
            }else{
                res.status(404).send({err: 'Cannot find the document'});
            }
        }catch(err){
            res.status(500).send(err);
        }
    }

    if (req.done){
        const BoughtAssignments = await BoughtLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}, AssignmentName: {$eq: AssignmentName}, AssignmentFinished: {$eq: false}, AssignmentScore: {$ne: '0/0'}});
        if (BoughtAssignments){

            const document = await BoughtLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}, AssignmentName: {$eq: AssignmentName}, AssignmentFinished: {$eq: false}, AlterAssignmentScore: {$ne: '0/0'}});
            if (document){
                if (ScorePercentage >= req.assignmentDocument.MinimumRate){
                    res.render('AssignmentDash.hbs', {
                        AssignmentName,
                        AssignmentLength: req.assignmentDocument.AssignmentLength,
                        QuestionsNumber: Object.keys(req.assignmentDocument.AlterAssignmentContent).length,
                        MinimumRate: req.assignmentDocument.MinimumRate,
                        Passed: true,
                        ScorePercentage,
                        CorrectAnswers: Score.split('&')[1]
                    });
                    makeItTrue();
                }else{
                    res.render('AssignmentDash.hbs', {
                        AssignmentName,
                        AssignmentLength: req.assignmentDocument.AssignmentLength,
                        QuestionsNumber: Object.keys(req.assignmentDocument.AlterAssignmentContent).length,
                        MinimumRate: req.assignmentDocument.MinimumRate,
                        Failed2: true,
                        ScorePercentage,
                        CorrectAnswers: Score.split('&')[1]
                    });
                    makeItTrue();
                }    
            }else{
                if (ScorePercentage >= req.assignmentDocument.MinimumRate){
                    res.render('AssignmentDash.hbs', {
                        AssignmentName,
                        AssignmentLength: req.assignmentDocument.AssignmentLength,
                        QuestionsNumber: Object.keys(req.assignmentDocument.AssignmentContent).length,
                        MinimumRate: req.assignmentDocument.MinimumRate,
                        Passed: true,
                        ScorePercentage,
                        CorrectAnswers: Score.split('&')[1]
                    });
                    makeItTrue();
                }else{
                    res.render('AssignmentDash.hbs', {
                        AssignmentName,
                        AssignmentLength: req.assignmentDocument.AssignmentLength,
                        QuestionsNumber: Object.keys(req.assignmentDocument.AssignmentContent).length,
                        MinimumRate: req.assignmentDocument.MinimumRate,
                        Failed: true,
                        ScorePercentage,
                        CorrectAnswers: Score.split('&')[1]
                    });
                }    
            }
        }else{
            res.sendFile(path.join(publicDirectory, '404Page.html'));
        }
    }
})
router.get('/:SubjectID/:AssignmentName/:Score/sendResult', checkToken, assignChecking, async (req, res) => {
    const {phoneNumber} = req.userData;
    const {SubjectID, AssignmentName, Score} = req.params;

    if (req.done){
        try{
            const document = await BoughtLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}, AssignmentName: {$eq: AssignmentName}, AssignmentFinished: {$eq: false}, AssignmentScore: {$eq: '0/0'}});
            if (document){
                await BoughtLecturesCollection.updateOne(document, {$set: {AssignmentScore: Score.split('&').join("/")}});
                res.send({success: true})
            }else{
                const document = await BoughtLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}, AssignmentName: {$eq: AssignmentName}, AssignmentFinished: {$eq: false}, AssignmentScore: {$ne: '0/0'}});
                if (document){
                    await BoughtLecturesCollection.updateOne(document, {$set: {AlterAssignmentScore: Score.split('&').join("/"), TriesNumber: 1}});
                    res.send({success: true})
                }else{
                    console.log('yeah here')
                    res.status(404).send({err: 'Cannot find the document'});
                }
            }
        }catch(err){
            res.status(500).send(err);
        }
    }
})

module.exports = router;