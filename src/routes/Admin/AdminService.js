const express = require('express');
const router = express.Router();
const {client, Alweal_Users_Database, AccountsCollection, TokensCollection, WalletRequestsCollection, ID} = require('../../mongoDB');

router.get('/', (req, res) => {
    res.render('AdminLogin.hbs');
})

router.get('/getDataFromToken', (req, res) => {
    const token = req.query.token;
    // jwt the token
    // if valid, get the id from it
    // send success message if id is in database
    // wether that send failed message!
})

router.put('/login', (req, res) => {
    const id = req.id;
    const password = req.password;

    // check that id is valid
    // check that password is valid
    // if they are valid, 
    /*
        / make a cookie for adminToken
        / put id value inside the token
        / redirect to the admin panel
    */
})

router.get('/walletRequests', (req, res) => {
    WalletRequestsCollection.find({}).toArray().then(response => {
        res.render('WalletRequests.hbs', {response});
    }).catch(err => res.send(err));
})

router.post('/walletRequests', (req, res) => {
    WalletRequestsCollection.insertOne({
        SendingPhoneNumber: req.body.SendingPhoneNumber,
        SenderPhoneNumber: req.body.SenderPhoneNumber,
        SenderPhoneNumber: req.body.SenderPhoneNumber,
        phoneNumber: req.body.phoneNumber,
        Username: req.body.Username,
        Amount: req.body.Amount,
        CreationDate: new Date()
    });
    WalletRequestsCollection.createIndex( {CreationDate: 1 }, { expireAfterSeconds: 86400*30 } );

    res.send({success: true});
})
router.put('/walletRequests', (req, res) =>{
    AccountsCollection.findOne({phoneNumber: {$in: [String(req.body.phoneNumber)]}}).then(response => {
        if (response){
            AccountsCollection.updateOne(response, {$inc:{WalletBalance: Number(req.body.Amount)}});

            const ObjectIDClass = new ID(req.body.ObjectId);
            WalletRequestsCollection.findOne({_id: {$in: [ObjectIDClass]}}).then(coll => {
                if (coll){
                    WalletRequestsCollection.deleteOne(coll);
                    res.send({CardDelete: true});
                }
                else{
                    res.send({CardDelete: true});
              }
            })
        }else{
            res.send({CardDelete: true});
        }
    }).catch(err => res.send(err));
})
router.delete('/walletRequests', (req, res) =>{
    const ObjectIDClass = new ID(req.body.ObjectId);
    WalletRequestsCollection.findOne({_id: {$in: [ObjectIDClass]}}).then(coll => {
        if (coll){
            WalletRequestsCollection.deleteOne(coll);
            res.send({CardDelete: true});
        }else{
            res.send({CardDelete: true});
        }
    }).catch(err => res.send({CardDelete: true}));
})

module.exports = router;