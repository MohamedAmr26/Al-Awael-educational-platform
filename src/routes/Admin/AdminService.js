const express = require('express');
const router = express.Router();
const cookieParser = require('cookie-parser');
const {format, formatDistance, formatDistanceToNowStrict, formatRelative, subDays, parseISO} = require('date-fns');
const {client, Alwael_Users_Database, PointsCollection, PlansLecturesCollection, StatisticsCollection, PlansCollection, Subjects_Database, AccountsCollection, WalletRequestsCollection, ID, AdminsAccountsCollection, GradesCollection, TeachersCollection, Admins_Database, BoughtLecturesCollection, TokensCollection} = require('../../mongoDB');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const panel = '/admin/panel'
require('dotenv').config();
const axios = require('axios')
const path = require('path')
const publicDirectory = path.join(__dirname, '../../../public');
const multer = require('multer');
const fs = require('fs');

function checkTokenRank(req, res, next){
    if (req.cookies.adminToken){
        const token = req.cookies.adminToken;
        try{
            const stringifiedToken = jwt.verify(token, process.env.JWT_SECRET_KEY);
            req.rank = stringifiedToken.rank;
            req.profilePicture = stringifiedToken.profilePicture;
            req.username = stringifiedToken.username;
            req.valid = true;
            next();
        }catch(err){
            res.send({error: `${err} ,error in stringing the token!`}).status(500);
        }
    }else{
        res.redirect('./');
    }
}

router.get('/', (req, res) => {
    if (req.cookies.adminToken){
        res.redirect(panel);
    }else{
        res.render('AdminLogin.hbs');
    }
})
router.get('/panel', checkTokenRank, async (req, res) => {
    res.render('AdminPanel.hbs', {rank: req.rank, username: req.username, profilePicture: req.profilePicture});
})
router.get('/createLecture', checkTokenRank, (req, res) => {
    if (req.rank === 1){
        res.render('CreateLecture.hbs');
    }else{
        res.redirect(panel);
    }
})
router.get('/upload', checkTokenRank, (req, res) => {
    if (req.rank === 1){
        res.render('UploadVideos.hbs');
    }else{
        res.redirect(panel);
    }
})
router.get('/deleteLecture', checkTokenRank, (req, res) => {
    if (req.rank === 1){
        res.render('DeleteLecture.hbs');
    }else{
        res.redirect(panel);
    }
})

router.get('/getAPIInformation', checkTokenRank, async (req, res) => {
    const token = req.query.token;

    try{
        const stringifiedToken = jwt.verify(token, process.env.JWT_SECRET_KEY);
        const BunnyAPIData = {
            ACCESS_KEY: process.env.ACCESS_KEY,
            LIBRARY_ID: process.env.LIBRARY_ID,
            COLLECTION_ID: process.env.COLLECTION_ID,
            STORAGE_PASSWORD: process.env.STORAGE_PASSWORD,
            STORAGE_ZONE: process.env.STORAGE_ZONE,
            STORAGE_ZONE_NAME: process.env.STORAGE_ZONE_NAME,
            STORAGE_READ_ONLY_PASSWORD: process.env.STORAGE_READ_ONLY_PASSWORD
        }
        res.send({success: true, BunnyAPIData});
    }catch(err){
        res.send({error: `${err} ,error in stringing the token!`}).status(500);
    }
})

router.get('/lecturesFromSubject', async (req, res) => {
    const subject = req.query.subject;
    if (subject === "") {return res.send({EmptyInput: true});}

    try{
        const coll = Subjects_Database.collection(subject);
        try{
            const lectures = (await coll.find().toArray()).filter((ele) => {return ele.LectureName});
            res.send(lectures);
        }catch{
            res.send({ServerError: true});
        }
    }catch{
        res.send({cannotFindCollection: true});
    }
})

router.get('/subjectsFromGrade', async (req, res) => {
    const grade = req.query.Grade;
    const gradeSubjects = await GradesCollection.find({Grade: {$eq: grade}}).toArray();
    res.send(gradeSubjects);
})
router.get('/teachersFromSubject/:subjectID', async (req, res) => {
    const {subjectID} = req.params;
    const teachers = (await TeachersCollection.find({}).toArray()).filter((ele) => {return ele.Subjects[subjectID]});
    res.send(teachers);
})

router.post('/login', async (req, res) => {
    const id = Number(req.body.id);
    const password = String(req.body.password);

    try{
        const accountResult = await AdminsAccountsCollection.findOne({id: {$eq: id}}, {_id: 0});
        if (accountResult){
            bcrypt.compare(password, accountResult.password, (error, result) =>{
                if (result){ 
                    res.send({success: true, token: jwt.sign({id: accountResult.id, rank: accountResult.rank, username: accountResult.username, profilePicture: accountResult.profilePicture}, process.env.JWT_SECRET_KEY)});
                }else{
                    res.send({error: "cannot find account with the same input!"});
                }
            })        
        }else{
            res.send({error: 'cannot find account with the same input!'}).status(404);
        }
    }catch(err){
        res.send({error: `${err} ,error in finding the account!`}).status(500);
    }
})

router.get('/walletRequests', checkTokenRank, (req, res) => {
    if (req.rank === 1 || req.rank === 2){
        WalletRequestsCollection.find({}).toArray().then(response => {
            res.render('WalletRequests.hbs', {response});
        }).catch(err => res.send(err));            
    }else{
        res.redirect(panel);
    }
})

router.get('/updateWalletRequests', checkTokenRank, (req, res) => {
    WalletRequestsCollection.find({}).toArray().then(response => {
        res.render('WalletRequests.hbs', {response});
    }).catch(err => res.send(err));            
})

router.get('/uploadTimetable', checkTokenRank, (req, res) => {
    if (req.rank === 1){
        res.render('UploadTimetable.hbs');
    }else{
        res.redirect(panel);
    }
})

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(publicDirectory,'Assets'));
    },
    filename: (req, file, cb) => {
        cb(null, 'TeachersTimeTable.xlsx');
    }
});

const upload = multer({ storage: storage });
function checkTokenRank1(req, res, next){
    if (req.cookies.adminToken){
        const token = req.cookies.adminToken;
        try{
            const stringifiedToken = jwt.verify(token, process.env.JWT_SECRET_KEY);
            req.rank = stringifiedToken.rank;
            req.profilePicture = stringifiedToken.profilePicture;
            req.username = stringifiedToken.username;
            req.valid = true;
            if (req.rank == 1){
                next();
            }else{
                res.send({err: "not in rank"});
            }
        }catch(err){
            res.send({error: `${err} ,error in stringing the token!`}).status(500);
        }
    }else{
        res.redirect('./');
    }
}

router.post('/uploadTimetable', checkTokenRank1, upload.single('xlsxFile'), (req, res) => {
    res.send({message: 'تم رفع الجدول بنجاح!'});
})

router.post('/uploadLecture', checkTokenRank, async (req, res) => {
    if (req.rank === 1){
        const token = req.cookies.adminToken;
        let Lecture = req.body.NewLecture;
        const SubjectID = req.body.Subject;
        
        Lecture.CreationDate = new Date(Lecture.CreationDate);

        try{
            const stringifiedToken = jwt.verify(token, process.env.JWT_SECRET_KEY);
            try{
                const plan = await PlansLecturesCollection.find().toArray();
                if (plan){
                    plan.forEach(async (innerPlan) => {
                        if (innerPlan.Subjects && innerPlan.Subjects[SubjectID + " - " + Lecture.LectureTeacher]){
                            for (let x = 0; x < innerPlan.Subjects[SubjectID + " - " + Lecture.LectureTeacher].length; x++) {
                                const ele = innerPlan.Subjects[SubjectID + " - " + Lecture.LectureTeacher][x];
                                if (ele === "Upcoming"){
                                    innerPlan.Subjects[SubjectID + " - " + Lecture.LectureTeacher][x] = Lecture.LectureName;
                                    try{
                                        await PlansLecturesCollection.updateOne({ _id: innerPlan._id }, {$set: {[`Subjects.${SubjectID + " - " + Lecture.LectureTeacher}`]: innerPlan.Subjects[SubjectID + " - " + Lecture.LectureTeacher]}});
                                        let planarr = await PlansLecturesCollection.findOne({ _id: innerPlan._id });
                                        if (planarr.Subjects[SubjectID + " - " + Lecture.LectureTeacher][planarr.Subjects[SubjectID + " - " + Lecture.LectureTeacher].length-1] !== "Upcoming"){
                                            await PlansLecturesCollection.updateOne({ _id: innerPlan._id }, {$set: {[`LastSubjectsLecture.${SubjectID + " - " + Lecture.LectureTeacher}`]: innerPlan.Subjects[SubjectID + " - " + Lecture.LectureTeacher][innerPlan.Subjects[SubjectID + " - " + Lecture.LectureTeacher].length-1]}});
                                        }
                                    }catch{
                                        res.send({error: 'something wrong happend!, try again later 500 [uploadLecture]'});
                                    }            
                                    break;
                                }
                            }
                        }
                    })
                }
    
                await Subjects_Database.collection(SubjectID).insertOne(Lecture);
                res.send({success: true});
            }catch(err){
                res.send({error: `${err} ,error in uploading to database!`}).status(500);
            }
        }catch(err){
            res.send({error: `${err} ,error in stringing the token!`}).status(500);
        }    
    }else{
        res.send({err: "not in rank"})
    }
})
router.post('/uploadAssignment', checkTokenRank, async (req, res) => {
    if (req.rank === 1){
        const token = req.cookies.adminToken;
        let Assignment = req.body.NewLecture;
        const SubjectID = req.body.Subject;

        Assignment.CreationDate = new Date(Assignment.CreationDate);

        try{
            const stringifiedToken = jwt.verify(token, process.env.JWT_SECRET_KEY);
            try{
                const plan = await PlansLecturesCollection.find().toArray();
                if (plan){
                    plan.forEach(async (innerPlan) => {
                        if (innerPlan.Subjects && innerPlan.Subjects[SubjectID + " - " + Assignment.AssignmentTeacher]){
                            for (let x = 0; x < innerPlan.Subjects[SubjectID + " - " + Assignment.AssignmentTeacher].length; x++) {
                                const ele = innerPlan.Subjects[SubjectID + " - " + Assignment.AssignmentTeacher][x];
                                if (ele === "Upcoming"){
                                    innerPlan.Subjects[SubjectID + " - " + Assignment.AssignmentTeacher][x] = Assignment.AssignmentName;
                                    try{
                                        await PlansLecturesCollection.updateOne({ _id: innerPlan._id }, {$set: {[`Subjects.${SubjectID + " - " + Assignment.AssignmentTeacher}`]: innerPlan.Subjects[SubjectID + " - " + Assignment.AssignmentTeacher]}});
                                        let planarr = await PlansLecturesCollection.findOne({ _id: innerPlan._id });
                                        if (planarr.Subjects[SubjectID + " - " + Assignment.AssignmentTeacher][planarr.Subjects[SubjectID + " - " + Assignment.AssignmentTeacher].length-1] !== "Upcoming"){
                                            await PlansLecturesCollection.updateOne({ _id: innerPlan._id }, {$set: {[`LastSubjectsLecture.${SubjectID + " - " + Assignment.AssignmentTeacher}`]: innerPlan.Subjects[SubjectID + " - " + Assignment.AssignmentTeacher][innerPlan.Subjects[SubjectID + " - " + Assignment.AssignmentTeacher].length-1]}});
                                        }
                                    }catch{
                                        res.send({error: 'something wrong happend!, try again later 500 [uploadAssignment]'});
                                    }
                                    break;
                                }
                            }
                        }
                    })
                }
    
                await Subjects_Database.collection(SubjectID).insertOne(Assignment);
                res.send({success: true});
            }catch(err){
                res.send({error: `${err} ,error in uploading to database!`}).status(500);
            }
        }catch(err){
            res.send({error: `${err} ,error in stringing the token!`}).status(500);
        }    
    }else{
        res.send({err: "not in rank"})
    }
})
router.post('/formatDate', (req, res) => {
    var date = new Date(req.body.CreationDate);
    res.send({text: format(date, 'MM/dd/yyyy')});
})
router.post('/walletRequests', checkTokenRank, async (req, res) => {
    await WalletRequestsCollection.insertOne({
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
router.put('/walletRequests', checkTokenRank, async (req, res) =>{
    AccountsCollection.findOne({phoneNumber: {$in: [String(req.body.phoneNumber)]}}).then(async response => {
        if (response){
            AccountsCollection.updateOne(response, {$inc:{WalletBalance: Number(req.body.Amount)}});
            StatisticsCollection.updateOne((await StatisticsCollection.findOne({})), {$inc:{TotalIncome: Number(req.body.Amount)}});
            StatisticsCollection.updateOne((await StatisticsCollection.findOne({})), {$inc:{TotalIncomeEver: Number(req.body.Amount)}});
            const statsDoc = (await StatisticsCollection.findOne({}))
            if (statsDoc.VPSIncome < statsDoc.VPSPrice && statsDoc.VPSIncome + Number(req.body.Amount) <= statsDoc.VPSPrice){
                StatisticsCollection.updateOne((await StatisticsCollection.findOne({})), {$inc:{VPSIncome: Number(req.body.Amount)}});
            }else if(statsDoc.VPSIncome < statsDoc.VPSPrice && statsDoc.VPSIncome + Number(req.body.Amount) > statsDoc.VPSPrice){
                StatisticsCollection.updateOne((await StatisticsCollection.findOne({})), {$set:{VPSIncome: statsDoc.VPSPrice}});
            }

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
router.delete('/walletRequests', checkTokenRank, async (req, res) =>{
    const ObjectIDClass = new ID(req.body.ObjectId);
    try{
        const coll = await WalletRequestsCollection.findOne({_id: {$in: [ObjectIDClass]}});

        if (coll){
            WalletRequestsCollection.deleteOne(coll);
        }
        res.send({CardDelete: true});
    }catch(err){
        res.send({CardDelete: true})
    }
})

router.delete('/deleteLecture', checkTokenRank, async (req, res) =>{
    if (req.rank === 1){
        const ObjectIDClass = new ID(req.body._id);
        const SubjectID = req.body.subject;
        const coll = Subjects_Database.collection(SubjectID);
    
        try{
            const plan = await PlansLecturesCollection.find().toArray();
            if (plan){
                const deletedDoc = await coll.findOne({_id: {$eq: ObjectIDClass}});
    
                plan.forEach(async (innerPlan) => {
                    if (innerPlan.Subjects && innerPlan.Subjects[SubjectID + " - " + deletedDoc.LectureTeacher]){
                        for (let x = 0; x < innerPlan.Subjects[SubjectID + " - " + deletedDoc.LectureTeacher].length; x++) {
                            const ele = innerPlan.Subjects[SubjectID + " - " + deletedDoc.LectureTeacher][x];
                            if (ele === deletedDoc.LectureName){
                                //innerPlan.Subjects[SubjectID].splice(x, 1); removes it from the array
                                innerPlan.Subjects[SubjectID + " - " + deletedDoc.LectureTeacher][x] = "Upcoming"; // replaces it with Upcoming
                                try{
                                    let planarr = await PlansLecturesCollection.findOne({ _id: innerPlan._id });
                                    if (planarr.Subjects[SubjectID + " - " + deletedDoc.LectureTeacher][planarr.Subjects[SubjectID + " - " + deletedDoc.LectureTeacher].length-1] === deletedDoc.LectureName){
                                        await PlansLecturesCollection.updateOne({ _id: innerPlan._id }, {$set: {[`LastSubjectsLecture.${SubjectID + " - " + deletedDoc.LectureTeacher}`]: "Upcoming"}});
                                    }
                                    await PlansLecturesCollection.updateOne({ _id: innerPlan._id }, {$set: {[`Subjects.${SubjectID + " - " + deletedDoc.LectureTeacher}`]: innerPlan.Subjects[SubjectID + " - " + deletedDoc.LectureTeacher]}});
                                }catch{
                                    res.send({error: 'something wrong happend!, try again later 500 [uploadLecture]'});
                                }
                                break;
                            }
                        }
                    }
                })
            }
            
            try{
                const deletedDoc = await coll.findOneAndDelete({_id: {$eq: ObjectIDClass}});
                res.send({Success: true})
            }catch{
                res.send({ServerError: true});
            }
        }catch{
            res.send({cannotFindCollection: true});
        }    
    }else{
        res.send({err: "not in rank"});
    }
})
router.put('/updateLecture', checkTokenRank, async (req, res) =>{
    if (req.rank === 1){
        let UpdatedLecture = req.body.Lecture;
        const LectureID = new ID(req.body.LectureID);
        const SubjectID = req.body.SubjectID;
    
        UpdatedLecture.CreationDate = new Date(UpdatedLecture.CreationDate);

        try{
            const CurrentLecture = await Subjects_Database.collection(SubjectID).findOne({_id: {$eq: LectureID}});
            UpdatedLecture["LectureHomeworkImageURLs"] = CurrentLecture.LectureHomeworkImageURLs;
    
            if (CurrentLecture.LectureName !== UpdatedLecture.LectureName){
                const plan = await PlansLecturesCollection.find().toArray();
                if (plan){    
                    plan.forEach(async (innerPlan) => {
                        if (innerPlan.Subjects && innerPlan.Subjects[SubjectID + " - " + CurrentLecture.LectureTeacher]){
                            for (let x = 0; x < innerPlan.Subjects[SubjectID + " - " + CurrentLecture.LectureTeacher].length; x++) {
                                const ele = innerPlan.Subjects[SubjectID + " - " + CurrentLecture.LectureTeacher][x];
                                if (ele === CurrentLecture.LectureName){
                                    innerPlan.Subjects[SubjectID + " - " + CurrentLecture.LectureTeacher][x] = UpdatedLecture.LectureName;
                                    try{
                                        let planarr = await PlansLecturesCollection.findOne({ _id: innerPlan._id });
                                        if (planarr.Subjects[SubjectID + " - " + CurrentLecture.LectureTeacher][planarr.Subjects[SubjectID + " - " + CurrentLecture.LectureTeacher].length-1] === CurrentLecture.LectureName){
                                            await PlansLecturesCollection.updateOne({ _id: innerPlan._id }, {$set: {[`LastSubjectsLecture.${SubjectID + " - " + CurrentLecture.LectureTeacher}`]: UpdatedLecture.LectureName}});
                                        }
                                        await PlansLecturesCollection.updateOne({ _id: innerPlan._id }, {$set: {[`Subjects.${SubjectID + " - " + CurrentLecture.LectureTeacher}`]: innerPlan.Subjects[SubjectID + " - " + CurrentLecture.LectureTeacher]}});
                                    }catch{
                                        res.send({error: 'something wrong happend!, try again later 500 [uploadLecture]'});
                                    }
                                    break;
                                }
                            }
                        }
                    })
                }    
            }
    
            await Subjects_Database.collection(SubjectID).findOneAndReplace({_id: {$eq: LectureID}}, UpdatedLecture, { projection: { LectureHomeworkImageURLs: 0 }});
            res.send({success: true});
        }catch(err){
            res.send({error: JSON.stringify(err)}).status(500);
        }    
    }else{
        res.send({err: "not in rank"}).status(500);
    }
})

router.get('/updateLecture', checkTokenRank, async (req, res) =>{
    if (req.rank === 1 || req.rank === 2){
        res.render('UpdateLecture.hbs');
    }else{
        res.redirect(panel);
    }
})
router.get('/statistics', checkTokenRank, async (req, res) => {
    if (req.rank === 1){
        async function resetDocumentVariable() {
            try {          
                const currentMonth = new Date().getMonth();
                
                await StatisticsCollection.updateOne(
                { lastResetMonth: { $ne: currentMonth } },
                { $set: { TotalIncome: 0, VPSIncome: 0, lastResetMonth: currentMonth } }
                );
            } catch (err) {
                console.error('Error resetting variable:', err);
            }
        }
        resetDocumentVariable()

        try{
            const currentDate = new Date();
            const currentYear = currentDate.getUTCFullYear();
            const currentMonth = currentDate.getUTCMonth() + 1;

            const lastMonth = currentMonth === 1 ? 12 : currentMonth - 1;
            const lastYear = currentMonth === 1 ? currentYear - 1 : currentYear;

            const latestData = await StatisticsCollection.findOne({
                createdAt: {
                    $gte: new Date(Date.UTC(currentYear, currentMonth - 1, 1)),
                    $lt: new Date(Date.UTC(currentYear, currentMonth, 1))
                },
            });
            const lastMonthData = await StatisticsCollection.findOne({
                createdAt: {
                    $gte: new Date(Date.UTC(lastYear, lastMonth - 1, 1)),
                    $lt: new Date(Date.UTC(lastYear, lastMonth , 1))
                },
            });
            
            let chartData = `
            const ctx = document.getElementById('myChart');
              
            new Chart(ctx, {
              type: 'bar',
              data: {
                labels: ["${[
                    'January', 'February', 'March', 'April', 'May', 'June',
                    'July', 'August', 'September', 'October', 'November', 'December'
                  ][new Date().getMonth()-1]}", "${[
                    'January', 'February', 'March', 'April', 'May', 'June',
                    'July', 'August', 'September', 'October', 'November', 'December'
                  ][new Date().getMonth()]}"],
                datasets: [{
                  label: 'الربح الكلي',
                  data: ["${lastMonthData && lastMonthData.TotalIncome? lastMonthData.TotalIncome : 0}", "${latestData.TotalIncome}"],
                  borderWidth: 1
                }]
              },
              options: {
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (value) => value + ' EGP',
                      },    
                  },
                }
              }
            });
          `
            const headers = {accept: 'application/json', AccessKey: process.env.MAIN_BUNNY_API_KEY }
        axios.get('https://api.bunny.net/statistics?pullZone=-1&serverZoneId=-1&loadErrors=false&hourly=false', { headers  })
        .then(async response => {
            axios.get('https://api.bunny.net/videolibrary?page=0&perPage=1000&includeAccessKey=false', { headers })
            .then(async response2 => {
                let StorageUsage = 0;
                let StoragePriceUSD = 0;
                if (response2 && response2.data && response2.data[0] && response2.data[0].StorageUsage){StorageUsage = (response2.data[0].StorageUsage / 1000000).toFixed(2); StoragePriceUSD = (StorageUsage/1000)*0.03}
                const yeah = JSON.stringify(response.data.BandwidthUsedChart)
                let bandwidthUsedChart = `
                    const BandwidthUsedChart = ${yeah}
                    const data2 = Object.values(BandwidthUsedChart).map((bytes) => (bytes / (1024 * 1024 * 1024)));
                    const labels2 = Object.keys(BandwidthUsedChart).map((timestamp) => {
                    const date = new Date(timestamp);
                    return new Intl.DateTimeFormat('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    }).format(date);
                  });
              
                  const ctx2 = document.getElementById('myChart2');
                  new Chart(ctx2, {
                    type: 'bar',
                    data: {
                      labels: labels2,
                      datasets: [{
                        label: 'Bandwidth Used',
                        data: data2,
                        borderWidth: 1,
                        backgroundColor: 'rgba(54, 162, 235, 0.6)', // Optional: Customize the bar color
                      }]
                    },
                    options: {
                      scales: {
                        y: {
                          beginAtZero: true,
                          ticks: {
                            callback: (value) => value.toFixed(2) + ' GB',
                          },          
                        }
                      }
                    }
                  });`;
    
            const bandwidthPriceUSD = (0.0051*(response.data.TotalBandwidthUsed / (1024 * 1024 * 1024))).toFixed(4);
            const bandwidthPriceEGP = (bandwidthPriceUSD*30.77).toFixed(4);
            try{
                let LecturesStatistics = [];
                const subjects = (await Subjects_Database.listCollections().toArray()).filter((ele) => {return ele.name !== "Grades" && ele.name !== "Teachers"});
                for (const subjectCollection of subjects){
                    const collectionName = subjectCollection.name;
                    const datas = await Subjects_Database.collection(collectionName).find().toArray();
                    for (const data of datas){
                        LecturesStatistics.push({
                            Name: data.LectureName? data.LectureName : data.AssignmentName,
                            TeacherName: data.LectureTeacher? data.LectureTeacher : data.AssignmentTeacher,
                            SubjectID: collectionName,
                            Type: data.LectureName? "Lecture" : "Assignment",
                            Price: data.LecturePrice? data.LecturePrice : data.AssignmentPrice,
                            SubscriptionsNumber: data.LectureName? ((await BoughtLecturesCollection.find({LectureName: {$eq: data.LectureName}, LectureTeacher: {$eq: data.LectureTeacher}}).toArray()).length) : ((await BoughtLecturesCollection.find({AssignmentName: {$eq: data.AssignmentName}, AssignmentTeacher: {$eq: data.AssignmentTeacher}}).toArray()).length),
                            SubscriptionsNumberOnPlan: data.LectureName? ((await BoughtLecturesCollection.find({LectureName: {$eq: data.LectureName}, PlanLecture: {$eq: true}, LectureTeacher: {$eq: data.LectureTeacher}}).toArray()).length) : ((await BoughtLecturesCollection.find({AssignmentName: {$eq: data.AssignmentName}, PlanAssignment: {$eq: true}, AssignmentTeacher: {$eq: data.AssignmentTeacher}}).toArray()).length)
                        })
                    }
                }
            
            const usersPlansSilver = (await PlansLecturesCollection.find({}).toArray()).filter((ele) => {return ele.PlanName != "باقة الأوائل الذهبية" && ele.PlanName != "باقة الأوائل الألماسية"}).length;
            const usersPlansGolden = (await PlansLecturesCollection.find({}).toArray()).filter((ele) => {return ele.PlanName != "باقة الأوائل الفضية" && ele.PlanName != "باقة الأوائل الألماسية"}).length;
            const usersPlansDiamond = (await PlansLecturesCollection.find({}).toArray()).filter((ele) => {return ele.PlanName != "باقة الأوائل الفضية" && ele.PlanName != "باقة الأوائل الذهبية"}).length;
            const accountsNumbers = (await AccountsCollection.find({}).toArray()).map((ele) => {return ele.phoneNumber});
            let accountWithoutPlans = accountsNumbers.length;
            for (const num of accountsNumbers){
                accountWithoutPlans -= (await PlansLecturesCollection.find({phoneNumber : {$eq: num}}).toArray()).length;
            }

            const plansChart = `
              const ctx3 = document.getElementById('myChart3');
              new Chart(ctx3, {
                type: 'bar',
                data: {
                  labels: ["باقة الأوائل الفضية","باقة الأوائل الذهبية","باقة الأوائل الألماسية", "بدون باقة"],
                  datasets: [{
                    label: 'Plans',
                    data: [${usersPlansSilver}, ${usersPlansGolden}, ${usersPlansDiamond}, ${accountWithoutPlans}],
                    borderWidth: 1,
                    backgroundColor: 'rgba(54, 162, 235, 0.6)', // Optional: Customize the bar color
                  }]
                },
                options: {
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: {
                        callback: (value) => value.toFixed(0) + ' Users',
                      },          
                    }
                  }
                }
              });`;

                res.render('AdminStatistics.hbs', {chartData, plansChart, LecturesStatistics, StoragePriceUSD: StoragePriceUSD.toFixed(4), StorageUsage, totalIncome: (await StatisticsCollection.findOne({})).TotalIncome, bandwidthPriceUSD, bandwidthPriceEGP, totalBandwidth: (response.data.TotalBandwidthUsed / (1024 * 1024 * 1024)).toFixed(2), bandwidthUsedChart, VPS_Price: latestData.VPSPrice, VPS_Income: latestData.VPSIncome})
            }catch(err){
                res.send({err: err + ", cannot load the charts!"});
            }
            })    
        })
        .catch(error => res.send({err: error + ", cannot load the charts!"}));

        }catch(err){
            res.send({err: err + ", cannot load the charts!"});
        }
    }else{
        res.redirect(panel);
    }
})

router.get('/createAssignment', checkTokenRank, (req, res) => {
    if (req.rank === 1){
        res.render('CreateAssignment.hbs');
    }else{
        res.redirect(panel);
    }
})
router.get('/updateAssignment', checkTokenRank, (req, res) => {
    if (req.rank === 1){
        res.render('UpdateAssignment.hbs');
    }else{
        res.redirect(panel);
    }
})
router.get('/deleteAssignment', checkTokenRank, (req, res) => {
    if (req.rank === 1){
        res.render('DeleteAssignment.hbs');
    }else{
        res.redirect(panel);
    }
})
function TranslateGradeAr(grade){
    switch (grade){
        case "middleFirst":
            return "الصف الأول الاعدادي"
        case "middleSecond":
            return "الصف الثاني الاعدادي"
        case "middleThird":
            return "الصف الثالث الاعدادي"
        case "secondaryOne":
            return "الصف الأول الثانوي"
        case "secondaryTwo":
            return "الصف الثاني الثانوي"
        case "secondaryThree":
            return "الصف الثالث الثانوي"
        default:
            return "غير معروف"
    }
}
function TranslateSectionAr(grade){
    switch (grade){
        case "General":
            return "عامة"
        case "Scientific":
            return "علمي"
        case "Scientific_Mathmatics":
            return "علمي رياضة"
        case "Scientific_Science":
            return "علمي علوم"
        case "Cultural":
            return "أدبي"
        default:
            return "غير معروف"
    }
}
router.get('/students', checkTokenRank, async (req, res) => {
    if (req.rank === 1 || req.rank === 2){
        let Accounts = (await AccountsCollection.find({}).toArray());
        Accounts.forEach((ele) => {
            ele.Grade = TranslateGradeAr(ele.Grade)
            ele.StudyingSection = TranslateSectionAr(ele.StudyingSection)
        })
        Accounts.map((ele) => {
            ele._id = undefined;
            ele.personalPicture = undefined;
            ele.ParentalphoneNumber = undefined;
            ele.Gender = undefined;
            ele.Password = undefined;
            ele.Governate = undefined;
        })
        res.render('StudentsAdmin.hbs', {Accounts});
    }else{
        res.redirect(panel);
    }
})
router.get('/students/:phoneNumber', checkTokenRank, async (req, res) => {
    const {phoneNumber} = req.params;
    if (req.rank === 1 || req.rank === 2){
        let Account = await AccountsCollection.findOne({phoneNumber: {$eq: phoneNumber}});
        if (Account){
            Account.Grade = TranslateGradeAr(Account.Grade)
            Account.StudyingSection = TranslateSectionAr(Account.StudyingSection)
            if (Account.LanguageSection && Account.LanguageSection === "Arabic"){
                Account.LanguageSection = "عربي"
            }else if(Account.LanguageSection && Account.LanguageSection === "English"){
                Account.LanguageSection = "انجليزي"
            }else{
                Account.LanguageSection = "غير محدد"
            }
            Account.Gender = Account.Gender == "Male"? "ذكر" : "أنثي";
            Account._id = undefined;
            Account.Password = undefined;

            let BoughtLecturesNoFilter = await BoughtLecturesCollection.find({phoneNumber: {$eq: phoneNumber}}).toArray();
            let BoughtLectures = BoughtLecturesNoFilter.filter((ele) => {
                return (ele.HomeworkFinished && ele.HomeworkFinished === true) || (ele.AssignmentScore && ele.AssignmentScore !== "0/0")
            })
            
            for (const ele of BoughtLectures){
                if (ele.PlanLecture !== undefined){
                    ele.PlanLecture = String(ele.PlanLecture)
                }else if(ele.PlanAssignment !== undefined){
                    ele.PlanAssignment = String(ele.PlanAssignment)
                }
            }

            res.render('StudentData.hbs', {Account, BoughtLectures});    
        }else{
            res.sendFile(path.join(publicDirectory, "/404Page.html"));
        }
    }else{
        res.redirect(panel);
    }
})
router.put('/resetTokens/:phoneNumber', checkTokenRank, async (req, res) => {
    if (req.rank === 1){
        try{
            const tokens = await TokensCollection.findOne({phoneNumber: {$eq: req.params.phoneNumber}});
            await TokensCollection.updateOne(tokens, {$set:{token1: 'none', token2: 'none'}});
            res.send({success: true})
        }catch(err){
            res.send({err: err  + ", [500] resetTokens, SEND THIS TO THE DEVELOPER!"})
        }
    }else{
        res.send({message: "You are not allowed to perform this action!"})
    }
})
router.delete('/permantDeleteAccount/:phoneNumber', checkTokenRank, async (req, res) => {
    const {phoneNumber} = req.params;
    if (req.rank === 1 || req.rank === 2){
        try{
            await AccountsCollection.findOneAndDelete({phoneNumber: {$eq: phoneNumber}});
            await BoughtLecturesCollection.deleteMany({phoneNumber: {$eq: phoneNumber}});
            await PlansLecturesCollection.deleteOne({phoneNumber: {$eq: phoneNumber}});
            await TokensCollection.deleteOne({phoneNumber: {$eq: phoneNumber}});
            await PointsCollection.deleteOne({phoneNumber: {$eq: phoneNumber}});

            const filePaths = [
                `ProfilePictures/${phoneNumber}.png`,
                `ProfilePictures/${phoneNumber}.jpg`,
                `ProfilePictures/${phoneNumber}.jpeg`
            ];
            const deleteFile = async filePath => {
                try {
                    await fs.promises.unlink(filePath);
                    console.log(`File ${filePath} deleted.`);
                } catch (error) {
                    console.error(`Error deleting ${filePath}: ${error.message}`);
                }
            };

            async function checkAndDeleteFiles() {
                for (const filePath of filePaths) {
                    try {
                        const fullPath = path.join(publicDirectory, filePath);
                        const fileExists = await fs.promises.access(fullPath, fs.constants.F_OK)
                            .then(() => true)
                            .catch(() => false);

                        if (fileExists) {
                            await deleteFile(fullPath);
                        }
                    } catch (error) {
                        console.error(`Error checking/deleting files: ${error.message}`);
                    }
                }
            }

            checkAndDeleteFiles();
            
            res.send({success: true})
        }catch(err){
            res.send({err: err  + ", [500] permantDeleteAccount, SEND THIS TO THE DEVELOPER!"})
        }
    }else{
        res.send({message: "You are not allowed to perform this action!"})
    }
})
router.put('/changeWalletBalance/:phoneNumber', checkTokenRank, async (req, res) => {
    if (req.rank === 1){
        try{
            const acc = await AccountsCollection.findOne({phoneNumber: {$eq: req.params.phoneNumber}});
            await AccountsCollection.updateOne(acc, {$set:{WalletBalance: Number(req.body.Balance)}});
            res.send({success: true})
        }catch(err){
            res.send({err: err  + ", [500] changeWalletBalance, SEND THIS TO THE DEVELOPER!"})
        }
    }else{
        res.send({message: "You are not allowed to perform this action!"})
    }
})
router.put('/changeGrade/:phoneNumber', checkTokenRank, async (req, res) => {
    const {Grade, StudyingSection} = req.body;
    if (req.rank === 1 || req.rank === 2){
        try{
            const acc = await AccountsCollection.findOne({phoneNumber: {$eq: req.params.phoneNumber}});
            await AccountsCollection.updateOne(acc, {$set:{Grade: Grade, StudyingSection: StudyingSection}});
            res.send({success: true})
        }catch(err){
            res.send({err: err  + ", [500] changeGrade, SEND THIS TO THE DEVELOPER!"})
        }
    }else{
        res.send({message: "You are not allowed to perform this action!"})
    }
})
router.put('/changeLanguageSection/:phoneNumber', checkTokenRank, async (req, res) => {
    const {LanguageSection} = req.body;
    if (req.rank === 1 || req.rank === 2){
        try{
            const acc = await AccountsCollection.findOne({phoneNumber: {$eq: req.params.phoneNumber}});
            await AccountsCollection.updateOne(acc, {$set:{LanguageSection: LanguageSection}});
            res.send({success: true})
        }catch(err){
            res.send({err: err  + ", [500] changeGrade, SEND THIS TO THE DEVELOPER!"})
        }
    }else{
        res.send({message: "You are not allowed to perform this action!"})
    }
})
router.put('/changeParentalphoneNumber/:phoneNumber', checkTokenRank, async (req, res) => {
    const {ParentalphoneNumber} = req.body;
    if (req.rank === 1 || req.rank === 2){
        try{
            const acc = await AccountsCollection.findOne({phoneNumber: {$eq: req.params.phoneNumber}});
            await AccountsCollection.updateOne(acc, {$set:{ParentalphoneNumber: ParentalphoneNumber}});
            res.send({success: true})
        }catch(err){
            res.send({err: err  + ", [500] changeParentalphoneNumber, SEND THIS TO THE DEVELOPER!"})
        }
    }else{
        res.send({message: "You are not allowed to perform this action!"})
    }
})

///////////////////////////////////////////
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;
const twilioClient = require('twilio')(accountSid, authToken);

//router.get('/sms', async(req, res) =>{
// Destination folder to save the JSON files
/*const fs = require('fs-extra');

// Connect to MongoDB and export collections
async function exportMongoCollections(db, destinationFolder) {
    try {

    // Get all collection names
    const collectionNames = await db.listCollections().toArray();

    // Ensure the destination folder exists
    await fs.ensureDir(destinationFolder);

    // Export each collection to JSON
    for (const collection of collectionNames) {
      const collectionName = collection.name;
      const data = await db.collection(collectionName).find().toArray();
      const filePath = `${destinationFolder}/${collectionName}.json`;

      // Write data to JSON file
      await fs.writeJson(filePath, data, { spaces: 2 });
      console.log(`Collection "${collectionName}" exported to ${filePath}`);
    }

    console.log('All collections exported successfully.');

    // Close the MongoDB connection
    client.close();
  } catch (error) {
    console.error('Error occurred:', error);
  }
}

// Run the exportMongoCollections function
exportMongoCollections(Subjects_Database, './Databases/Subjects');*/

    /*const colls = await Subjects_Database.listCollections().toArray();
    for (const coll of colls){
        const collectionName = coll.name;
        const docs = await Subjects_Database.collection(collectionName).find({}).toArray();
        for (const doc of docs){
            await Subjects_Database.collection(collectionName).updateOne(doc, {$set: {CreationDate: new Date()}});
        }
    }*/

/*const fs = require('fs');
const path = require('path');

const dataFolderPath = './Databases/Alwael_Users_Database';  // Update the path as needed

async function importCollections() {
  try {
    const folderName = path.basename(dataFolderPath);
    const db = client.db(folderName);
    
    const files = fs.readdirSync(dataFolderPath);
    for (const file of files) {
      if (file.endsWith('.json')) {
        const collectionName = path.basename(file, '.json');
        const collection = db.collection(collectionName);
        const filePath = path.join(dataFolderPath, file);
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        if (data.length > 0) {
            const dataWithNullId = data.map(doc => {
                doc._id = null;
                return doc;
            });
            
            await collection.insertMany(Array.from(dataWithNullId));
            console.log(`Imported ${data.length} documents into collection ${collectionName}`);
        }else{
            await collection.insertOne({deleteMe: true});
        }
      }
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

importCollections();*/

/*async function deleteDocumentsWithFlag() {  
    try {
      const db = client.db('Subjects'); // Replace with your database name
  
      // List all collection names in the database
      const collectionNames = await db.listCollections().toArray();
  
      for (const collectionInfo of collectionNames) {
        const collectionName = collectionInfo.name;
        const collection = db.collection(collectionName);
  
        try {
            const deleteResult = collection.updateMany(
                {},
                [
                   {
                      $set: {
                         CreationDate: {
                            $toDate: "$CreationDate" // المفروض ما عدا teachers, grades
                         }
                      }
                   }
                ]
             )     
          //const deleteResult = await collection.deleteMany({ deleteMe: true });
          console.log(`Deleted ${deleteResult.deletedCount} documents from collection ${collectionName}`);
        } catch (deleteError) {
          console.error(`Error deleting documents from collection ${collectionName}:`, deleteError);
        }
      }
    } catch (connectionError) {
      console.error('Error connecting to the database:', connectionError);
    }
  }
  
  // Call the function to delete documents with {deleteMe: true} from all collections
  deleteDocumentsWithFlag();*/

    //res.render('sms.hbs');
//})

/*router.post('/sms', async (req, res) =>{
    try{
        const formattedPhoneNumber = await twilioClient.lookups.v2.phoneNumbers(req.body.phoneInput).fetch();
        twilioClient.messages
        .create({
            body: 'wow new message',
            from: twilioPhoneNumber,
            to: formattedPhoneNumber.phoneNumber
        })
        .then(message => console.log(message.sid))
        .done();
    }catch{
        res.status(500);
    }
})*/

module.exports = router;