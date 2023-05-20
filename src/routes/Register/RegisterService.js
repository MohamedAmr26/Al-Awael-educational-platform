const express = require('express');
const router = express.Router();
const {client, Alweal_Users_Database, AccountsCollection, TokensCollection} = require('../../mongoDB');

router.get('', (req, res) =>{
    res.render('Register.hbs');
})
router.post('/createUser', (req, res) =>{
    console.log(req.body);
    res.send(req.body);
    // Check that data isn't already exists in the database
    /*var ParsedBody = req.body;
    AccountsCollection.find({phoneNumber: {$in: [String(ParsedBody.phoneNumber)]}}).toArray().then(result => {
        if (result.length === 0){
            res.send({message: "Success"});
            AccountsCollection.insertOne(ParsedBody);
        }else if (result.length === 1){
            res.send({error: "Account already exists in database!"});
        }
    });*/
})

module.exports = router;
