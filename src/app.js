const express = require('express');
const hbs = require('hbs');
const app = express();
const path = require('path');
const publicDirectory = path.join(__dirname, '../public');
const viewsDirectory = path.join(__dirname, '../templates/views');
const partialsDirectory = path.join(__dirname, '../templates/partials');

const loginRoute = require('./routes/Login/LoginService');
const registerRoute = require('./routes/Register/RegisterService');

app.set('view engine', 'hbs');
app.set('views', viewsDirectory);
app.use(express.static(publicDirectory));
hbs.registerPartials(partialsDirectory);

app.get('', (req, res) =>{
    res.render('HomePage.hbs');
})

app.use('/login', loginRoute);
app.use('/register', registerRoute);

app.listen(3000, () =>{
    console.log('Server is running!');
})