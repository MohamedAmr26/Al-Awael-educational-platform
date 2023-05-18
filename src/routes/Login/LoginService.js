const express = require('express');
const router = express.Router();

router.get('', (req, res) =>{
    res.render('Login.hbs');
})

module.exports = router;