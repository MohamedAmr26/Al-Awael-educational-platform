function getCheckCookie(cname) {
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
if (getCheckCookie('adminToken') !== ""){
    fetch(`${location.origin}/admin/getDataFromToken?token=${getCheckCookie('adminToken')}`,{method:"GET", headers: {"Content-type": "application/json; charset=UTF-8"}}).then(response => response.json()).then(result =>{
        if (result.success){
            if (location.pathname == "/admin/" || location.pathname == "/admin"){
                location.href = '/admin/panel';
            }
        }else{
            // failed
            alert(result.error);
            location.href = '/';
        }
    }).catch(error =>{
        // failed
        alert('please try again, error in fetching!')
        location.href = '/';
    })
}else{
    if (location.pathname !== '/admin/' && location.pathname !== "/admin"){
        location.href = '/admin';
    }
}