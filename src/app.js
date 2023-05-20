const express = require('express');
const hbs = require('hbs');
const app = express();
const path = require('path');
const publicDirectory = path.join(__dirname, '../public');
const viewsDirectory = path.join(__dirname, '../templates/views');
const partialsDirectory = path.join(__dirname, '../templates/partials');
const client = require('./mongoDB');
const loginRoute = require('./routes/Login/LoginService');
const registerRoute = require('./routes/Register/RegisterService');

app.set('view engine', 'hbs');
app.set('views', viewsDirectory);
app.use(express.static(publicDirectory));
hbs.registerPartials(partialsDirectory);

// Middleware to access req.body because its not allowed
app.use(express.urlencoded({extended: true}));
app.use(express.json());

app.get('', (req, res) =>{
    res.render('HomePage.hbs');
})

app.use('/login', loginRoute);
app.use('/register', registerRoute);

<<<<<<< HEAD
app.listen(process.env.PORT, () =>{
=======
app.listen(process.env.PORT || 3000, () =>{
>>>>>>> e4c6a15 (bug fixing)
    console.log('Server is running!');
})
