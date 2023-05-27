const express = require('express');
const router = express.Router();
const {client, Alweal_Users_Database, AccountsCollection, TokensCollection, WalletRequestsCollection, ID} = require('../../mongoDB');

const myLogger = function (req, res, next) {
    console.log('LOGGED')
    req.YeahBoi = "LOGGED_SUS";
    next()
}

router.use(myLogger)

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