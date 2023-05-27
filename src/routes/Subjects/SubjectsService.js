const express = require('express');
const router = express.Router();
const path = require('path');
const jwt = require('jsonwebtoken');
const publicDirectory = path.join(__dirname, '../../../public');
const {AccountsCollection, GradesCollection, Subjects_Database, TeachersCollection} = require('../../mongoDB');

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

router.get('/:subjectID&:token', async (req, res) => {
    const Result = await Subjects_Database.listCollections().toArray();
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
                        const TeacherObject = await TeachersCollection.find({[`Subjects.${subjectID}`]: {$exists: true}}).toArray();

                        res.render('SubjectPage.hbs', {SubjectName: Object.values(RequiredSubjects.Subjects)[i],
                                TeacherName: TeacherObject[0].Name,
                                TeacherDescription: TeacherObject[0].JobDescription
                            });
                        break;
                    }else if(Object.keys(RequiredSubjects.Subjects)[i] !== subjectID && i+1 === Object.values(RequiredSubjects.Subjects).length){
                        res.sendFile(path.join(publicDirectory, '404Page.html'));
                    }
                }
            }else{
                res.sendFile(path.join(publicDirectory, '404Page.html'));
            }
        }catch(err){
            console.log(err)
            res.sendFile(path.join(publicDirectory, '404Page.html'));
        }
        
    }catch(err){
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