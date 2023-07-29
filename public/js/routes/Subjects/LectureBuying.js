function OpenBuyModal(Name, teacher, Price, EstimatedTime, val){
    const modal = document.querySelector('#modal');
    const LectureNameInput = document.querySelector('.LectureNameModal');
    const LecturePriceInput = document.querySelector('.LecturePriceModal');
    const LectureTeacherInput = document.querySelector('.LectureTeacherModal');
    const EstimatedTimeInput = document.querySelector('.LectureEstimatedModal');
    const RemainingTimeInput = document.querySelector('.LectureRemainingModal');

    if (modal.classList.contains('hidden')){
        if (!val){
            modal.classList.remove('hidden');
        }
        LectureNameInput.textContent = Name;
        LecturePriceInput.textContent = Price + ' جنية';
        LectureTeacherInput.textContent = teacher;
        EstimatedTimeInput.textContent = EstimatedTime;
        RemainingTimeInput.textContent = EstimatedTime;
    }else{
        modal.classList.add('hidden');
    }
}
function OpenBuyModalAssignment(Name, Teacher, Price, EstimatedTime, val){
    const modal = document.querySelector('#AssignmentModal');
    const LectureNameInput = document.querySelector('.AssignmentNameModal');
    const LecturePriceInput = document.querySelector('.AssignmentPriceModal');
    const TeacherInput = document.querySelector('.AssignmentTeacherModal');
    const EstimatedTimeInput = document.querySelector('.AssignmentLengthModal');

    if (modal.classList.contains('hidden')){
        if (!val){
            modal.classList.remove('hidden');
        }
        LectureNameInput.textContent = Name;
        LecturePriceInput.textContent = Price + ' جنية';
        EstimatedTimeInput.textContent = EstimatedTime;
        TeacherInput.textContent = Teacher;
    }else{
        modal.classList.add('hidden');
    }
}

let Debounce = false;
async function BuyAssignment(){
    if (Debounce == true){
        return
    }
    Debounce = true;
    const AssignmentNameInput = document.querySelector('.AssignmentNameModal').textContent;

    // Check that user can afford buying the assignment
    await fetch(`${location.origin}/assignment/checkAfford/${location.href.split('/')[4]}/${AssignmentNameInput}`, {method:"GET"}).then(response => response.json()).then(async response =>{
        if (response.success){
            SuccessCurrent = true;
            console.log('Gratuliere!, Du kannst die Prüfung kaufen!');
            await fetch(`${location.origin}/assignment/purchaseAssignment`, {method:"POST", headers: {"Content-type": "application/json; charset=UTF-8"}, body: JSON.stringify({AssignmentName: AssignmentNameInput, SubjectID: location.href.split('/')[4]})}).then(response => response.json()).then(response =>{
                if (response.success){
                    location.href = `${location.origin}/assignment/${location.href.split('/')[4]}/${AssignmentNameInput}`;
                }else{
                    console.error('Computing Error!')
                }
            }).catch(err => {
                console.log(err)
            })
        }else if (response.noBalance){
            SuccessCurrent = false;
            console.log('you cannot afford buying this assignment!');
            const ErrorMessage2 = document.querySelector('#ErrorMessage4');
            ErrorMessage2.classList.remove('hidden');
            setTimeout(() => {
                ErrorMessage2.classList.add('hidden');
            }, 1500);
        }else if (response.alreadyIn){
            SuccessCurrent = false;
            console.log('you are already in an assignment, finish it first!');
            const ErrorMessage2 = document.querySelector('#ErrorMessage3');
            ErrorMessage2.classList.remove('hidden');
            setTimeout(() => {
                ErrorMessage2.classList.add('hidden');
            }, 1500);
        }else if(response.alreadyBought){
            SuccessCurrent = false;
            console.log('you already bought an assignment, cannot buy once again!');
            const ErrorMessage2 = document.querySelector('#ErrorMessage5');
            ErrorMessage2.classList.remove('hidden');
            setTimeout(() => {
                ErrorMessage2.classList.add('hidden');
            }, 1500);
        }
    }).catch(err => {
        console.log(err)
    })

    setTimeout(() => {
        Debounce = false;
    }, 4000);
}

async function BuyLecture(){
    if (Debounce == true){
        return
    }
    Debounce = true;
    const modal = document.querySelector('#modal');
    const LectureNameInput = document.querySelector('.LectureNameModal').textContent;
    const LectureTeacherInput = document.querySelector('.LectureTeacherModal').textContent;
    const LecturePriceInput = document.querySelector('.LecturePriceModal').textContent;
    const EstimatedTimeInput = document.querySelector('.LectureEstimatedModal').textContent;
    var SuccessCurrent = false;

    // Validate that the balance equals or bigger than the lecture price
    await fetch(`${location.origin}/mySubjects/lecture/checkAfford/${location.href.split('/')[4]}/${LectureNameInput}`, {method:"GET"}).then(response => response.json()).then(async (response) =>{
        if (response.success){
            //Validate that the user don't have any current lecture
            await fetch(`${location.origin}/mySubjects/lecture/checkCurrentLecture`, {method:"GET"}).then(response => response.json()).then(response =>{
                if (response.success){
                    SuccessCurrent = true;
                    continueProccessing();
                }else if (response.fail){
                    SuccessCurrent = false;
                    console.log('you are already in a lecture, finish it first!');
                    const ErrorMessage2 = document.querySelector('#ErrorMessage2');
                    ErrorMessage2.classList.remove('hidden');
                    setTimeout(() => {
                        ErrorMessage2.classList.add('hidden');
                    }, 1500);
                }
            })
        }else if (response.lectureInPlan){
            //Validate that the user don't have any current lecture
            await fetch(`${location.origin}/mySubjects/lecture/checkCurrentLecture`, {method:"GET"}).then(response => response.json()).then((response) =>{
                if (response.success){
                    console.log('Du bist in einem Plan!');
                    if (modal.classList.contains('hidden')){
                        SuccessCurrent = true;
                        continueProccessing();
                    }else{
                        SuccessCurrent = false;
                        const ErrorMessage3 = document.querySelector('#ErrorMessage3');
                        ErrorMessage3.classList.remove('hidden');
                        setTimeout(() => {
                            ErrorMessage3.classList.add('hidden');
                        }, 1500);    
                    }        
                }else if (response.fail){
                    SuccessCurrent = false;
                    console.log('you are already in a lecture, finish it first!');
                    Swal.fire({
                        title: 'حدث خطأ',
                        text: '!لا يمكنك التسجيل للحصة الا بعد الانتهاء من الحصة المسجلة حاليا',
                        icon: 'error',
                        allowOutsideClick: true
                    })        
                }
            }).catch((err) => {
                console.log(err)
            })
        }else{
            const ErrorMessage = document.querySelector('#ErrorMessage');
            ErrorMessage.classList.remove('hidden');
            setTimeout(() => {
                ErrorMessage.classList.add('hidden');
            }, 1500);
        }
    }).catch(err => {
        console.log(err)
    })
    
    async function continueProccessing(){
        if (SuccessCurrent === true){
            modal.classList.add('hidden');

            new Promise((resolve, reject) =>{
                if (GotToken == false) {reject("There's no token, cannot load account data!")};
                setInterval(() => {
                    if (FetchUserData != undefined){
                        resolve(FetchUserData);
                    }
                }, 100);
            }).then(UserData => {
                // Fetch to buy the lecture
                axios.post(`${location.origin}/mySubjects/lecture`, {
                    // Request body
                    phoneNumber: UserData.phoneNumber,
                    LectureName: LectureNameInput,
                    LectureTeacher: LectureTeacherInput,
                    LecturePrice: LecturePriceInput.split(' ')[0],
                    LectureEstimatedTime: EstimatedTimeInput,
                    LectureCollection: String(location.pathname).split('/mySubjects/')[1].split("&")[0].replace('/', '')
                }).then(response => {
                    if (response.data && response.data.success){
                        console.log('successful transaction!');
                        location.href = `${location.origin}/mySubjects/lecture/${String(location.pathname).split('/mySubjects/')[1].split("&")[0].replace('/', '')}/${LectureNameInput}`;
                    }
                }).catch(err => {
                    modal.classList.add('hidden');
                })
            })
        }
    }

    setTimeout(() => {
        Debounce = false;
    }, 4000);
}

//window.onload = function(){
    new Promise((resolve, reject) =>{
        if (GotToken == false) {reject("There's no token, cannot load account data!")};
        setInterval(() => {
            if (FetchUserData != undefined){
                resolve(FetchUserData);
            }
        }, 100);
    }).then(UserData => {
        fetch(`${location.origin}/mySubjects/getButtonSort?subjectID=${location.href.split('/')[4]}`, {method:"GET"}).then(response => response.json()).then(response =>{
            if (response.ButtonSort){
                const BoughtButtons = document.getElementsByClassName('BoughtButton');
                const HMButtons = document.getElementsByClassName('HomeworkButton');
                const BuyButtons = document.getElementsByClassName('BuyButton');
                const GotButtons = document.getElementsByClassName('GotButton');

                function DeleteAll(buttons){
                    for (let z = 0; z < buttons.length; z++){
                        if (buttons[z].classList.contains('hidden')){
                            buttons[z].remove();
                        }
                    }
                }

                Array.from(BoughtButtons).forEach((boButton, index) => {
                    response.ButtonSort.forEach((ele, y) => {
                        if (response.ButtonSort[y].split('&')[0] == "Buy" && boButton.parentElement.parentElement.querySelector('.LecName').textContent === ele.split('&')[1]){
                            BuyButtons[index].classList.remove('hidden');
                        }else if (response.ButtonSort[y].split('&')[0] == "Bought" && boButton.parentElement.parentElement.querySelector('.LecName').textContent === ele.split('&')[1]){
                            BoughtButtons[index].classList.remove('hidden');
                        }else if (response.ButtonSort[y].split('&')[0] == "Homework" && boButton.parentElement.parentElement.querySelector('.LecName').textContent === ele.split('&')[1]){
                            HMButtons[index].classList.remove('hidden');
                        }else if (response.ButtonSort[y].split('&')[0] == "Got" && boButton.parentElement.parentElement.querySelector('.LecName').textContent === ele.split('&')[1]){
                            GotButtons[index].classList.remove('hidden');
                        }
                    })
                })
                DeleteAll(BuyButtons);
                DeleteAll(BoughtButtons);
                DeleteAll(HMButtons);
                DeleteAll(GotButtons);
            }
        }).catch(err => {
            console.log(err)
            //location.href = "/mySubjects";
        })
        fetch(`${location.origin}/assignment/getButtonSort?SubjectID=${location.href.split('/')[4]}`, {method:"GET"}).then(response => response.json()).then(response =>{
            if (response.ButtonSort){
                const BoughtButtons = document.getElementsByClassName('BoughtAssignmentButton');
                const DoneButtons = document.getElementsByClassName('DoneAssignmentButton');
                const BuyButtons = document.getElementsByClassName('BuyAssignmentButton');
                const GotButtons = document.getElementsByClassName('GotButtonAssign');

                function DeleteAll(buttons){
                    for (let z = 0; z < buttons.length; z++){
                        if (buttons[z].classList.contains('hidden')){
                            buttons[z].remove();
                        }
                    }
                }

                Array.from(BoughtButtons).forEach((boButton, index) => {
                    response.ButtonSort.forEach((ele, y) => {
                        if (response.ButtonSort[y].split('&')[0] == "Buy" && boButton.parentElement.parentElement.querySelector('.AssignmentName').textContent === ele.split('&')[1]){
                            BuyButtons[index].classList.remove('hidden');
                        }else if (response.ButtonSort[y].split('&')[0] == "Bought" && boButton.parentElement.parentElement.querySelector('.AssignmentName').textContent === ele.split('&')[1]){
                            BoughtButtons[index].classList.remove('hidden');
                        }else if (response.ButtonSort[y].split('&')[0] == "Done" && boButton.parentElement.parentElement.querySelector('.AssignmentName').textContent === ele.split('&')[1]){
                            DoneButtons[index].classList.remove('hidden');
                        }else if (response.ButtonSort[y].split('&')[0] == "Got" && boButton.parentElement.parentElement.querySelector('.AssignmentName').textContent === ele.split('&')[1]){
                            GotButtons[index].classList.remove('hidden');
                        }
                    })
                })
                DeleteAll(BuyButtons);
                DeleteAll(BoughtButtons);
                DeleteAll(DoneButtons);
                DeleteAll(GotButtons);
            }
        }).catch(err => {
            console.log(err)
            //location.href = "/mySubjects";
        })
    }).catch(() => {
        location.href = "/mySubjects";
    })    
//}
