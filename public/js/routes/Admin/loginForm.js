window.onload = function(){
    const id = document.querySelector('#id');
    const password = document.querySelector('#Password');
    const form = document.querySelector('#form');

    form.onsubmit = function(e) {
        e.preventDefault();
        const data = {
            id: id.value,
            password: password.value
        };
        fetch(`${location.origin}/admin/login`,{method:"PUT", headers: {"Content-type": "application/json; charset=UTF-8"}, body: JSON.stringify(data)}).then(response => response.json()).then(result =>{
        }).catch(error =>{ console.log(error)})
    }
}