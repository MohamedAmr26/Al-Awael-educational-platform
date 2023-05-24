// Log out
if (document.querySelector('#logoutButton')){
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
            removeTokenFromDatabase(tokenCookie);
            location.href = "/";
        }).catch(err => console.log(err))
    })
}
