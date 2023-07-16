let AnswersSort = {};
let failed = false;
const subjectID = location.href.split('/')[4];
const AssignmentName = decodeURIComponent(location.href.split('/')[5]);

// fetch call to the server to get homework data response
fetch(`${location.origin}/assignment/${subjectID}/${AssignmentName}/loadAssignment`, {method:"GET"}).then(response => response.json()).then(result =>{
    if (result.assignmentDocument && !result.failed){
        const response = result.assignmentDocument;

        LoadOnPage(response);
        Object.keys(response.AssignmentContent).forEach((current, index) => {
            return AnswersSort[index] = Math.random() * (0.5 - -0.5) + -0.5;
        });
    }else if (result.assignmentDocument && result.failed){
        failed = true;
        const response = result.assignmentDocument;

        LoadOnPage(response);
        Object.keys(response.AlterAssignmentContent).forEach((current, index) => {
            return AnswersSort[index] = Math.random() * (0.5 - -0.5) + -0.5;
        });
    }
}).catch(err => {
    console.log(err + ", refresh the page and try again!");
});


let Checked = false;
const QuestionsHolder = document.querySelector('.QuestionsHolder');
const Question = document.querySelector('.Question');
const QuestionTitle = document.querySelector('.QuestionTitle');
const QuestionImage = document.querySelector('#QuestionImage');
const Answers = document.querySelector('.Answers');
const Answer = document.querySelector('.Answer');

let ResponseGlobal = {};
let UnmarkedAnswers = {

};

function LoadObjectsFromSessionStorage(){
    if (sessionStorage.getItem('UnmarkedAnswers')){
        sessionStorage.removeItem('UnmarkedAnswers');
    }    
}
LoadObjectsFromSessionStorage();
function AddObjectsIntoSessionStorage(){
    sessionStorage.setItem('UnmarkedAnswers', JSON.stringify(UnmarkedAnswers));    
}

function SetQuestion(Question, response, index){
    Checked = false;
    ResponseGlobal = response;

    let AssignmentContent = response.AssignmentContent;
    let AssignmentContentImageURLs = response.AssignmentContentImageURLs;
    if (failed == true){AssignmentContent = response.AlterAssignmentContent; AssignmentContentImageURLs = response.AlterAssignmentContentImagesURLs}

    QuestionTitle.innerHTML = Object.keys(AssignmentContent)[index];
    Answers.setAttribute('Qindex', index);
    if(AssignmentContentImageURLs[index] != 'None'){
        if (QuestionImage.classList.contains('hidden')) { QuestionImage.classList.remove('hidden');}
        QuestionImage.src = AssignmentContentImageURLs[index];
    }else{
        if (!QuestionImage.classList.contains('hidden')) { QuestionImage.classList.add('hidden');}
    }

    // Remove the remaining answers
    while(Answers.childElementCount > 1){
        if (!Answers.lastElementChild.classList.contains('hidden')){
            Answers.lastElementChild.remove();
        }
    }

    //Set answers
    const AnswersARR = Object.values(Object.values(AssignmentContent)[index]);
    AnswersARR.map((element, x) => {
        const newAnswer = Answer.cloneNode(true);
        newAnswer.setAttribute('index', x);
        newAnswer.querySelector('#AnswerO').id = "Answer"+x;
        newAnswer.querySelector('.AnswerTitle').setAttribute('for', "Answer"+x);
        newAnswer.querySelector('.AnswerTitle').textContent = Object.keys(Object.values(AssignmentContent)[index])[x];
        newAnswer.classList.remove('hidden');
        newAnswer.classList.add('flex');

        Object.values(UnmarkedAnswers).forEach((current, index) => {
            if (current === Answers.getAttribute('Qindex')){
                if (newAnswer.childNodes.item(3).textContent === Object.keys(UnmarkedAnswers)[index]){
                    newAnswer.childNodes.item(1).checked = true;
                    newAnswer.classList.add('selected');
                    Checked = true;
                }
            }
        });

        Object.values(Object.values(AssignmentContent)[index]).forEach((current, index) => {
            if (current === true){
                Answers.setAttribute('cIndex', index);
            }
        })
        Answers.appendChild(newAnswer);

        newAnswer.childNodes.item(1).addEventListener('click', () => {
            Checked = true;
            if (Object.values(UnmarkedAnswers).length > 0){
                Object.values(UnmarkedAnswers).forEach((cuur, index) => {
                    if (cuur === Answers.getAttribute('Qindex')){
                        delete UnmarkedAnswers[Object.keys(UnmarkedAnswers)[index]];
                        UnmarkedAnswers[newAnswer.childNodes.item(3).textContent] = Answers.getAttribute('Qindex');
                    }else if(index+1 === Object.values(UnmarkedAnswers).length && cuur != Answers.getAttribute('Qindex')){
                        UnmarkedAnswers[newAnswer.childNodes.item(3).textContent] = Answers.getAttribute('Qindex');
                    }
                })    
            }else{
                UnmarkedAnswers[newAnswer.childNodes.item(3).textContent] = Answers.getAttribute('Qindex');
            }

            Answers.childNodes.forEach((current) => {
                if (current.classList && current.classList.contains('selected')){
                    current.classList.remove('selected');
                }
            })
            newAnswer.classList.add('selected');
            AddObjectsIntoSessionStorage();
            // Make the question circle green
            Array.from(document.querySelectorAll('.Question:not(.hidden)')).forEach((ele) => {
                if (parseInt(ele.textContent)-1 === parseInt(Answers.getAttribute('qIndex'))){
                    ele.classList.add('bg-green-600');
                }
            })
        })
    })

    // RandomSortAnswers

    const AnswersSelection = document.querySelectorAll(".Answer:not(.hidden)");
    const arraySelectionAnswers = Array.from(AnswersSelection);
    arraySelectionAnswers.sort(() => AnswersSort[Answers.getAttribute('Qindex')]);
    
    arraySelectionAnswers.map((ele) => {
        Answers.appendChild(ele);
    })

    // Select question circle
    Array.from(document.querySelectorAll('.Question:not(.hidden)')).forEach((ele) => {
        if (parseInt(ele.textContent)-1 === parseInt(Answers.getAttribute('qIndex'))){
            ele.classList.add('selected');
        }else{
            ele.classList.remove('selected');
        }
    })
}

function LoadOnPage(response){
    let AssignmentContent = response.AssignmentContent;
    let AssignmentContentImageURLs = response.AssignmentContentImageURLs;
    if (failed == true){AssignmentContent = response.AlterAssignmentContent; AssignmentContentImageURLs = response.AlterAssignmentContentImagesURLs}

    for (let i = 0; i < Object.values(AssignmentContent).length; i++){
        const newQuestion = Question.cloneNode(true);
        newQuestion.textContent = i+1;
        newQuestion.classList.remove('hidden');
        newQuestion.classList.add('flex');
        QuestionsHolder.appendChild(newQuestion);

        if (i+1 === 1){
            SetQuestion(newQuestion, response, i);
        }
    }

    AddListeners(response);
}

function AddListeners(response){
    QuestionsHolder.childNodes.forEach((node) => {
        if (node.classList && node.classList.contains('Question')){
            node.addEventListener('click', () =>{
                SetQuestion(node, response, Number(node.textContent)-1);
            })
        }
    })
}


function getQuestionFromIndex(val){
    let result;
    QuestionsHolder.childNodes.forEach((current) => {
        if (current.classList && Number(current.textContent) === val+1){
            result = current;
        }
    })
    return result;
}
function CheckThatQuestionExists(index){
    let result = false;
    QuestionsHolder.childNodes.forEach((curr) => {
        if (index === Number(curr.textContent)-1){
            result = true;
        }
    })
    return result;
}
function nextQuestion(button){
    if (Debounce == false && CheckThatQuestionExists(Number(Answers.getAttribute('Qindex'))+1) == true){
        SetQuestion(getQuestionFromIndex(Number(Answers.getAttribute('Qindex'))+1), ResponseGlobal, Number(Answers.getAttribute('Qindex'))+1);
    }
}
function previousQuestion(button){
    if (Debounce == false && CheckThatQuestionExists(Number(Answers.getAttribute('Qindex'))-2) == true){
        SetQuestion(getQuestionFromIndex(Number(Answers.getAttribute('Qindex'))-1), ResponseGlobal, Number(Answers.getAttribute('Qindex'))-1);
    }
}
function getCookie(cname) {
    let name = cname + "=";
    let decodedCookie = decodeURIComponent(document.cookie);
    let ca = decodedCookie.split(';');
    for(let i = 0; i <ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) == ' ') {
            c = c.substring(1);
        }
        if (c.indexOf(name) == 0) {
            return c.substring(name.length, c.length);
        }
    }
    return "";
}  
let Debounce = false;
let submitDebounce = false;
function Submit(){
    let AssignmentContent = ResponseGlobal.AssignmentContent;
    let AssignmentContentImageURLs = ResponseGlobal.AssignmentContentImageURLs;
    if (failed == true){AssignmentContent = ResponseGlobal.AlterAssignmentContent; AssignmentContentImageURLs = ResponseGlobal.AlterAssignmentContentImagesURLs}

    if (submitDebounce == false && AssignmentContent){
        submitDebounce = true;
        // Check that all questions are answered
        const answersNumber = Object.keys(AssignmentContent).length;
        const answersAnswered = Object.keys(UnmarkedAnswers).length;
        if (answersNumber === answersAnswered){
            finishLecture();
        }else{
            Swal.fire({
                title: 'لا يمكنك تسليم الأمتحان',
                text: 'يجب حل جميع الأسئلة لتسليم الأمتحان',
                icon: 'error',
                allowOutsideClick: true
            })        
        }
        setTimeout(() => {
            submitDebounce = false;
        }, 5000);
    }
}

async function finishLecture(){
    let AssignmentContent = ResponseGlobal.AssignmentContent;
    let AssignmentContentImageURLs = ResponseGlobal.AssignmentContentImageURLs;
    if (failed == true){AssignmentContent = ResponseGlobal.AlterAssignmentContent; AssignmentContentImageURLs = ResponseGlobal.AlterAssignmentContentImagesURLs}
    // send the assignment data to the backend
    /* (backend) - 
        5- make the link for the report, /assignment/report/jsonObject
    */
    let wrongAnswers = 0;
    let didntAnswered = 0;
    let AnswersCorrection = {
    };
    Object.keys(AssignmentContent).forEach((ele, i) => {
        const answers = Object.values(AssignmentContent)[i];
        Object.keys(answers).forEach((answer, x) => {
            if (Object.keys(UnmarkedAnswers)[i] === Object.keys(answers)[x]){
                AnswersCorrection[Object.keys(answers)[x]] = {Correct: Object.values(answers)[x], Qindex: i};
                if (Object.values(answers)[x] === false){
                    wrongAnswers+=1;
                }
            }
        })
    })
    Object.keys(AssignmentContent).forEach((element, index) => {
        if (Object.values(UnmarkedAnswers)[index] === undefined){
            didntAnswered+=1;
        }
    })
    wrongAnswers += didntAnswered;

    let newResponse = {Homework: AssignmentContent, HomeworkImageURLs: AssignmentContentImageURLs};

    var expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + 1);
    
    document.cookie = `GlobalResponse=${JSON.stringify(newResponse)}; expires=` + expirationDate.toUTCString() + "; path=/"
    document.cookie = `AnswersCorrection=${JSON.stringify(AnswersCorrection)}; expires=` + expirationDate.toUTCString() + "; path=/"
    document.cookie = `UnmarkedAnswers=${JSON.stringify(UnmarkedAnswers)}; expires=` + expirationDate.toUTCString() + "; path=/"

    let ScoreFormat = Object.keys(AssignmentContent).length + '&' + (Object.keys(AssignmentContent).length-wrongAnswers);
    fetch(`${location.origin}/assignment/${subjectID}/${AssignmentName}/${ScoreFormat}/sendResult`, {method:"GET"}).then(response => response.json()).then(result =>{
        if (result.success){
            canAsk = false;
            location.href = `/assignment/${subjectID}/${encodeURIComponent(AssignmentName)}/${ScoreFormat}/result`;
        }
    }).catch(err => {
        console.log(err + ", refresh the page and try again!");
    });
}