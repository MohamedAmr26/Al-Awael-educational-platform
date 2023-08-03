new Promise((resolve, reject) =>{
    if (GotToken == false) {
        const LoginButtonPC = document.querySelector('#LoginButtonPC');
        const UserButtonPC = document.querySelector('#UserButtonPC');
        const LoginButtonMobile = document.querySelector('#LoginButtonMobile');
        const UserButtonMobile = document.querySelector('#UserButtonMobile');
    
        LoginButtonPC.style.display = "block";
        LoginButtonMobile.style.display = "block";
        UserButtonPC.style.display = "none";
        UserButtonMobile.style.display = "none";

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

if (!localStorage.getItem("AutomaticRenewPlan")){
    localStorage.setItem("AutomaticRenewPlan", true);
}else{
    if (localStorage.getItem("AutomaticRenewPlan") === "true"){
        fetch(`${location.origin}/plans/renewPlan`, {method:"PUT", headers:{"Content-type": "application/json"}}).then(response => response.json()).then(response =>{
            if (response.success){
                if (document.querySelector('.planExpired')){
                    document.querySelector('.planExpired').classList.add("hidden");
                }
                Swal.fire({
                    title: '<strong>!تم تجديد باقتك تلقائيا بنجاح</strong>',
                    icon: 'success',
                    html: `<b>يمكنك الأن الاستمتاع بباقتك في منصة الأوائل التعليمية</b>`,
                    showCloseButton: false,
                    showCancelButton: false,
                    focusConfirm: false,
                    allowOutsideClick: false                    
                })
            }else if(response.err){
                console.log(response.err + ", error in automatic renewPlan")
            }
        }).catch(err => {
            console.log(err)
        })
    }
}