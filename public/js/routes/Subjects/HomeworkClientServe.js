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

function SetQuestion(Question, response, index){
    QuestionsHolder.childNodes.forEach((current) => {
        if (current.classList && current.classList.contains('QuestionChecked')){
            current.classList.remove('QuestionChecked');
        }
    })
    Question.classList.add('QuestionChecked');
    QuestionTitle.textContent = Object.keys(response.Homework)[index];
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
        Answers.appendChild(newAnswer);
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