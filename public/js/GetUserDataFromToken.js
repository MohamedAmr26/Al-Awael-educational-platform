function getCookie(cname) {
  if (localStorage.getItem(cname)){
    return localStorage.getItem(cname);
  }else{
    return "";
  }
}
function removeTokenFromDatabase(token){
  localStorage.removeItem('token');
  fetch(`${location.origin}/login/getUserByToken`, {method:"DELETE", headers: {"Content-type": "application/json; charset=UTF-8"}, body: JSON.stringify({token})}).then(response => response.json()).then(response =>{
    console.log(response);
    location.href = "/";
  }).catch(err => {
    console.log(err);
    location.href = "/";
  })
}

var FetchUserData
var GotToken = false;
var tokenCookie = getCookie('token');
if (tokenCookie !== ""){
    GotToken = true;
    // Fetch User data
    fetch(`${location.origin}/login/getUserByToken?token=${tokenCookie}`, {method:"GET"}).then(res => res.json()).then(response =>{
      if (response.TokenExpired){
        console.log('Token expired');
        removeTokenFromDatabase(tokenCookie);
      }else if(response.DeleteToken){
        removeTokenFromDatabase(tokenCookie);
      }
      else if(response.Username){
        FetchUserData = response;
      }
    }).catch((err) => {
        location.href = "/login_ERROR";
    });
}