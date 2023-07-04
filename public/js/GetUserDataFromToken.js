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
function removeTokenFromDatabase(token){
  fetch(`${location.origin}/login/getUserByToken`, {method:"DELETE", headers: {"Content-type": "application/json; charset=UTF-8"}, body: JSON.stringify({token})}).then(response => response.json()).then(response =>{
    console.log(response);
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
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