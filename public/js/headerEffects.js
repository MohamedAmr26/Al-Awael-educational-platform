window.onload = function(){
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const mobileMenu = document.querySelector('#mobile_menu');
    
    mobileMenuButton.addEventListener('click', ()=>{
        if(mobileMenu.classList.contains('hidden') == false){
            mobileMenu.classList.add('hidden')
        }
        else{
            mobileMenu.classList.remove('hidden');
        }
    });
}

const PromiseUserData = new Promise((resolve, reject) =>{
    if (GotToken == false) {reject("There's no token, will not automatic login")};
    setInterval(() => {
        if (FetchUserData != undefined){
            resolve(FetchUserData);
        }
    }, 100);
}).then(UserData => {
    console.log('Welcome ' + UserData.Username + "!");
    ChangeHeaderButton(UserData);
}).catch(err => console.log(err))

function ChangeHeaderButton(UserData){
    const LoginButtonPC = document.querySelector('#LoginButtonPC');
    const UserButtonPC = document.querySelector('#UserButtonPC');
    const LoginButtonMobile = document.querySelector('#LoginButtonMobile');
    const UserButtonMobile = document.querySelector('#UserButtonMobile');

    LoginButtonPC.style.display = "none";
    LoginButtonMobile.style.display = "none";
    UserButtonPC.style.display = "block";
    UserButtonMobile.style.display = "block";

    var name = String(UserData.Username.split(" ")[0] + " " + UserData.Username.split(" ")[1]);
    UserButtonPC.innerHTML = "أهلاً"+ " " + name;
    UserButtonMobile.innerHTML = "أهلاً" + " " + name;
}