const express = require('express');
const router = express.Router();
const path = require('path');
const jwt = require('jsonwebtoken');
const datefns = require('date-fns');
const cookieParser = require('cookie-parser');
const publicDirectory = path.join(__dirname, '../../../public');
const {AccountsCollection, PlansLecturesCollection, GradesCollection, Subjects_Database, TeachersCollection, BoughtLecturesCollection} = require('../../mongoDB');
require('dotenv').config();
const {TranslateGrade} = require('../../TranslateGrade');
const {format, formatDistance, formatDistanceToNowStrict, formatRelative, subDays, parseISO} = require('date-fns');

function checkToken(req, res, next){
    try{
        const stringifiedToken = jwt.verify(req.cookies.token, process.env.JWT_SECRET_KEY);
        req.decoded = stringifiedToken;
        next();
    }catch{
        res.redirect('/');
    }
}
async function getCurrentLectureAssignment(req, res, next){
    const billingLec = await BoughtLecturesCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}, HomeworkFinished: {$eq: false}});
    if (billingLec){
        req.currentLectureAssignment = '/mySubjects/'+billingLec.LectureCollection;
        next();
    }else{
        const billingAssignment = await BoughtLecturesCollection.findOne({phoneNumber: {$eq: req.decoded.phoneNumber}, AssignmentFinished: {$eq: false}});
        if (billingAssignment){
            req.currentLectureAssignment = '/mySubjects/'+billingAssignment.AssignmentCollection;
            next();
        }else{
            req.currentLectureAssignment = null;
            next();
        }    
    }
}
async function checkPlanExpired(req, res, next){
    if (!req.cookies.token) {return next()}
    try{
        const stringifiedToken = jwt.verify(req.cookies.token, process.env.JWT_SECRET_KEY);
        req.decoded = stringifiedToken;
        req.phoneNumber = stringifiedToken.phoneNumber;

        const userPlan = await PlansLecturesCollection.findOne({phoneNumber: {$eq: req.phoneNumber}});
        if (userPlan && Number(String(formatDistanceToNowStrict(new Date(userPlan.SubscriptionDate), {includeSeconds: false, unit: 'day'})).split(" ")[0]) >= 30){
            req.planExpired = true;
            next();
        }else{
            next();
        }
    }catch{
        res.send({error: "error in checkPlanExpired"})
    }
}

router.get('/', checkPlanExpired, checkToken, getCurrentLectureAssignment, (req, res) =>{
    res.render('MySubjects.hbs', {
        currentLectureAssignmentStatus: '',
        currentLectureAssignmentLink: req?.currentLectureAssignment || null,
        planExpired: req.planExpired
    });
})
router.get('/getButtonSort/:SubjectID/:LectureName', checkToken, async (req, res) => {
    const {SubjectID, LectureName} = req.params;
    const {phoneNumber} = req.decoded;

    try{
        const SubjectCollection = Subjects_Database.collection(SubjectID);
        const LectureBase = await SubjectCollection.findOne({LectureName: {$eq: LectureName}});
        const SearchUnfinishedBoughtLectures = await BoughtLecturesCollection.findOne({LectureName: {$eq: LectureName}, phoneNumber: {$eq: phoneNumber}, HomeworkFinished: {$eq: false}});
        const userPlan = await PlansLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}});
    
        if (LectureBase && LectureBase.LectureName){
            if (userPlan && userPlan.phoneNumber && userPlan.Subjects[SubjectID + " - " + LectureBase.LectureTeacher] && userPlan.Subjects[SubjectID + " - " + LectureBase.LectureTeacher].includes(LectureName) === true){
                // in-plan lecture
                res.send({GotButton: true});
            }else{
                if (SearchUnfinishedBoughtLectures && SearchUnfinishedBoughtLectures.LectureName){
                    if (SearchUnfinishedBoughtLectures.LectureRemainingTime === "00:00:01"){
                        // lecture finished but there's homework to do
                        res.send({HomeworkButton: true});
                    }else{
                        // lecture that didn't finish yet
                        res.send({BoughtButton: true});
                    }
                }else{
                    // buy a new lecture
                    res.send({BuyButton: true});
                }
            }    
        }    
    }catch(err){
        res.send({err});
    }
})
router.get('/:subjectID', checkPlanExpired, checkToken, getCurrentLectureAssignment, async (req, res) => {
    //const Result = await Subjects_Database.listCollections().toArray();
    const token = req.cookies.token;
    const subjectID = req.params.subjectID;
    try{
        const stringifiedToken = jwt.verify(token, process.env.JWT_SECRET_KEY);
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
                        const Teachers = await TeachersCollection.find({[`Subjects.${subjectID}`]: {$exists: true}}).toArray();
                        let Lectures = (await SubjectCollection.find({}).toArray()).map((ele, index) => {return ele.AssignmentName? index : ele });
                        const Assignments = (await SubjectCollection.find({}).toArray()).filter((ele) => {return !ele.LectureName});
                        const WalletBalance = UserData.WalletBalance;

                        for (const ele of Lectures){
                            const num = await BoughtLecturesCollection.find({phoneNumber: {$eq: req.decoded.phoneNumber}, HomeworkFinished: {$eq: true}, LectureName: {$eq: ele.LectureName}}).toArray();
                            ele.PurchesesNumber = num.length;
                        }

                        res.render('SubjectPage.hbs', {
                                SubjectName: Object.values(RequiredSubjects.Subjects)[i],
                                Teachers,
                                Lectures,
                                Assignments,
                                WalletBalance,
                                videoID: 'f5130cb4-fc08-4c02-b6ed-1ecfd8d3240e',
                                collectionID: '148412',
                                currentLectureAssignmentStatus: '',
                                currentLectureAssignmentLink: req.currentLectureAssignment,
                                planExpired: req.planExpired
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
    }).catch(err => res.send(err).status(500));
})

router.get('/getPlansData/:SubjectID', checkToken, async (req, res) =>{
    const {SubjectID} = req.params;
    const {phoneNumber} = req.decoded;

    try{
        const doc = await PlansLecturesCollection.findOne({phoneNumber: {$eq: phoneNumber}});
        if (doc){
            Object.keys(doc.Subjects).forEach((ele, index) => {
                if (ele === SubjectID){
                    res.send(Object.values(doc.Subjects)[index]);
                }
            })
        }else{
            res.send([]);
        }
    }catch(err){
        res.status(500).send(err);
    }
})

module.exports = router;