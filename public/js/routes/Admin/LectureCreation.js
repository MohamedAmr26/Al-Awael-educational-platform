const gradeSelect = document.querySelector('#Grade');
const subjectsSelect = document.querySelector('#Subjects');
const estimatedTimeInput = document.getElementById("EstimatedTime");
const lecturePrice = document.getElementById("LecturePrice");
const LectureTeacherSelect = document.getElementById("LectureTeacherSelect");

function CreateOption(select, Option_Text , Option_Value){
    let newOption = new Option(Option_Text,Option_Value);
    select.add(newOption, undefined);
}

async function UpdateOptions(){
    const Grade = gradeSelect.value;
    while (subjectsSelect.options.length > 0) {
        subjectsSelect.remove(0);
    }
    await fetch(`${location.origin}/admin/subjectsFromGrade?Grade=${gradeSelect.value}`,{method:"GET", headers: {"Content-type": "application/json; charset=UTF-8"}}).then(response => response.json()).then(result =>{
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
        UpdateOptionsTeachers();
    }).catch(error =>{
        // failed
        alert('please try again, error in fetching!')
        location.href = '/admin/panel';
    })
}

UpdateOptions();

async function UpdateOptionsTeachers(){
    while (LectureTeacherSelect.options.length > 0) {
        LectureTeacherSelect.remove(0);
    }
    await fetch(`${location.origin}/admin/teachersFromSubject/${subjectsSelect.value}`,{method:"GET", headers: {"Content-type": "application/json; charset=UTF-8"}}).then(response => response.json()).then(result =>{
        result.forEach((current, index) => {
            CreateOption(LectureTeacherSelect, current.Name, current.Name);    
        });
    }).catch(error =>{
        // failed
        alert('please try again, error in fetching!')
        location.href = '/admin/panel';
    })
}

// force the time input into a certain format
// Add an event listener to the input field

estimatedTimeInput.addEventListener("input", function(event) {
    var input = event.target.value;
    var start = event.target.selectionStart;
    var end = event.target.selectionEnd;

    // Remove any non-digit and extra colon characters from the input
    input = input.replace(/[^\d:]/g, "");
    input = input.replace(/::+/g, ":");
    input = input.replace(/(^:|:$)/g, "");

    // Format the input as "00:00:00"
    if (input.length > 0) {
      var parts = input.split(":");
      var formatted = [];

      for (var i = 0; i < 3; i++) {
        if (i < parts.length) {
          formatted.push(parts[i].padStart(2, "0"));
        } else {
          formatted.push("00");
        }
      }

      input = formatted.join(":");
    }

    // Set the modified input value back to the input field
    event.target.value = input;

    // Restore the cursor position
    event.target.setSelectionRange(start, end);
});

lecturePrice.addEventListener('input', function() {
    // Get the entered value
    const enteredValue = parseFloat(lecturePrice.value);

    // Check if the entered value is not a positive number
    if (isNaN(enteredValue) || enteredValue <= 0) {
        lecturePrice.value = '';
    }
});

// Content Inputs
if (document.querySelector('#ContentVideo')){
    const ContentVideo = document.querySelector('#ContentVideo');
    const DeleteContent = document.querySelector('.DeleteContent');
    const AddContent = document.querySelector('.AddContent');
    const ContentHolder = document.querySelector('.ContentHolder');
    
    DeleteContent.addEventListener('click', () => {
        if (ContentHolder.children.length > 1){
            ContentHolder.removeChild(ContentHolder.lastElementChild);
        }
    })
    AddContent.addEventListener('click', () => {
        const cloned = ContentVideo.cloneNode(true);
        cloned.childNodes.item(1).value = '';
        cloned.childNodes.item(5).value = '';
        ContentHolder.appendChild(cloned)
    })    
}

// Homework Inputs
const ContentQuestion = document.querySelector('.Question');
const DeleteQuestion = document.querySelector('.DeleteQuestion');
const AddQuestion = document.querySelector('.AddQuestion');
const CloneQuestion = document.querySelector('.CloneQuestion');
const QuestionsHolder = document.querySelector('.QuestionsHolder');
const openExcelSheet = document.querySelector('#openExcelSheet');

const ContentQuestion2 = document.querySelector('.Question2');
const DeleteQuestion2 = document.querySelector('.DeleteQuestion2');
const AddQuestion2 = document.querySelector('.AddQuestion2');
const CloneQuestion2 = document.querySelector('.CloneQuestion2');
const QuestionsHolder2 = document.querySelector('.QuestionsHolder2');
const openExcelSheet2 = document.querySelector('#openExcelSheet2');

function DeleteImage(button){
    button.parentElement.querySelector('.QuestionImage').setAttribute('src', '');
}
function onImageInput(input){
    const file = input.files[0];
    const questionImage = input.parentElement.parentElement.childNodes.item(1);
    questionImage.setAttribute('src', window.URL.createObjectURL(file));
}

HomeworkInputs(ContentQuestion, DeleteQuestion, AddQuestion, CloneQuestion, QuestionsHolder, openExcelSheet, '1');
if (document.querySelector('.CloneQuestion2')){HomeworkInputs(ContentQuestion2, DeleteQuestion2, AddQuestion2, CloneQuestion2, QuestionsHolder2, openExcelSheet2, '2')}

function HomeworkInputs(ContentQuestion, DeleteQuestion, AddQuestion, CloneQuestion, QuestionsHolder, openExcelSheet, xyz){
    let questionsTitles = {}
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
    
        cloned.childNodes.item(11).childNodes.forEach((current, index) => {
            if (!current.classList){return};
            
            current.childNodes.forEach(inputs => {
                if (!inputs.classList){return};
    
                if (inputs.getAttribute('type') === "radio"){
                    inputs.setAttribute('name', "radio-group-"+i+"-Group-"+xyz);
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
    
    AddQuestionu(ContentQuestion, true);
    
    AddQuestion.addEventListener('click', () => {
        const cloned = ContentQuestion.cloneNode(true);
        AddQuestionu(cloned);
        QuestionsHolder.appendChild(cloned);
    })
    
////////////////// FOR TESTING ONLY ////////////////////////////////////////////////////
/*
    gradeSelect.value = "1S"
    UpdateOptions()
    LectureName.value = "Unité 1: Le Club des citadins"
    LecturePrice.value = 30
    document.querySelector('#MinimumRate').value = 50
    estimatedTimeInput.value = "01:00:00"

    QuestionsHolder.firstElementChild.childNodes.item(3).value = 'question 0';
    QuestionsHolder.firstElementChild.childNodes.item(11).childNodes.forEach((current, index) => {
        if (!current.classList){return};
        let counting = 1;
        current.childNodes.forEach(inputs => {
            if (!inputs.classList){return};
            counting+=1;
            if (inputs.getAttribute('type') !== "radio"){
                inputs.value = 'answer' + counting;
            }else{
                inputs.checked = true
            }
        })
    })

    for (let i = 1; i< 5; i++){
        const cloned = ContentQuestion.cloneNode(true);

        AddQuestionu(cloned);
        cloned.childNodes.item(3).value = 'question '+i;
        cloned.childNodes.item(11).childNodes.forEach((current, index) => {
            if (!current.classList){return};
            let counting = 1;
            current.childNodes.forEach(inputs => {
                if (!inputs.classList){return};
                counting+=1;
                if (inputs.getAttribute('type') !== "radio"){
                    inputs.value = 'answer' + counting;
                }else{
                    inputs.checked = true
                }
            })
        })
        QuestionsHolder.appendChild(cloned);
    }
    */
////////////////////////////////////////////////////////////////////////////////////////
    
    CloneQuestion.addEventListener('click', () => {
        const cloned = QuestionsHolder.lastElementChild.cloneNode(true);
        cloned.setAttribute('qindex', QuestionsHolder.children.length);
    
        const i = cloned.getAttribute('qindex');
        cloned.childNodes.item(11).childNodes.forEach(current => {
            if (!current.classList){return};
            current.childNodes.forEach(inputs => {
                if (!inputs.classList ){return};
                if (inputs.getAttribute('type') === "radio"){
                    inputs.setAttribute('name', "radio-group-"+i+"-Group-"+xyz)
                }
            })
        })
        QuestionsHolder.appendChild(cloned)
    
        cloned.childNodes.item(7).addEventListener('click', () => {
            const questionImage = cloned.childNodes.item(1);
            questionImage.setAttribute('src', '');
        })
    })
        
    setInterval(() => {    
        var inputs = document.getElementsByClassName('QuestionInput');
        for (let inputIndex = 0; inputIndex < inputs.length; inputIndex++){
            const input = inputs[inputIndex];
            if (input.value != ''){
                input.parentElement.querySelector('#SimiliarMessage').classList.add('hidden');
                questionsTitles[input.parentElement.getAttribute('qindex')] = input.value;
    
                for (let i = 0; i < Object.values(questionsTitles).length; i++){
                    if (questionsTitles[input.parentElement.getAttribute('qindex')] === Object.values(questionsTitles)[i] && input.parentElement.getAttribute('qindex') != Object.keys(questionsTitles)[i]){
                        input.parentElement.querySelector('#SimiliarMessage').classList.remove('hidden');
                    }else if(questionsTitles[input.parentElement.getAttribute('qindex')] !== Object.values(questionsTitles)[i]){
                        input.parentElement.querySelector('#SimiliarMessage').classList.add('hidden');
                    }
                }
            }
        }
    }, 500);
    
    // importing excel sheet
    openExcelSheet.oninput = function(){
        const file = openExcelSheet.files[0];
    
        var reader = new FileReader();
        reader.onload = function(e) {
            var data = new Uint8Array(e.target.result);
            var workbook = XLSX.read(data, { type: 'array' });
    
            var firstSheetName = workbook.SheetNames[0];
            var firstSheet = workbook.Sheets[firstSheetName];
            var excelData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });
    
            console.log(excelData);
            turnExcelDataIntoQuestion(excelData);
        };
        reader.readAsArrayBuffer(file);
    }
    
    function turnExcelDataIntoQuestion(excelData){    
        excelData.map((row) => {
            // 0 Title
            // 1 Choice1
            // 2 Choice2
            // 3 Choice3
            // 4 Choice4
            // 5 CorrectChoice
    
            let i = QuestionsHolder.children.length+1;
            if (QuestionsHolder.children[0].querySelector('.AnswerTitle').value === ""){i-=1}
            console.log(i)
            const clonedQues = ContentQuestion.cloneNode(true);
            clonedQues.querySelector('.QuestionImage').setAttribute('src', '');
            clonedQues.querySelector('#Question').value = row[0];
            let index = 0;
            for (let answer of clonedQues.querySelector('.Answers').children){
                answer.querySelector('#AnswerO').setAttribute('name', "radio-group-"+i+"-Group-"+xyz);
                answer.querySelector('.AnswerTitle').value = row[index+1];
                index++;
                if (answer.querySelector('.AnswerTitle').value === row[5]){
                    answer.querySelector('#AnswerO').setAttribute('checked', 'true');
                }
            }
            QuestionsHolder.appendChild(clonedQues);
    
            // delete previous question if empty
            if (QuestionsHolder.children[0].querySelector('.AnswerTitle').value === ""){
                QuestionsHolder.children[0].remove();
            }
        })
    }
}