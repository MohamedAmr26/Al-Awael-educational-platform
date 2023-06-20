const current = document.querySelector('body');

if (getCheckCookie('adminToken') !== ""){
    fetch(`${location.origin}/admin/getDataFromToken?token=${getCheckCookie('adminToken')}`,{method:"GET", headers: {"Content-type": "application/json; charset=UTF-8"}}).then(response => response.json()).then(result =>{
        if (result.success){
                if (Number(current.getAttribute('rank')) >= result.stringifiedToken.rank){
                }else{
                    location.href = 'admin/panel';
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
}