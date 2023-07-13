let AnswersSort = {};
const subjectID = location.href.split('/')[5];
const LectureName = decodeURIComponent(location.href.split('/')[6]);
let Checked = false;
const QuestionsHolder = document.querySelector('.QuestionsHolder');
const Question = document.querySelector('.Question');
const QuestionTitle = document.querySelector('.QuestionTitle');
const QuestionImage = document.querySelector('#QuestionImage');
const Answers = document.querySelector('.Answers');
const Answer = document.querySelector('.Answer');

let AnswersCorrection = {
};
let UnmarkedAnswers = {

};
const CorrectText = document.querySelector('.Correct');
const TotalText = document.querySelector('.Total');
AnswersCorrection = JSON.parse(new URLSearchParams(window.location.search).get("AnswersCorrection"));
UnmarkedAnswers = JSON.parse(new URLSearchParams(window.location.search).get("UnmarkedAnswers"));
let ResponseGlobal = JSON.parse(new URLSearchParams(window.location.search).get("ResponseGlobal"));

LoadOnPage(ResponseGlobal);

Object.keys(ResponseGlobal).forEach((current, index) => {
    return AnswersSort[index] = Math.random() * (0.5 - -0.5) + -0.5;
});

LoadText();
function GetCorrectAnswers(){
    let counting = 0;
    Object.values(AnswersCorrection).forEach((current) => {
        if (current.Correct === true){
            counting++;
        }
    })
    return counting;
}
function LoadText(){
    if (!ResponseGlobal.Homework){return}
    TotalText.textContent = Object.keys(ResponseGlobal.Homework).length;
    const counting = GetCorrectAnswers();
    CorrectText.textContent = " "+(TotalText.textContent-counting);
    document.querySelector('.Precent').textContent = parseInt((counting*100)/TotalText.textContent)+"%";
}
LoadText();

function SetQuestion(Question, response, index){
    Checked = false;
    ResponseGlobal = response;
    
    QuestionsHolder.childNodes.forEach((current) => {
        if (current.classList && current.classList.contains('QuestionChecked')){
            current.classList.remove('QuestionChecked');
        }
    })
    Question.classList.add('QuestionChecked');
    QuestionTitle.innerHTML = Object.keys(response.Homework)[index];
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
    AnswersARR.map((element, x) => {
        const newAnswer = Answer.cloneNode(true);
        newAnswer.setAttribute('index', x);
        newAnswer.childNodes.item(1).id = "Answer"+x;
        newAnswer.childNodes.item(3).setAttribute('for', "Answer"+x);
        newAnswer.childNodes.item(3).textContent = Object.keys(Object.values(response.Homework)[index])[x];
        newAnswer.classList.remove('hidden');
        newAnswer.classList.add('flex');

        // Remove mark effects
        newAnswer.childNodes.item(1).removeAttribute('disabled');
        if (newAnswer.classList.contains('WrongAnswer')){
            newAnswer.classList.remove('WrongAnswer')
        }else if(newAnswer.classList.contains('CorrectAnswer')){
            newAnswer.classList.remove('CorrectAnswer')
        }

        Object.values(UnmarkedAnswers).forEach((current, index) => {
            if (current === Answers.getAttribute('Qindex')){
                if (newAnswer.childNodes.item(3).textContent === Object.keys(UnmarkedAnswers)[index]){
                    newAnswer.childNodes.item(1).checked = true;
                    newAnswer.classList.add('selected');
                    Checked = true;
                }
            }
        });

        Object.values(Object.values(response.Homework)[index]).forEach((current, index) => {
            if (current === true){
                Answers.setAttribute('cIndex', index);
            }
        })
        Answers.appendChild(newAnswer);

        Object.values(AnswersCorrection).forEach((current, index) => {
            if (current.Qindex == Answers.getAttribute('Qindex')){
                if (newAnswer.childNodes.item(3).textContent === Object.keys(AnswersCorrection)[index]){
                    newAnswer.childNodes.item(1).checked = true;
                }
                if (newAnswer.getAttribute('index') === Answers.getAttribute('cIndex')){
                    newAnswer.classList.add('CorrectAnswer');
                }
                newAnswer.childNodes.item(1).setAttribute('disabled', '');
            }
        });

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
        })
    })

    // RandomSortAnswers

    const AnswersSelection = document.querySelectorAll(".Answer:not(.hidden)");
    const arraySelectionAnswers = Array.from(AnswersSelection);
    arraySelectionAnswers.sort(() => AnswersSort[Answers.getAttribute('Qindex')]);
    
    arraySelectionAnswers.map((ele) => {
        Answers.appendChild(ele);
    })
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
    LoadText();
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

let Debounce = false;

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