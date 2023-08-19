const express = require('express');
const router = express.Router();
const {client, Alweal_Users_Database, AccountsCollection, TokensCollection} = require('../../mongoDB');
const bcrypt = require('bcryptjs'); 
const cookieParser = require('cookie-parser');
require('dotenv').config();
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path')
const publicDirectory = path.join(__dirname, '../../../public');
const fs = require('fs');

function checkToken(req, res, next){
    try{
        const stringifiedToken = jwt.verify(req.cookies.token, process.env.JWT_SECRET_KEY);
        res.redirect('/');
    }catch(err){
        next();
    }
}

router.get('/', checkToken, (req, res) =>{
    res.render('Register.hbs');
})
router.post('/createUser', (req, res) =>{
    var ParsedBody = req.body;

    // Hash password
    bcrypt.genSalt(10, (err, salt) => {
        bcrypt.hash(String(ParsedBody.Password), salt, (error, hash) =>{
            if (!error){
                // Check that data isn't already exists in the database
                AccountsCollection.find({phoneNumber: {$in: [String(ParsedBody.phoneNumber)]}}).toArray().then(result => {
                    if (result.length === 0){
                        res.send({message: "Success"});
                        AccountsCollection.insertOne({
                            Username: ParsedBody.Username,
                            phoneNumber: ParsedBody.phoneNumber,
                            personalPicture: ParsedBody.personalPicture,
                            ParentalphoneNumber: ParsedBody.ParentalphoneNumber,
                            Gender: ParsedBody.Gender,
                            Password: hash,
                            Gorvernate: ParsedBody.Gorvernate,
                            LanguageSection: ParsedBody.LanguageSection,
                            Grade: ParsedBody.Grade,
                            StudyingSection: ParsedBody.StudyingSection,
                            WalletBalance: 0
                        });
                    }else if (result.length === 1){
                        res.send({error: "Account already exists in database!"});
                    }
                });
            }else{
                res.send({error: "Cannot hash the password!"});
                res.redirect('/register');
            }
        })    
    })
})

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname ,'../../../public' , 'ProfilePictures'));
    },
    filename: function (req, file, cb) {
        const fileExtension = path.extname(file.originalname);
        cb(null, (req.params.phoneNumber + fileExtension));
    }
});
const upload = multer({ storage: storage });

router.post('/uploadProfilePicture/:phoneNumber', upload.single('image'), async (req, res) => {
    try{
        const existingImagePath = path.join(publicDirectory, 'ProfilePictures', req.file.filename);
        if (fs.existsSync(existingImagePath)) {
            fs.unlinkSync(existingImagePath);
        }
    
        res.send({url: '/ProfilePictures/' + req.file.filename, success: true});    
    }catch(err){
        res.send({err})
    }
})

module.exports = router;