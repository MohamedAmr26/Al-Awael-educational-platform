const form = document.querySelector('#form');
const id = document.querySelector('#id');
const Password = document.querySelector('#Password');
const ErrorMessage1 = document.querySelector('#ErrorMessage1');
var debounce = false;

form.onsubmit = function(e){
    e.preventDefault();
    if (debounce == true){return}
    debounce = true;
    // go to the backend to check that the account user wrote exists, then send success or fail message
    const data = {
        id: id.value,
        password: Password.value
    }
    fetch(`${location.origin}/admin/login`,{method:"POST", headers: {"Content-type": "application/json; charset=UTF-8"}, body: JSON.stringify(data)}).then(response => response.json()).then(result =>{
        if (result.success){
            document.cookie = `adminToken=${result.token}`;
            location.href = "/admin/panel";
        }else if (result.error){
            if (result.error == "cannot find account with the same input!"){
                ErrorMessage1.style.display = "block";
                setTimeout(() => {
                    ErrorMessage1.style.display = "none";
                }, 1500);
                ErrorMessage1.textContent = "لا يوجد حساب بنفس الكود أو الباسوورد";
            }else{
                alert(result.error);
            }
        }else{
            console.log(result)
        }
    }).catch(err => console.log(err))

    setTimeout(() => {
        debounce = false;
    }, 3000);
}