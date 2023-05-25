const express = require('express');
const router = express.Router();
const {client, Alweal_Users_Database, AccountsCollection, TokensCollection, GradesCollection, Subjects_Database} = require('../../mongoDB');
router.get('/', (req, res) =>{
    res.render('MySubjects.hbs');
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