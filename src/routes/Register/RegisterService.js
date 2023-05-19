const express = require('express');
const router = express.Router();
const client = require('../../mongoDB');
const myDatabase = client.db('Alweal_Users_Database');
const AccountsCollection = myDatabase.collection('Accounts');
const TokensCollection = myDatabase.collection('Tokens');

router.get('', (req, res) =>{
    res.render('Register.hbs');
})
router.post('/createUser', (req, res) =>{
    // Check that data isn't already exists in the database
    const ParsedBody = JSON.parse(Object.getOwnPropertyNames(req.body)[0]);
    AccountsCollection.find({phoneNumber: {$in: [String(ParsedBody.phoneNumber)]}}).toArray().then(result => {
        if (result.length === 0){
            res.send({message: "Success"});
            AccountsCollection.insertOne(ParsedBody);
        }else if (result.length === 1){
            res.send({error: "Account already exists in database!"});
        }
    });
})

module.exports = router;