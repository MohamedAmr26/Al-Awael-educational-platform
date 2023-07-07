let AnswersSort = {};
const subjectID = location.href.split('/')[5];
const LectureName = decodeURIComponent(location.href.split('/')[6]);

// fetch call to the server to get homework data response
fetch(`${location.origin}/mySubjects/lecture/loadHomework?token=${tokenCookie}&subjectID=${subjectID}&LectureName=${LectureName}`, {method:"GET"}).then(response => response.json()).then(response =>{
    if (response){
        LoadOnPage(response);
        Object.keys(response.Homework).forEach((current, index) => {
            return AnswersSort[index] = Math.random() * (0.5 - -0.5) + -0.5;
        });
    }
}).catch(err => {
    alert(err + ", refresh the page and try again!");
});


let Checked = false;
const QuestionsHolder = document.querySelector('.QuestionsHolder');
const Question = document.querySelector('.Question');
const QuestionTitle = document.querySelector('.QuestionTitle');
const QuestionImage = document.querySelector('#QuestionImage');
const Answers = document.querySelector('.Answers');
const Answer = document.querySelector('.Answer');

let ResponseGlobal = {};
let AnswersCorrection = {
};
let UnmarkedAnswers = {

};
const CorrectText = document.querySelector('.Correct');
const TotalText = document.querySelector('.Total');

function LoadObjectsFromLocalStorage(){
    if (localStorage.getItem('AnswersCorrection')){
        AnswersCorrection = JSON.parse(localStorage.getItem('AnswersCorrection'));
    }
    if (localStorage.getItem('UnmarkedAnswers')){
        UnmarkedAnswers = JSON.parse(localStorage.getItem('UnmarkedAnswers'));
    }    
    LoadText();
}
LoadObjectsFromLocalStorage();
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
    CorrectText.textContent = "صحيح " + counting;
}
function AddObjectsIntoLocalstorage(){
    localStorage.setItem('AnswersCorrection', JSON.stringify(AnswersCorrection));
    localStorage.setItem('UnmarkedAnswers', JSON.stringify(UnmarkedAnswers));    
    LoadText();
}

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
    const Checkingbutton = document.querySelector('.Checkingbutton');
    AnswersARR.map((element, x) => {
        const newAnswer = Answer.cloneNode(true);
        newAnswer.setAttribute('index', x);
        newAnswer.childNodes.item(1).id = "Answer"+x;
        newAnswer.childNodes.item(3).setAttribute('for', "Answer"+x);
        newAnswer.childNodes.item(3).textContent = Object.keys(Object.values(response.Homework)[index])[x];
        newAnswer.classList.remove('hidden');
        newAnswer.classList.add('flex');
        Checkingbutton.childNodes.item(0).classList.add('fa-circle-check');
        Checkingbutton.childNodes.item(0).classList.remove('fa-lock');        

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
            if (current.Qindex === Answers.getAttribute('Qindex')){
                if (newAnswer.childNodes.item(3).textContent === Object.keys(AnswersCorrection)[index]){
                    newAnswer.childNodes.item(1).checked = true;
                }
                if (newAnswer.getAttribute('index') === Answers.getAttribute('cIndex')){
                    newAnswer.classList.add('CorrectAnswer');
                }
                newAnswer.childNodes.item(1).setAttribute('disabled', '');
                Checkingbutton.childNodes.item(0).classList.remove('fa-circle-check');
                Checkingbutton.childNodes.item(0).classList.add('fa-lock');        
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
            AddObjectsIntoLocalstorage()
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
function MarkQuestion(){
    const cIndex = Answers.getAttribute('cIndex');
    let Marked = false;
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
                    document.querySelector('.CorrectSound').play();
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
    AddObjectsIntoLocalstorage();
}

function checkAnswer(button){
    if (Debounce == false && Checked == true){
        Debounce = true;
        MarkQuestion()

        button.childNodes.item(0).classList.remove('fa-circle-check');
        button.childNodes.item(0).classList.add('fa-lock');
        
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

let submitDebounce = false;
function Submit(){
    if (submitDebounce == false && ResponseGlobal.Homework && AnswersCorrection){
        submitDebounce = true;
        // Check that all questions are answered
        const answersNumber = Object.keys(ResponseGlobal.Homework).length;
        const answersAnswered = Object.keys(AnswersCorrection).length;
        if (answersNumber === answersAnswered){
            // Send request to the server to finish the lecture
            const data = {
                LectureName,
                HomeworkScore: String(answersNumber) + '/' + String(GetCorrectAnswers())
            }
            
            fetch(`${location.origin}/mySubjects/lecture/loadHomework`, {method:'PUT', headers:{"Content-type": "application/json"}, body: JSON.stringify(data)}).then(response => response.json()).then(response =>{
                if (response){
                    let HMAnswersCorrection = JSON.stringify(AnswersCorrection);
                    let HMUnmarkedAnswers = JSON.stringify(UnmarkedAnswers);

                    // Empty AnswersCorrection and UnmarkedAnswers objects
                    AnswersCorrection = {};
                    UnmarkedAnswers = {};
                    localStorage.setItem('AnswersCorrection', '{}');
                    localStorage.setItem('UnmarkedAnswers', '{}');
                    
                    Swal.fire({
                        title: '<strong>!لقد أنهيت الحصة بنجاح</strong>',
                        icon: 'success',
                        html: `تقييم الواجب: <b>%${(parseInt(data.HomeworkScore.split('/')[1]) * 100)/parseInt(data.HomeworkScore.split('/')[0])}</b>`,
                        showCloseButton: false,
                        showCancelButton: true,
                        focusConfirm: true,
                        confirmButtonText:
                            '<i class="fa fa-building-columns"></i> العودة لصفحة المادة',
                        cancelButtonText: '<i class="fa fa-file-circle-check"></i> التقرير',
                        allowOutsideClick: false                    
                    }).then((result) => {
                        if (result.isConfirmed === true){
                            location.href = location.href.replace(location.href.split('/')[6], '').replace('/lecture', '');
                        }else if(result.isConfirmed === false){
                            window.open(`${location.origin}/mySubjects/lecture/homeWorkReport?AnswersCorrection=${HMAnswersCorrection}&UnmarkedAnswers=${HMUnmarkedAnswers}&ResponseGlobal=${JSON.stringify(ResponseGlobal)}`);
                            location.href = location.href.replace(location.href.split('/')[6], '').replace('/lecture', '');
                        }
                    })
                    document.querySelector('.CongratsSound').play();
                }
            }).catch(err => {
                alert(err);
            });
            
        }else{
            document.querySelector('#ErrorMessage').classList.remove("hidden");
            setTimeout(() => {
                document.querySelector('#ErrorMessage').classList.add("hidden");
            }, 4000);
        }
        setTimeout(() => {
            submitDebounce = false;
        }, 5000);
    }
}