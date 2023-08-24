function getAllChildElements(element) {
    var result = [];

    function traverse(element) {
        var children = element.children;
        for (var i = 0; i < children.length; i++) {
        var child = children[i];
        result.push(child);
        traverse(child);
        }
    }

    traverse(element);
    return result;
}

function UnlockHolders(){
    getAllChildElements(document.body).forEach((ele) => {
        if (ele.classList){
            if (ele.id !== "LectureTeacherSelect"){
                ele.removeAttribute('disabled');
            }
            if (ele.classList.contains('hidden')){
                ele.remove();
            }
        }
    })
    LectureName.value = '';
    LecturePrice.value = '';
    EstimatedTime.value = "00:00:01";
}

const DeleteQuestion = document.querySelector('.DeleteQuestion');
const AddQuestion = document.querySelector('.AddQuestion');
const CloneQuestion = document.querySelector('.CloneQuestion');
var questionsTitles = {

}
DeleteQuestion.addEventListener('click', () => {
    if (QuestionsHolder.children.length > 1){
        delete questionsTitles[QuestionsHolder.lastElementChild.getAttribute('qindex')];
        QuestionsHolder.removeChild(QuestionsHolder.lastElementChild);
    }
})
function AddQuestionu(cloned, append){
    cloned.childNodes.item(1).setAttribute('src', '');
    cloned.childNodes.item(3).value = '';
    if (append == true){
        cloned.setAttribute('qindex', 0);
    }else{
        cloned.setAttribute('qindex', QuestionsHolder.children.length);
    }

    const i = cloned.getAttribute('qindex');

    cloned.querySelector('.Answers').childNodes.forEach((current, index) => {
        if (!current.classList){return};
        
        current.childNodes.forEach(inputs => {
            if (!inputs.classList){return};

            if (inputs.getAttribute('type') === "radio"){
                inputs.setAttribute('name', "radio-group-"+i);
                inputs.value = '';
            }else{
                inputs.value = '';
            }
        })
    })

    cloned.childNodes.item(7).addEventListener('click', () => {
        const questionImage = cloned.childNodes.item(1);
        questionImage.setAttribute('src', '');
    })
}
AddQuestion.addEventListener('click', () => {
    let ContentQuestion = document.querySelector('.Question')
    const cloned = ContentQuestion.cloneNode(true);
    QuestionsHolder.appendChild(cloned);
    AddQuestionu(cloned);
})

CloneQuestion.addEventListener('click', () => {
    const cloned = QuestionsHolder.lastElementChild.cloneNode(true);
    cloned.setAttribute('qindex', QuestionsHolder.children.length);

    const i = cloned.getAttribute('qindex');
    cloned.querySelector('.Answers').childNodes.forEach(current => {
        if (!current.classList){return};
        current.childNodes.forEach(inputs => {
            if (!inputs.classList ){return};
            if (inputs.getAttribute('type') === "radio"){
                inputs.setAttribute('name', "radio-group-"+i)
            }
        })
    })
    QuestionsHolder.appendChild(cloned)

    cloned.childNodes.item(7).addEventListener('click', () => {
        const questionImage = cloned.childNodes.item(1);
        questionImage.setAttribute('src', '');
    })
})

const DeleteContent = document.querySelector('.DeleteContent');
const AddContent = document.querySelector('.AddContent');

DeleteContent.addEventListener('click', () => {
    if (ContentHolder.children.length > 1){
        ContentHolder.removeChild(ContentHolder.lastElementChild);
    }
})
AddContent.addEventListener('click', () => {
    const ContentVideo = document.querySelector('#ContentVideo');
    const cloned = ContentVideo.cloneNode(true);
    cloned.childNodes.item(1).value = '';
    cloned.childNodes.item(5).value = '';
    ContentHolder.appendChild(cloned)
})

document.forms[0].onsubmit = async function(e){
    e.preventDefault();
    if (!document.getElementById('UpdateButton')){return}
    let Lecture = {
        LectureName: LectureName.value,
        LecturePrice: LecturePrice.value,
        EstimatedTime: EstimatedTime.value,
        LectureContent: {},
        LectureHomework: {},
        LectureTeacher: LectureTeacherSelect.value,
        CreationDate: new Date()
    }

    for (let i = 0; i < ContentHolder.children.length; i++){
        Lecture.LectureContent[ContentHolder.children[i].children[0].value] = ContentHolder.children[i].children[2].value;
    }
    for (let i = 0; i < QuestionsHolder.children.length; i++){
        const questionTitle = QuestionsHolder.children[i].querySelector('#Question');
        const answers = QuestionsHolder.children[i].querySelector('.Answers');
        var answersList = {};

        for (let x = 0; x < 4; x++){
            answersList[answers.children[x].children[1].value] = answers.children[x].children[0].checked;
        }
        Lecture.LectureHomework[questionTitle.value] = answersList;
    }

    // Send the Lecture to the database
    fetch(`${location.origin}/admin/updateLecture`, {method:"PUT", headers: {"Content-type": "application/json; charset=UTF-8"}, body: JSON.stringify({Lecture, SubjectID: subjectsSelect.value, LectureID: lecturesSelect.value})}).then(response => response.json()).then(response =>{
        if (response.success){
            Swal.fire({
                title: '!تم تعديل الحصة بنجاح',
                text: 'تم حفظ التعديلات التي قمت بها علي الحصة',
                icon: 'success',
                allowOutsideClick: false
            }).then((result) => {
                if (result.isConfirmed === true){
                    location.reload();
                }
            })
        }else if(response.error){
            alert(response.error);
        }
    }).catch(err => {
        console.log("cannot update the lecture to the database, ",err);
    })
}