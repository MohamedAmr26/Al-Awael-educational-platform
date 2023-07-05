// Log out
if (document.querySelector('#logoutButton')){
    const logoutButton = document.querySelector('#logoutButton');
    logoutButton.addEventListener('click', () =>{
        removeTokenFromDatabase(tokenCookie);
    })
}
