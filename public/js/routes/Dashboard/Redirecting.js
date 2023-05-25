window.onload = function(){
    function getCookie(cname) {
        if (localStorage.getItem(cname)){
            return localStorage.getItem(cname);
        }else{
            return "";
        }
    }

    if (getCookie('token') == ""){return location.href = "/";} // Redirect
}
