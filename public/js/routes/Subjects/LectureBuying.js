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
                }else if (response.err){
                    Swal.fire({
                        title: 'حدث خطأ',
                        text: response.err,
                        icon: 'error',
                        allowOutsideClick: true
                    })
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
            // Clean up the localstorage variables
            if (localStorage.getItem('AnswersCorrection')){
                localStorage.setItem('AnswersCorrection', {});
                localStorage.setItem('UnmarkedAnswers', {});    
            }
            
            modal.classList.add('hidden');

                // Fetch to buy the lecture
                axios.post(`${location.origin}/mySubjects/lecture`, {
                    // Request body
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
        }
    }

    setTimeout(() => {
        Debounce = false;
    }, 4000);
}

function DeleteAll(buttons){
    buttons.remove();
}
const LectureDivs = Array.from(document.getElementsByClassName('Lecture'));
for (const Lecture of LectureDivs){
    if (Lecture.querySelector('.LecName')){
        const LectureName = Lecture.querySelector('.LecName').textContent;
        
        fetch(`${location.origin}/mySubjects/getButtonSort/${location.href.split('/')[4]}/${LectureName}`, {method:"GET"}).then(response => response.json()).then(response =>{
            if (response.BuyButton){
                if (Lecture.querySelector('.BuyButton')){
                    Lecture.querySelector('.BuyButton').classList.remove('hidden');

                    DeleteAll(Lecture.querySelector('.BoughtButton'));
                    DeleteAll(Lecture.querySelector('.HomeworkButton'));
                    DeleteAll(Lecture.querySelector('.GotButton'));
                }else{console.error('not found (BuyButton)')}
            }else if(response.BoughtButton){
                if (Lecture.querySelector('.BoughtButton')){
                    Lecture.querySelector('.BoughtButton').classList.remove('hidden');

                    DeleteAll(Lecture.querySelector('.BuyButton'));
                    DeleteAll(Lecture.querySelector('.HomeworkButton'));
                    DeleteAll(Lecture.querySelector('.GotButton'));
                }else{console.error('not found (BoughtButton)')}
            }else if(response.HomeworkButton){
                if (Lecture.querySelector('.HomeworkButton')){
                    Lecture.querySelector('.HomeworkButton').classList.remove('hidden');

                    DeleteAll(Lecture.querySelector('.BoughtButton'));
                    DeleteAll(Lecture.querySelector('.BuyButton'));
                    DeleteAll(Lecture.querySelector('.GotButton'));
                }else{console.error('not found (HomeworkButton)')}
            }else if(response.GotButton){
                if (Lecture.querySelector('.GotButton')){
                    Lecture.querySelector('.GotButton').classList.remove('hidden');

                    DeleteAll(Lecture.querySelector('.BoughtButton'));
                    DeleteAll(Lecture.querySelector('.HomeworkButton'));
                    DeleteAll(Lecture.querySelector('.BuyButton'));
                }else{console.error('not found (GotButton)')}
            }else if(response.err){
                Swal.fire({
                    title: 'حدث خطأ',
                    text: response.err,
                    icon: 'error',
                    allowOutsideClick: true
                })
            }
        }).catch(err => {
            console.log(err);
        })
    }
}

const AssignmentDivs = Array.from(document.getElementsByClassName('Assignment'));
for (const Assignment of AssignmentDivs){
    if (Assignment.querySelector('.AssignmentName')){
        const AssignmentName = Assignment.querySelector('.AssignmentName').textContent;

        fetch(`${location.origin}/assignment/getButtonSort/${location.href.split('/')[4]}/${AssignmentName}`, {method:"GET"}).then(response => response.json()).then(response =>{
            if (response.BuyButton){
                if (Assignment.querySelector('.BuyButton')){
                    Assignment.querySelector('.BuyButton').classList.remove('hidden');

                    DeleteAll(Assignment.querySelector('.BoughtButton'));
                    DeleteAll(Assignment.querySelector('.DoneButton'));
                    DeleteAll(Assignment.querySelector('.GotButton'));
                }else{console.error('not found (BuyButton)')}
            }else if(response.BoughtButton){
                if (Assignment.querySelector('.BoughtButton')){
                    Assignment.querySelector('.BoughtButton').classList.remove('hidden');

                    DeleteAll(Assignment.querySelector('.BuyButton'));
                    DeleteAll(Assignment.querySelector('.DoneButton'));
                    DeleteAll(Assignment.querySelector('.GotButton'));
                }else{console.error('not found (BoughtButton)')}
            }else if(response.DoneButton){
                if (Assignment.querySelector('.DoneButton')){
                    Assignment.querySelector('.DoneButton').classList.remove('hidden');

                    DeleteAll(Assignment.querySelector('.BoughtButton'));
                    DeleteAll(Assignment.querySelector('.BuyButton'));
                    DeleteAll(Assignment.querySelector('.GotButton'));
                }else{console.error('not found (DoneButton)')}
            }else if(response.GotButton){
                if (Assignment.querySelector('.GotButton')){
                    Assignment.querySelector('.GotButton').classList.remove('hidden');

                    DeleteAll(Assignment.querySelector('.DoneButton'));
                    DeleteAll(Assignment.querySelector('.BoughtButton'));
                    DeleteAll(Assignment.querySelector('.BuyButton'));
                }else{console.error('not found (GotButton)')}
            }else if(response.err){
                Swal.fire({
                    title: 'حدث خطأ',
                    text: response.err,
                    icon: 'error',
                    allowOutsideClick: true
                })
            }
        }).catch(err => {
            console.log(err);
        })
    }
}