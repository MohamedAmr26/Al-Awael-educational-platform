const express = require('express');
const router = express.Router();
const {client, Alweal_Users_Database, AccountsCollection, TokensCollection} = require('../../mongoDB');

router.get('', (req, res) =>{
    res.render('Register.hbs');
})
router.post('/createUser', (req, res) =>{
    // Check that data isn't already exists in the database
    /*const ParsedBody = JSON.parse(Object.getOwnPropertyNames(req.body)[0].slice(1, -1));
    AccountsCollection.find({phoneNumber: {$in: [String(req.body.phoneNumber)]}}).toArray().then(result => {
        if (result.length === 0){
            res.send({message: "Success", yes: req.body});
            //AccountsCollection.insertOne(ParsedBody);
        }else if (result.length === 1){
            res.send({error: "Account already exists in database!"});
        }
    });*/
    res.send({data: req.body});
})

module.exports = router;
