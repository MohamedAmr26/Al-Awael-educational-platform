const express = require('express');
const router = express.Router();
const path = require('path');
const publicDirectory = path.join(__dirname, '../../../public');
const {client, Alweal_Users_Database, AccountsCollection, TokensCollection, GradesCollection, Subjects_Database} = require('../../mongoDB');
router.get('/', (req, res) =>{
    res.render('MySubjects.hbs');
})

router.get('/:subjectID', async (req, res) => {
    const Result = await Subjects_Database.listCollections().toArray();
    const Grade = req.params.subjectID.slice(0, 2);

    for (let i = 0; i < Object.values(Result).length; i++) {
        if (req.params.subjectID === Object.values(Result)[i].name){
            GradesCollection.find({Grade: {$eq: Grade}}).toArray().then(response => {
                for (let i = 0; i < response.length; i++){
                    Object.keys(response[i].Subjects).forEach((current, index) => {
                        if (current === req.params.subjectID){
                            res.render('SubjectPage.hbs', {SubjectName: Object.values(response[i].Subjects)[index]});
                        }
                    })
                }    
            }).catch(err => res.sendFile(path.join(publicDirectory, "/404Page.html")));        
            break;
        }else if(i+1 == Object.values(Result).length && req.params.subjectID !== Object.values(Result)[i].name){
            res.sendFile(path.join(publicDirectory, "/404Page.html"));
        }
    }
})

router.post('/', (req, res) =>{
    const UserData = req.body;

    const LanguageSection = UserData.LanguageSection;
    const StudyingSection = UserData.StudyingSection;
    var GradeVal = '';

    switch(UserData.Grade){
        case "middleFirst":
            GradeVal = "1P";
            break;
        case "middleSecond":
            GradeVal = "2P";
            break;
        case "middleThird":
            GradeVal = "3P";
            break;
        case "secondaryOne":
            GradeVal = "1S";
            break;
        case "secondaryTwo":
            GradeVal = "2S";
            break;
        case "secondaryThree":
            GradeVal = "3S";
            break;
    }

    GradesCollection.findOne({Grade: {$eq: GradeVal}, LanguageSection: {$eq: LanguageSection}, StudyingSection: {$eq: StudyingSection}}).then(response => {
        res.send(response);
    }).catch(err => console.log(err));
})

module.exports = router;