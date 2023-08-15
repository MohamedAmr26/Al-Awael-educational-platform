/* Main App */
const express = require('express');
const hbs = require('hbs');
const app = express();
const path = require('path');
const publicDirectory = path.join(__dirname, '../public');
const viewsDirectory = path.join(__dirname, '../templates/views');
const partialsDirectory = path.join(__dirname, '../templates/partials');
const cookieParser = require('cookie-parser');
const loginRoute = require('./routes/Login/LoginService');
const registerRoute = require('./routes/Register/RegisterService');
const dashboardRoute = require('./routes/Dashboard/DashboardService');
const SubjectsRoute = require('./routes/Subjects/SubjectsService');
const adminRoute = require('./routes/Admin/AdminService');
const LectureRoute = require('./routes/Subjects/LectureService');
const AssignmentRoute = require('./routes/Subjects/AssignmentService');
const PlansRoute = require('./routes/Plans/PlansService');
const HelpRoute = require('./routes/Help/HelpService');
const jwt = require('jsonwebtoken');
const {format, formatDistance, differenceInDays, formatDistanceToNowStrict, formatRelative, subDays, parseISO} = require('date-fns');
const {client, TeachersCollection, Alweal_Users_Database, AccountsCollection, TokensCollection, PlansCollection, ID, Subjects_Database, GradesCollection, PlansLecturesCollection, BoughtLecturesCollection} = require('./mongoDB');
const fs = require('fs');

app.set('view engine', 'hbs');
app.set('views', viewsDirectory);
app.use(express.static(publicDirectory));
app.use(cookieParser());
hbs.registerPartials(partialsDirectory);

// Middleware to access req.body because its not allowed
app.use(express.urlencoded({extended: true}));
app.use(express.json());

// Access .env
require('dotenv').config();

async function checkPlanExpired(req, res, next){
    if (!req.cookies.token) {return next()}
    try{
        const stringifiedToken = jwt.verify(req.cookies.token, process.env.JWT_SECRET_KEY);
        req.decoded = stringifiedToken;

        const userPlan = await PlansLecturesCollection.findOne({phoneNumber: {$eq: stringifiedToken.phoneNumber}});
        if (userPlan && Number(String(formatDistanceToNowStrict(new Date(userPlan.SubscriptionDate), {includeSeconds: false, unit: 'day'})).split(" ")[0]) >= 30){
            req.planExpired = true;
        }
        next();
    }catch (err){
        res.send({error: "error in checkPlanExpired", desc: err})
    }
}

app.get('', checkPlanExpired, async(req, res) =>{
    let Teachers = await TeachersCollection.find().toArray();
    if (req.planExpired){
        res.render('HomePage.hbs', {Teachers, planExpired: req.planExpired});
    }else{
        res.render('HomePage.hbs', {Teachers});
    }
})

hbs.registerHelper('formatDate', function(date) {
    return format(date, 'MM/dd/yyyy');
});
hbs.registerHelper('getObjectKey', function(obj){
    return Object.keys(obj);
});
hbs.registerHelper('filter', function(obj){
    const newObj = obj.filter((ele) => {return typeof ele === 'object'})
    return newObj;
});
hbs.registerHelper('count', function(obj){
    return Object.keys(obj).length;
})
hbs.registerHelper('cutTeacherName', function(obj){
    return obj.split(" - ")[0];
})
hbs.registerHelper('getTeacherName', function(obj){
    return obj.split(" - ")[1];
})
hbs.registerHelper('if_eq', function (a, b, opts) {
    if (a === b) {
        return opts.fn(this);
    } else {
        return opts.inverse(this);
    }
});
hbs.registerHelper('colorSelected', function (obj) {
    const pageName = obj.data.root.name;
    const anchorTags = obj.fn().match(/<a.*?>(.*?)<\/a>/g);
    const newAnchorTags = anchorTags.map((ele) => {
        let result = ele;
        if (ele.includes(pageName)){
            result = String(ele).replace('notselected', 'selected');
        }
        return result;
    })    
    return newAnchorTags.join(" ").split(",");
});
hbs.registerHelper('json',function(obj) {
    return new hbs.SafeString(JSON.stringify(obj))
})
hbs.registerHelper('removeRepeat', function(inputArray){
    return Array.from(new Set(inputArray.map(item => item.TeacherName)))
})
hbs.registerHelper('countProfit', function(subscriptionsNumber, price){
    return subscriptionsNumber * price;
});
hbs.registerHelper('chooseName', function(lecture, assignment) {
    return lecture || assignment;
});

app.use('/login', loginRoute);
app.use('/register', registerRoute);
app.use('/dashboard', dashboardRoute);
app.use('/admin', adminRoute);
app.use('/mySubjects', SubjectsRoute);
app.use('/mySubjects/lecture', LectureRoute);
app.use('/assignment', AssignmentRoute);
app.use('/plans', PlansRoute);
app.use('/help', HelpRoute);

app.get('*', (req, res) => {
    res.sendFile(path.join(publicDirectory, "/404Page.html"));
})

/*const https = require('https');

let options = {
    key: fs.readFileSync('sslcert/private-key.pem'),
    cert: fs.readFileSync('sslcert/certificate.pem')
};
fs.access('/etc/letsencrypt/live/alawael.site/fullchain.pem', fs.R_OK, (err) => {
    if (!err) {
        options["key"] = fs.readFileSync('/etc/letsencrypt/live/alawael.site/privkey.pem');
        options["cert"] = fs.readFileSync('/etc/letsencrypt/live/alawael.site/fullchain.pem');
        console.log('ssl added!');

        app.use((req, res, next) => {
            if (!req.secure) {
              const secureUrl = `https://${req.headers.host}${req.url}`;
              res.redirect(301, secureUrl);
            } else {
              next();
            }
        });
        app.use((req, res, next) => {
            res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
            next();
        });
    }
});*/

/*const httpsServer = https.createServer(options, app);
httpsServer.on('clientError', (error, socket) => {
    if (error.code === 'ERR_SSL_SSLV3_ALERT_CERTIFICATE_UNKNOWN') {
        console.error('Client Error:', error);
        socket.destroy();    
    }else{
        console.error('Other Client Error:', error);
    }
});*/

app.listen(3000, async () =>{
    console.log('Server is running!', 3000);
})
