const Countdown = document.querySelector('.Countdown');
const dateString = Countdown.textContent;
const Hours = dateString.split(':')[0];
const Minutes = dateString.split(':')[1];
const Seconds = dateString.split(':')[2];
const modalParagraph = document.querySelector('.para');
const LectureName = decodeURIComponent(location.href.split('/')[6])
let phoneNumber;

new Promise((resolve, reject) =>{
    if (GotToken == false) {reject("There's no token, cannot load account data!")};
    setInterval(() => {
        if (FetchUserData != undefined){
            resolve(FetchUserData);
        }
    }, 100);
}).then(UserData => {
    phoneNumber = UserData.phoneNumber;
    fetch(`${location.origin}/mySubjects/lecture/loadRemainingTime?${UserData.phoneNumber}&${LectureName}`, {method:"GET"}).then(response => response.json()).then(response =>{
        if (response.RemainingTime){
            Countdown.textContent = response.RemainingTime;
            modalParagraph.textContent = 
            `في نظام الساعات المتوقعة, لكل حصة مدة متوقعة لأنهائها
            في العادة يكون اكبر من مدة محتوي الحصة بالضعف, يقام بأعادة تسجيل المدة المتبقية كل 5 ثواني
            , في حالة انتهاء المدة المتبقية لا يمكن الرجوع لمشاهدة الحصة مرة اخري , لكن يمكن حل الواجب
            , اذا أردت ان تشاهد الحصة مرة اخري يمكنك شراء الحصة مرة اخري
            , لذا يرجي الحذر وعدم ترك صفحة الحصة مفتوحة لمدة طويلة وعدم المذاكرة`
            target_date = GetTargetDate(Countdown.textContent);
            setInterval(function () { getCountdown(); }, 1000);    
        }
    }).catch(err => {
        location.href = "/mySubjects?err=CannotGetTheRemainingTime";
    });
})

function GetTargetDate(timeToAdd){
    // Get the current date and time
    var currentDate = new Date();
    
    // Split the time into hours, minutes, and seconds
    var [hours, minutes, seconds] = timeToAdd.split(':');
    
    // Add the time duration to the current date
    currentDate.setHours(currentDate.getHours() + parseInt(hours, 10));
    currentDate.setMinutes(currentDate.getMinutes() + parseInt(minutes, 10));
    currentDate.setSeconds(currentDate.getSeconds() + parseInt(seconds, 10));
    
    // Store the target date
    var targetDate = currentDate;
    return targetDate;
}

var target_date;
var hours, minutes, seconds; // variables for time units

function getCountdown(){
    if (hours === "00" && minutes === "00" && seconds === "01"){
        SaveRemainingTime(Countdown.textContent);
        setTimeout(() => {
            location.reload();
        }, 2000);
        console.log('time finished');
    }else{
	    // find the amount of "seconds" between now and target
	    var current_date = new Date().getTime();
	    var seconds_left = (target_date - current_date) / 1000;

	    hours = pad( parseInt(seconds_left / 3600) );
	    seconds_left = seconds_left % 3600;

	    minutes = pad( parseInt(seconds_left / 60) );
	    seconds = pad( parseInt( seconds_left % 60 ) );

	    // format countdown string + set tag value
	    Countdown.textContent = hours + ":" + minutes + ":" + seconds;
    }
}

function pad(n) {
	return (n < 10 ? '0' : '') + n;
}

// Save remaining time every 5 seconds
function SaveRemainingTime(val){
    new Promise((resolve, reject) =>{
        if (!GotToken) {reject("There's no token, cannot load account data!")};
        setInterval(() => {
            if (FetchUserData != undefined){
                resolve(FetchUserData);
            }
        }, 100);
    }).then(UserData => {
        var data = {
            RemainingTime: val,
            phoneNumber: UserData.phoneNumber,
            LectureName
        }
        fetch(`${location.origin}/mySubjects/lecture`, {method:'PUT', headers:{"Content-type": "application/json"}, body: JSON.stringify(data)}).catch(err => console.log(err));    
    })
}

setInterval(function () {
    SaveRemainingTime(Countdown.textContent);
}, 5000);

function finishLecture(){
    const data = {
        LectureName,
        phoneNumber
    }
    fetch(`${location.origin}/mySubjects/lecture/toHomework?LectureName=${data.LectureName}&phoneNumber=${data.phoneNumber}`, {method:"GET"}).then(response => response.json()).then(result =>{
        if (result.success){
            const url = location.href.replace('/Watch', '/Homework');
            location.href = url;
            console.log('success')
        }else{
            console.log('error');
        }
    });
} 