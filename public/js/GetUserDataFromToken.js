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
let FetchUserData
let GotToken = false;
const tokenCookie = getCookie('token');
if (tokenCookie !== ""){
    GotToken = true;
    // Fetch User data
    fetch(`${location.origin}/login/getUserByToken?token=${tokenCookie}`, {method:"GET"}).then(response => response.json()).then(response =>{
      if (response.TokenExpired){
        console.log('Token expired', err)
        document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      }else{
        FetchUserData = response;
      }
    }).catch(err => {
        console.log('Cannot fetch user data', err)
        document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    });
}