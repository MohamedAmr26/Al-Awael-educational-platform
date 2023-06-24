const subjectID = String(location.search).slice(1,-1).split('&')[0];
const EncodedLectureName = String(location.search).slice(1,-1).split('&')[1];
const LectureName = decodeURI(location.search).split('&')[1];
var ProcessDone = false;

new Promise((resolve, reject) =>{
    if (GotToken == false) {reject("There's no token, cannot load account data!")};
    setInterval(() => {
        if (FetchUserData != undefined){
            resolve(FetchUserData);
        }
    }, 100);
}).then(UserData => {
    fetch(`${location.origin}/mySubjects/lecture/redirector?LectureName=${LectureName}&subjectID=${subjectID}&phoneNumber=${UserData.phoneNumber}`, {method:"GET"}).then(response => response.json()).then(response =>{
        if (response.success){
            console.log('User validated!')
            ProcessDone = true;
            
            if (location.href.split('&')[2] === "HomeworkTRUE"){
                location.href = String(location.href.split('&')[0]) + '&' + String(location.href.split('&')[1]);
            }
            if (typeof StopLoading === 'function'){
                StopLoading();
            }
        }else if (response.Homework){
            console.log('User homework!')
            ProcessDone = true;
            
            if (location.href.split('&')[2] !== "HomeworkTRUE"){
                location.href = location.href+ '&HomeworkTRUE';
            }
            if (typeof StopLoading === 'function'){
                StopLoading();
            }
        }else{
            location.href = "/mySubjects";
        }
    })
})