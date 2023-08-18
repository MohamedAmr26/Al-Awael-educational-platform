const express = require('express');
const router = express.Router();
const {client, Alweal_Users_Database, AccountsCollection, TokensCollection} = require('../../mongoDB');
const bcrypt = require('bcryptjs');
const {format, formatDistance, formatDistanceToNowStrict, formatRelative, subDays, parseISO} = require('date-fns');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const cookieParser = require('cookie-parser');

function checkToken(req, res, next){
    try{
        const stringifiedToken = jwt.verify(req.cookies.token, process.env.JWT_SECRET_KEY);
        res.redirect('/');
    }catch{
        next();
    }
}

router.get('/', checkToken, (req, res) =>{
    res.render('Login.hbs');
})
router.get('/getUser', checkToken, (req, res) =>{
    const phoneNumberInput = req.query.phoneNumber;
    const PasswordInput = req.query.Password;

    // Check tokens in database
    TokensCollection.findOne({phoneNumber: {$in: [String(phoneNumberInput)]}}).then(result =>{
        if (result){
            if (result.token1 != "none" && result.token2 != "none"){
                res.send({error: "الحد الاقصي للتسجيل هو جهازين فقط!"});
            }else{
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
            }
        }else{
            res.send({error: "account with no token"});
        }
    })
})
router.get('/getUserByToken', async (req, res) =>{
    const token = req.cookies.token;

    try {
        jwt.verify(token, process.env.JWT_SECRET_KEY, (err, decoded) =>{
            if (Number(String(formatDistanceToNowStrict(new Date(decoded.CreationDate), {includeSeconds: false, unit: 'day'})).split(" ")[0]) >= 30) {
                // Delete the token
                res.send({TokenExpired: true});
            }
            else{
                AccountsCollection.findOne({phoneNumber: {$in: [String(decoded.phoneNumber)]}}).then(async result =>{
                    if (result){
                        const tokens = await TokensCollection.findOne({phoneNumber: {$eq: String(decoded.phoneNumber)}});
                        if (tokens){
                            if (tokens.token1 === token || tokens.token2 === token){
                                res.send({
                                    Username: result.Username,
                                    phoneNumber: result.phoneNumber,
                                    personalPicture: result.personalPicture,
                                    ParentalphoneNumber: result.ParentalphoneNumber,
                                    Gender: result.Gender,
                                    Gorvernate: result.Gorvernate,
                                    LanguageSection: result.LanguageSection,
                                    Grade: result.Grade,
                                    StudyingSection: result.StudyingSection,
                                    WalletBalance: result.WalletBalance
                                })    
                            }else{
                                res.send({DeleteToken: true})
                            }
                        }else{
                            res.send({DeleteToken: true})
                        }
                    }else{
                        res.send({DeleteToken: true})
                    }
                })
            }
        })    
    } catch(error){
        res.send({error}).status(500);
    }
})
router.post('/generateUserToken', checkToken, async (req, res) =>{
    const phoneNumber = req.body.phoneNumber;
    var date = new Date();
    date.setDate(date.getDate());
    var NewDate = format(date, 'MM/dd/yyyy');
    const token = jwt.sign({phoneNumber, CreationDate: NewDate}, process.env.JWT_SECRET_KEY);

    //Add token to mongodb
    const tokensDoc = await TokensCollection.findOne({phoneNumber: {$eq: phoneNumber}});
    const account = await AccountsCollection.findOne({phoneNumber: {$eq: phoneNumber}});
    if (tokensDoc && account){
        if (tokensDoc.token1 === "none" && tokensDoc.token2 === "none"){
            TokensCollection.updateOne(tokensDoc, {$set:{token1: token}});
        }
        if (tokensDoc.token1 === "none" && tokensDoc.token2 != "none"){
            TokensCollection.updateOne(tokensDoc, {$set:{token1: token}});
        }
        if (tokensDoc.token1 != "none" && tokensDoc.token2 === "none"){
            TokensCollection.updateOne(tokensDoc, {$set:{token2: token}});
        }
        res.send({token});
    }else if(!tokensDoc && account){
        TokensCollection.insertOne({
            phoneNumber,
            token1: token,
            token2: 'none',
            InLecture: false
        })
        res.send({token});
    }else{
        res.send({failedNoAccount: true});
    }
})
router.delete('/getUserByToken', (req, res) => {
    const token = req.cookies.token;

    TokensCollection.findOne({$or: [{token1: token},{token2: token}]}).then(result =>{
        if (result){
            if (result.token1 === token){
                TokensCollection.updateOne(result, {$set:{token1: 'none'}});
                res.send({message: 'success'});
            }
            if (result.token2 === token){
                TokensCollection.updateOne(result, {$set:{token2: 'none'}});
                res.send({message: 'success'});
            }
        }else{
            res.send({error: 'the token is invaild!'});
        }
    })
})
router.delete('/checkToken', (req, res) => {
    const token = req.cookies.token;

    TokensCollection.findOne({$or: [{token1: token},{token2: token}]}).then(result =>{
        if (result){
            res.send({message: 'success'});
        }else{
            res.send({error: 'the token is invaild!'});
        }
    })
})

module.exports = router;