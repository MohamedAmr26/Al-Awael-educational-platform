function getCookie(cname) {
    if (localStorage.getItem(cname)){
        return localStorage.getItem(cname);
    }else{
        return "";
    }        
}

if (getCookie('token') == ""){location.href = "/";} // Redirect
if (getCookie('token') !== location.href.split('&')[1] && location.pathname !== "/mySubjects"){location.href = "/";} // Redirect

