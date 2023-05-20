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
const dashboardRoute = require('./routes/Dashboard/DashboardService');

app.set('view engine', 'hbs');
app.set('views', viewsDirectory);
app.use(express.static(publicDirectory));
hbs.registerPartials(partialsDirectory);

// Middleware to access req.body because its not allowed
app.use(express.urlencoded({extended: true}));
app.use(express.json());

// Access .env
require('dotenv').config();

app.get('', (req, res) =>{
    res.render('HomePage.hbs');
})

app.use('/login', loginRoute);
app.use('/register', registerRoute);
app.use('/dashboard', dashboardRoute);

app.get('*', (req, res) => {
    res.sendFile(path.join(publicDirectory, "/404Page.html"));
})
app.listen(process.env.PORT || 3000, () =>{
    console.log('Server is running!');
})
