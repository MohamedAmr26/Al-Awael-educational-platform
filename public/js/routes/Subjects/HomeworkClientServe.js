// fetch call to the server to get homework data response
fetch(`${location.origin}/mySubjects/lecture/loadHomework?token=${tokenCookie}&subjectID=${subjectID}&LectureName=${LectureName}`, {method:"GET"}).then(response => response.json()).then(response =>{
    if (response){
        LoadOnPage(response);
    }
}).catch(err => {
    alert(err + ", refresh the page and try again!");
});

const QuestionsHolder = document.querySelector('.QuestionsHolder');
const Question = document.querySelector('.Question');
const QuestionTitle = document.querySelector('.QuestionTitle');
const QuestionImage = document.querySelector('#QuestionImage');
const Answers = document.querySelector('.Answers');
const Answer = document.querySelector('.Answer');
var ResponseGlobal = {};
let AnswersCorrection = {
};

function SetQuestion(Question, response, index){
    Checked = false;
    ResponseGlobal = response;
    QuestionsHolder.childNodes.forEach((current) => {
        if (current.classList && current.classList.contains('QuestionChecked')){
            current.classList.remove('QuestionChecked');
        }
    })
    Question.classList.add('QuestionChecked');
    QuestionTitle.textContent = Object.keys(response.Homework)[index];
    Answers.setAttribute('Qindex', index);
    if(response.HomeworkImageURLs[index] != 'None'){
        if (QuestionImage.classList.contains('hidden')) { QuestionImage.classList.remove('hidden');}
        QuestionImage.src = response.HomeworkImageURLs[index];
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
    const AnswersARR = Object.values(Object.values(response.Homework)[index]);
    for (let x = 0; x < AnswersARR.length; x++){
        const newAnswer = Answer.cloneNode(true);
        newAnswer.setAttribute('index', x);
        newAnswer.childNodes.item(1).id = "Answer"+x;
        newAnswer.childNodes.item(3).setAttribute('for', "Answer"+x);
        newAnswer.childNodes.item(3).textContent = Object.keys(Object.values(response.Homework)[index])[x];
        newAnswer.classList.remove('hidden');
        newAnswer.classList.add('flex');
        Object.values(AnswersCorrection).forEach((current, index) => {
            if (current.Qindex === Answers.getAttribute('Qindex')){
                if (newAnswer.childNodes.item(3).textContent === Object.keys(AnswersCorrection)[index]){
                    newAnswer.childNodes.item(1).checked = true;
                }
                if (newAnswer.getAttribute('index') === Answers.getAttribute('cIndex')){
                    newAnswer.classList.add('CorrectAnswer');
                }
                newAnswer.setAttribute('disabled', '');
            }
        });

        // Remove mark effects
        if (newAnswer.classList.contains('WrongAnswer')){
            newAnswer.classList.remove('WrongAnswer')
        }else if(newAnswer.classList.contains('CorrectAnswer')){
            newAnswer.classList.remove('CorrectAnswer')
        }
        newAnswer.childNodes.item(1).removeAttribute('disabled');

        Object.values(Object.values(response.Homework)[index]).forEach((current, index) => {
            if (current === true){
                Answers.setAttribute('cIndex', index);
            }
        })
        Answers.appendChild(newAnswer);

        newAnswer.childNodes.item(1).addEventListener('click', () => {
            Checked = true;
            Answers.childNodes.forEach((current) => {
                if (current.classList && current.classList.contains('selected')){
                    current.classList.remove('selected');
                }
            })
            newAnswer.classList.add('selected');
        })
    }
}

function LoadOnPage(response){
    for (let i = 0; i < Object.values(response.Homework).length; i++){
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

var Debounce = false;
var Checked = false;
function MarkQuestion(){
    const cIndex = Answers.getAttribute('cIndex');
    var Marked = false;
    // Required: check that the question is not already marked before from the AnswersCorrection obj
    Object.values(AnswersCorrection).forEach((current) => {if (current.Qindex === Answers.getAttribute('Qindex')){Marked = true; console.log('already marked')}});
    if (Marked == false){
        Answers.childNodes.forEach((current) => {
            if (!current.classList){return}
            if(current.getAttribute('index') === cIndex)
            { 
                // Correct answer
                current.classList.add('CorrectAnswer');
                if (current.classList.contains('selected')){
                    AnswersCorrection[current.childNodes.item(3).textContent] = {Correct: true, Qindex: Answers.getAttribute('Qindex')};
                }    
            }else{
                // Wrong answer
                current.classList.add('WrongAnswer');
                if (current.classList.contains('selected')){
                    AnswersCorrection[current.childNodes.item(3).textContent] = {Correct: false, Qindex: Answers.getAttribute('Qindex')};            }
            }
            current.childNodes.item(1).setAttribute('disabled', '');
        })
        console.log(AnswersCorrection);    
    }
}

function checkAnswer(button){
    if (Debounce == false && Checked == true){
        Debounce = true;
        MarkQuestion()

        // Move to next question
        QuestionsHolder.childNodes.forEach((current, index) => {
            if (current.classList && Number(current.textContent) === Number(Answers.getAttribute('Qindex'))+2){
                setTimeout(() => {
                    //SetQuestion(current, ResponseGlobal, Number(Answers.getAttribute('Qindex'))+1);
                    Debounce = false;
                }, 1000);
            }else if(current.classList && Number(current.textContent) !== Number(Answers.getAttribute('Qindex'))+2 && index+1 === QuestionsHolder.childNodes.length){
                Debounce = false;
            }
        })
    }
}
function getQuestionFromIndex(val){
    var result;
    QuestionsHolder.childNodes.forEach((current) => {
        if (current.classList && Number(current.textContent) === val+1){
            result = current;
        }
    })
    return result;
}
function CheckThatQuestionExists(index){
    var result = false;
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