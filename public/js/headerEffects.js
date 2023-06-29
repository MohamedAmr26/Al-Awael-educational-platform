new Promise((resolve, reject) =>{
    if (GotToken == false) {
        reject("There's no token, will not automatic login");
    };
    setInterval(() => {
        if (FetchUserData != undefined){
            resolve(FetchUserData);
        }
    }, 100);
}).then(UserData => {
    console.log('Welcome ' + UserData.Username + "!");
    ChangeHeaderButton(UserData);
    CheckIfAccountWithoutTokenCollection('token');
    StopLoading();
}).catch(err => StopLoading())

function StopLoading(){
    //if (document.querySelector('.LoadingHolder')){
        setTimeout(() => {
            if (document.querySelector('.LoadingHolder')){
                document.querySelector('.LoadingHolder').classList.add('Hide');
                setTimeout(() => {
                    if (document.querySelector('.LoadingHolder')){
                        document.querySelector('.LoadingHolder').remove();
                    }
                }, 700);
            }
        }, 1000);
    //}
}

var db = false;
function CheckIfAccountWithoutTokenCollection(tokenName){
    if (getCookie(tokenName) == "") {return};
    if (db == false){
        db = true;
        setTimeout(() => {
            const token = getCookie(tokenName);
            fetch(`${location.origin}/login/checkToken`, {method:"DELETE", headers: {"Content-type": "application/json; charset=UTF-8"}, body: JSON.stringify({token})}).then(response => response.json()).then(response =>{
                if (response.error){
                    removeTokenFromDatabase(token);
                    location.href = '/';
                }
                db = false;
            }).catch(err => {
                console.log(err);
                db = false;
            })
        }, 500);    
    }
}

function ChangeHeaderButton(UserData){
    if (document.querySelector('#LoginButtonPC')){
        const LoginButtonPC = document.querySelector('#LoginButtonPC');
        const UserButtonPC = document.querySelector('#UserButtonPC');
        const LoginButtonMobile = document.querySelector('#LoginButtonMobile');
        const UserButtonMobile = document.querySelector('#UserButtonMobile');
    
        LoginButtonPC.style.display = "none";
        LoginButtonMobile.style.display = "none";
        UserButtonPC.style.display = "block";
        UserButtonMobile.style.display = "block";
    
        var name = String(UserData.Username.split(" ")[0] + " " + UserData.Username.split(" ")[1]);
        UserButtonPC.textContent = "أهلاً"+ " " + name;
        UserButtonMobile.textContent = "أهلاً" + " " + name;    
    }
}
if (document.getElementById('mobile-menu-button')){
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
