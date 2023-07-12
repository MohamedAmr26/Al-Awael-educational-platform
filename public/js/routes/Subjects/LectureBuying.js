function OpenBuyModal(Name, Price, EstimatedTime){
    const modal = document.querySelector('#modal');
    const LectureNameInput = document.querySelector('.LectureNameModal');
    const LecturePriceInput = document.querySelector('.LecturePriceModal');
    const EstimatedTimeInput = document.querySelector('.LectureEstimatedModal');
    const RemainingTimeInput = document.querySelector('.LectureRemainingModal');

    if (modal.classList.contains('hidden')){
        modal.classList.remove('hidden');
        LectureNameInput.textContent = Name;
        LecturePriceInput.textContent = Price + ' جنية';
        EstimatedTimeInput.textContent = EstimatedTime;
        RemainingTimeInput.textContent = EstimatedTime;
    }else{
        modal.classList.add('hidden');
    }
}
function OpenBuyModalAssignment(Name, Price, EstimatedTime){
    const modal = document.querySelector('#AssignmentModal');
    const LectureNameInput = document.querySelector('.AssignmentNameModal');
    const LecturePriceInput = document.querySelector('.AssignmentPriceModal');
    const EstimatedTimeInput = document.querySelector('.AssignmentLengthModal');

    if (modal.classList.contains('hidden')){
        modal.classList.remove('hidden');
        LectureNameInput.textContent = Name;
        LecturePriceInput.textContent = Price + ' جنية';
        EstimatedTimeInput.textContent = EstimatedTime;
    }else{
        modal.classList.add('hidden');
    }
}

function BuyAssignment(){
    
}

let Debounce = false;
async function BuyLecture(){
    if (Debounce == true){
        return
    }
    Debounce = true;
    const WalletBalance = document.querySelector('#WalletBalance').textContent;
    const LecturePrice = document.querySelector('.LecturePriceModal').textContent.split(' ')[0];
    const modal = document.querySelector('#modal');
    const LectureNameInput = document.querySelector('.LectureNameModal').textContent;
    const LecturePriceInput = document.querySelector('.LecturePriceModal').textContent;
    const EstimatedTimeInput = document.querySelector('.LectureEstimatedModal').textContent;
    const RemainingTimeInput = document.querySelector('.LectureRemainingModal').textContent;
    var SuccessCurrent = false;

    // Validate that the balance equals or bigger than the lecture price
    if (Number(WalletBalance) >= Number(LecturePrice)){
        // Validate that the user don't have any current lecture
        await fetch(`${location.origin}/mySubjects/lecture/checkCurrentLecture?LectureName=${LectureNameInput}&token=${getCookie('token')}`, {method:"GET"}).then(response => response.json()).then(response =>{
            if (response.success){
                SuccessCurrent = true;
            }else if (response.fail){
                SuccessCurrent = false;
                console.log('you are already in a lecture, finish it first!');
                const ErrorMessage2 = document.querySelector('#ErrorMessage2');
                ErrorMessage2.classList.remove('hidden');
                setTimeout(() => {
                    ErrorMessage2.classList.add('hidden');
                }, 1500);        
            }
        }).catch(err => {
            console.log(err)
        })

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
    }else{
        const ErrorMessage = document.querySelector('#ErrorMessage');
        ErrorMessage.classList.remove('hidden');
        setTimeout(() => {
            ErrorMessage.classList.add('hidden');
        }, 1500);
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

                function DeleteAll(buttons){
                    for (let z = 0; z < buttons.length; z++){
                        if (buttons[z].classList.contains('hidden')){
                            buttons[z].remove();
                        }
                    }
                }
                for (let y = 0; y < response.ButtonSort.length; y++){
                    if (response.ButtonSort[y] == "Buy"){
                        BuyButtons[y].classList.remove('hidden');
                    }else if(response.ButtonSort[y] == "Bought"){
                        BoughtButtons[y].classList.remove('hidden');
                    }
                    else if (response.ButtonSort[y] == "Homework"){
                        HMButtons[y].classList.remove('hidden');
                    }
                }
                DeleteAll(BuyButtons);
                DeleteAll(BoughtButtons);
                DeleteAll(HMButtons);    
            }
        }).catch(err => {
            console.log(err)
            //location.href = "/mySubjects";
        })
    }).catch(() => {
        location.href = "/mySubjects";
    })    
//}
