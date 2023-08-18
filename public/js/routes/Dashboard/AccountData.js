new Promise((resolve, reject) =>{
    if (GotToken == false) {reject("There's no token, cannot load account data!")};
    setInterval(() => {
        if (FetchUserData != undefined){
            resolve(FetchUserData);
        }
    }, 100);
}).then(UserData => {
    if (document.querySelector('#Male')){
        const Name = document.querySelector('#Name');
        const Grade = document.querySelector('#Grade');
        const phoneNumber = document.querySelector('#phoneNumber');
        const ParentalPhoneNumber = document.querySelector('#ParentalPhoneNumber');
        const Section = document.querySelector('#Section');
        const LanguageSection = document.querySelector('#LanguageSection');
        const Male = document.querySelector('#Male');
        const Female = document.querySelector('#Female');
        const PersonalImage = document.getElementById('PersonalImage');
    
        Name.textContent = UserData.Username;
        phoneNumber.textContent = UserData.phoneNumber;
        ParentalPhoneNumber.textContent = UserData.ParentalphoneNumber;
        LanguageSection.textContent = UserData.LanguageSection;
        PersonalImage.src = UserData.personalPicture.replace("/public/Assets/", '');

        if (UserData.Gender === "Male"){
            Male.removeAttribute('disabled');
            Male.setAttribute('checked', true);
        }else{
            Female.removeAttribute('disabled');
            Female.setAttribute('checked', true);
        }
    
        switch(UserData.Grade){
            case "middleFirst":
                Grade.textContent = "الأول الاعدادي";
                break;
            case "middleSecond":
                Grade.textContent = "الثاني الاعدادي";
                break;
            case "middleThird":
                Grade.textContent = "الثالث الاعدادي";
                break;
            case "secondaryOne":
                Grade.textContent = "الأول الثانوي";
                break;
            case "secondaryTwo":
                Grade.textContent = "الثاني الثانوي";
                break;
            case "secondaryThree":
                Grade.textContent = "الثالث الثانوي";
                break;
            default:
                Grade.textContent = "لا يمكن التحديد";
                break;
        }
    
        switch(UserData.StudyingSection){
            case "General":
                Section.textContent = "عامة";
                break;
            case "Scientific":
                Section.textContent = "علمي";
                break;
            case "Cultural":
                Section.textContent = "أدبي";
                break;
            case "Scientific_Mathmatics":
                Section.textContent = "علمي رياضة";
                break;
            case "Scientific_Science":
                Section.textContent = "علمي علوم";
                break;    
            default:
                Section.textContent = "لا يمكن التحديد";
                break;
        }
    
        switch(UserData.LanguageSection){
            case "Arabic":
                LanguageSection.textContent = "عربي";
                break;
            case "English":
                LanguageSection.textContent = "لغات";
                break;
            default:
                LanguageSection.textContent = "لا يمكن التحديد";
                break;
        }
    }else if(document.querySelector('#AccUsername')){
        document.querySelector('#AccUsername').value = UserData.Username;
        document.querySelector('#phoneNumberInput').value = UserData.phoneNumber;
        document.querySelector('#WalletBalance').textContent = UserData.WalletBalance;
    }
}).catch(err => console.log(err))