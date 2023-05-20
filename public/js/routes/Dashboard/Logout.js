// Log out
const logoutButton = document.querySelector('#logoutButton');
logoutButton.addEventListener('click', () =>{
    const PromiseUserData = new Promise((resolve, reject) =>{
        if (GotToken == false) {reject("There's no token, will not log out")};
        setInterval(() => {
            if (FetchUserData != undefined){
                resolve(FetchUserData);
            }
        }, 100);
    }).then(UserData => {
        document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        location.href = "/";    
    }).catch(err => console.log(err))
})