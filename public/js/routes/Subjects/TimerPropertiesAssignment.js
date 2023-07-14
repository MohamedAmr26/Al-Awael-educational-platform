const Countdown = document.querySelector('.Countdown');
const dateString = Countdown.textContent;
const Hours = dateString.split(':')[0];
const Minutes = dateString.split(':')[1];
const Seconds = dateString.split(':')[2];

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

let target_date = GetTargetDate(Countdown.textContent);
let hours, minutes, seconds; // variables for time units

function getCountdown(){
    if (hours === "00" && minutes === "00" && seconds === "01"){
        canAsk = false;
        finishLecture();
        clearInterval(inter);
        location.reload();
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
var inter = setInterval(function () { getCountdown(); }, 1000);

function pad(n) {
	return (n < 10 ? '0' : '') + n;
}