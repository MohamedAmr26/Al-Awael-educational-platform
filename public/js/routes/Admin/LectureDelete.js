const gradeSelect = document.querySelector('#Grade');
const subjectsSelect = document.querySelector('#Subjects');
const lecturesSelect = document.querySelector('#LectureChoose');
let obj = {};

const LectureName = document.querySelector('#LectureName');
const LecturePrice = document.querySelector('#LecturePrice');
const LectureTeacherSelect = document.querySelector('#LectureTeacherSelect');
const EstimatedTime = document.querySelector('#EstimatedTime');
const ContentVideo = document.querySelector('#ContentVideo');
const ContentHolder = document.querySelector('.ContentHolder');
const Question = document.querySelector('.Question');
const QuestionsHolder = document.querySelector('.QuestionsHolder');

function CreateOption(select, Option_Text , Option_Value){
    let newOption = new Option(Option_Text,Option_Value);
    select.add(newOption, undefined);
}

function UpdateOptions(){
    LectureName.value = '';
    LecturePrice.value = '';
    EstimatedTime.value = '';
    LectureTeacherSelect.value = '';
    clearInputs()
    const Grade = gradeSelect.value;
    while (subjectsSelect.options.length > 0) {
        subjectsSelect.remove(0);
    }
    fetch(`${location.origin}/admin/subjectsFromGrade?Grade=${gradeSelect.value}`,{method:"GET", headers: {"Content-type": "application/json; charset=UTF-8"}}).then(response => response.json()).then(result =>{
        var addedOptions = {};
        result.forEach((current, index) => {
            for (let i = 0; i < Object.values(current.Subjects).length; i++){
                if (!addedOptions.hasOwnProperty(Object.keys(current.Subjects)[i])){
                    addedOptions[Object.keys(current.Subjects)[i]] = Object.values(current.Subjects)[i];
                    CreateOption(subjectsSelect, Object.values(current.Subjects)[i], Object.keys(current.Subjects)[i]);
                }
            }
            if (index+1 === current.length){
                addedOptions = {};
            }
        });
        UpdateLectures();
    }).catch(error =>{
        // failed
        alert('please try again, error in fetching!' + error)
        location.href = '/admin/panel';
    })
}
function UpdateLectures(){
    clearInputs()

    fetch(`${location.origin}/admin/lecturesFromSubject?subject=${subjectsSelect.value}`,{method:"GET", headers: {"Content-type": "application/json; charset=UTF-8"}}).then(response => response.json()).then(result =>{
        if (!result.EmptyInput && !result.cannotFindCollection && !result.ServerError){
            while (lecturesSelect.options.length > 0) {
                lecturesSelect.remove(0);
            }
            obj = result;
            result.map((ele) => {
                CreateOption(lecturesSelect, ele.LectureName , ele._id);
                ShowDetails(ele);
            });
        }else{
            alert(result);
        }
    }).catch(error =>{
        // failed
        alert('please try again, error in fetching!' + error)
        location.href = '/admin/panel';
    })
}
UpdateOptions();

function clearInputs(){
    for (let ele of ContentHolder.querySelectorAll('#ContentVideo:not(.hidden)')){
        ele.remove();
    }
    for (let ele of QuestionsHolder.querySelectorAll('.Question:not(.hidden)')){
        ele.remove();
    }
}

function ShowDetails(obj){
    if (lecturesSelect.value !== obj._id){return}
    clearInputs();
    LectureName.value = obj.LectureName;
    LecturePrice.value = obj.LecturePrice;
    EstimatedTime.value = obj.EstimatedTime;
    LectureTeacherSelect.value = obj.LectureTeacher;
    console.log(obj.LectureTeacher, obj)

    for (let index = 0; index < Object.keys(obj.LectureHomework).length; index++){
        const cloneQuestion = Question.cloneNode(true);
        cloneQuestion.classList.remove("hidden");
        cloneQuestion.querySelector('#Question').value = Object.keys(obj.LectureHomework)[index];
        
        if((obj.LectureHomeworkImageURLs)[index] !== "None"){
            cloneQuestion.querySelector('.QuestionImage').setAttribute('src', (obj.LectureHomeworkImageURLs)[index]);
        }

        let x = 0;
        for (let answerKey in obj.LectureHomework[Object.keys(obj.LectureHomework)[index]]){
            cloneQuestion.querySelector('.Answers').children[x].querySelector('#answerInput').value = answerKey;
            x++;
        }
        for (let answerI = 0; answerI < Object.values(Object.values(obj.LectureHomework)[index]).length; answerI++){
            cloneQuestion.querySelector('.Answers').children[answerI].querySelector('#AnswerO').setAttribute('name', 'radio-group'+index);
            if (Object.values(Object.values(obj.LectureHomework)[index])[answerI] === true){
                cloneQuestion.querySelector('.Answers').children[answerI].querySelector('#AnswerO').disabled = false;
                cloneQuestion.querySelector('.Answers').children[answerI].querySelector('#AnswerO').setAttribute('checked', '');
            }
        }
        
        QuestionsHolder.append(cloneQuestion);
    }

    for (let index = 0; index < Object.keys(obj.LectureContent).length; index++){
        const cloneContentVideo = ContentVideo.cloneNode(true);
        cloneContentVideo.classList.remove("hidden");
        cloneContentVideo.querySelector('#VideoName').value = Object.keys(obj.LectureContent)[index];
        cloneContentVideo.querySelector('#VideoID').value = Object.values(obj.LectureContent)[index];
        ContentHolder.append(cloneContentVideo);
    }
}

function ChangeLecture(){
    obj.map((ele) => {
        if (ele._id === lecturesSelect.value){
            ShowDetails(ele);
        }
    })
}

// Delete proccess
document.forms[0].onsubmit = function(e){
    e.preventDefault();
    if (document.getElementById('UpdateButton')){return}
    const data = {
        _id: lecturesSelect.value,
        subject: subjectsSelect.value
    }
    fetch(`${location.origin}/admin/deleteLecture`,{method:"DELETE", headers: {"Content-type": "application/json; charset=UTF-8"}, body: JSON.stringify(data)}).then(response => response.json()).then(result =>{
        if (result.Success){            
            Swal.fire({
                title: '!تم الغاء الحصة بنجاح',
                text: 'تم الغاء الحصة التي قمت بأختيارها',
                icon: 'success',
                allowOutsideClick: false
            }).then((result) => {
                if (result.isConfirmed === true){
                    location.reload();
                }
            })
        }else{
            console.log(result);
        }
    }).catch(error =>{
        // failed
        alert('please try again, error in fetching!' + error);
        location.href = '/admin/panel';
    })
}