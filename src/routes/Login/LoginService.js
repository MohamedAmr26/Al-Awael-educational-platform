const express = require('express');
const router = express.Router();
const {client, Alweal_Users_Database, AccountsCollection, TokensCollection} = require('../../mongoDB');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

router.get('', (req, res) =>{
    res.render('Login.hbs');
})
router.get('/getUser', (req, res) =>{
    const phoneNumberInput = req.query.phoneNumber;
    const PasswordInput = req.query.Password;

    // Find account with the same phone Number
    AccountsCollection.findOne({phoneNumber: {$in: [String(phoneNumberInput)]}}).then(result =>{
        if (result){
            // Compare passwords
            bcrypt.compare(PasswordInput, result.Password, (error, result) =>{
                if (result){ 
                    res.send({message: "Success", phoneNumber: phoneNumberInput, Password: PasswordInput});
                }else{
                    res.send({CompareErr: "كلمة المرور غير صحيحة!"});
                }
            })
        }else{
            res.send({error: "رقم الهاتف غير مسجل من قبل!"});
        }
    })
})
router.get('/getUserByToken', (req, res) =>{
    const token = req.query.token;

    jwt.verify(token, process.env.JWT_SECRET_KEY, (err, decoded) =>{
        AccountsCollection.findOne({phoneNumber: {$in: [String(decoded.phoneNumber)]}}).then(result =>{
            if (result){
                res.send({
                    Username: result.Username,
                    phoneNumber: result.phoneNumber,
                    personalPicture: result.personalPicture,
                    ParentalphoneNumber: result.ParentalphoneNumber,
                    Gender: result.Gender,
                    Gorvernate: result.Gorvernate,
                    LanguageSection: result.LanguageSection,
                    Grade: result.Grade,
                    StudyingSection: result.StudyingSection
                })
            }else{
                res.redirect('/');
            }
        })
    })
})
router.post('/generateUserToken', (req, res) =>{
    const phoneNumber = req.body.phoneNumber;
    var date = new Date();
    date.setDate(date.getDate() + 30);
    
    const token = jwt.sign({phoneNumber, ExpireDate: String(date)}, process.env.JWT_SECRET_KEY);
    res.send({token});
})

module.exports = router;