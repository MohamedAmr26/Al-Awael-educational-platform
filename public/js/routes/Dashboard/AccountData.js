const PromiseUserDataAccountData = new Promise((resolve, reject) =>{
    if (GotToken == false) {reject("There's no token, cannot load account data!")};
    setInterval(() => {
        if (FetchUserData != undefined){
            resolve(FetchUserData);
        }
    }, 100);
}).then(UserData => {
    const Name = document.querySelector('#Name');
    const Grade = document.querySelector('#Grade');
    const phoneNumber = document.querySelector('#phoneNumber');
    const ParentalPhoneNumber = document.querySelector('#ParentalPhoneNumber');
    const Section = document.querySelector('#Section');
    const LanguageSection = document.querySelector('#LanguageSection');
    const Male = document.querySelector('#Male');
    const Female = document.querySelector('#Female');

    Name.innerHTML = UserData.Username;
    phoneNumber.innerHTML = UserData.phoneNumber;
    ParentalPhoneNumber.innerHTML = UserData.ParentalphoneNumber;
    LanguageSection.innerHTML = UserData.LanguageSection;

    if (UserData.Gender === "Male"){
        Male.removeAttribute('disabled');
        Male.setAttribute('checked', true);
    }else{
        Female.removeAttribute('disabled');
        Female.setAttribute('checked', true);
    }

    switch(UserData.Grade){
        case "middleFirst":
            Grade.innerHTML = "الأول الاعدادي";
            break;
        case "middleSecond":
            Grade.innerHTML = "الثاني الاعدادي";
            break;
        case "middleThird":
            Grade.innerHTML = "الثالث الاعدادي";
            break;
        case "secondaryOne":
            Grade.innerHTML = "الأول الثانوي";
            break;
        case "secondaryTwo":
            Grade.innerHTML = "الثاني الثانوي";
            break;
        case "secondaryThree":
            Grade.innerHTML = "الثالث الثانوي";
            break;
        default:
            Grade.innerHTML = "لا يمكن التحديد";
            break;
    }

    switch(UserData.StudyingSection){
        case "General":
            Section.innerHTML = "عامة";
            break;
        case "Scientific":
            Section.innerHTML = "علمي";
            break;
        case "Cultural":
            Section.innerHTML = "أدبي";
            break;
        case "Scientific_Mathmatics":
            Section.innerHTML = "علمي رياضة";
            break;
        case "Scientific_Science":
            Section.innerHTML = "علمي علوم";
            break;    
        default:
            Section.innerHTML = "لا يمكن التحديد";
            break;
    }

    switch(UserData.LanguageSection){
        case "Arabic":
            LanguageSection.innerHTML = "عربي";
            break;
        case "English":
            LanguageSection.innerHTML = "لغات";
            break;
        default:
            LanguageSection.innerHTML = "لا يمكن التحديد";
            break;
    }

}).catch(err => console.log(err))