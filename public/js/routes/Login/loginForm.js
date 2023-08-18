window.onload = function(){
    const form = document.querySelector('#form');

    const phoneNumber= document.querySelector('#phoneNumber'); 
    const Password = document.querySelector('#Password');

    const ErrorMessage1 = document.querySelector('#ErrorMessage1');

    function CreateErrorMessage(input, message){
        if (document.getElementById(`${input.id}message`)){return}
        const label = document.createElement('label');
        input.parentElement.appendChild(label);
        label.setAttribute('for', input.id);
        label.textContent = message;
        label.id = input.id + "message";
        label.className = "text-red-500 mt-1";
    }
    function addNewCookie(expiresAfter, cookieName, cookieValue){
        // Set the expiration time for the cookie
        var expirationDate = new Date();
        expirationDate.setDate(expirationDate.getDate() + expiresAfter);

        // Create the cookie
        document.cookie = `${cookieName}=${cookieValue}; expires=` + expirationDate.toUTCString() + "; path=/"
    }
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
        function RemoveErrorMessage(input){
        if (document.getElementById(`${input.id}message`)){
            const label = document.getElementById(`${input.id}message`);
            label.remove();
        }
    }
    function CountryKeyValidate(inputValue){
        switch(inputValue.slice(0, 3)){
            case "010":
                return true;
            case "011":
                return true;
            case "012":
                return true;
            case "015":
                return true;
            default:
                return false;
        }
    }

    phoneNumber.addEventListener('input', () =>{
        var re = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im;
        if (re.test(phoneNumber.value) == false || CountryKeyValidate(phoneNumber.value) == false){
            if (phoneNumber.value.length > 3){
                CreateErrorMessage(phoneNumber, "رقم الهاتف غير صحيح!");
            }
        }
        if (CountryKeyValidate(phoneNumber.value) == true && CountryKeyValidate(phoneNumber.value) == true){
            RemoveErrorMessage(phoneNumber);
        }
        if (phoneNumber.value.length <= 3){
            RemoveErrorMessage(phoneNumber);
        }
    })
    var Debounce = false;
    form.onsubmit = function(event){
        event.preventDefault();
        
        if (Debounce == false){
            Debounce = true;

            if (document.getElementById(`phoneNumbermessage`)){return}
    
            var data = {
                phoneNumber: phoneNumber.value,
                Password: Password.value
            }
    
            fetch(`${location.origin}/login/getUser?phoneNumber=${data.phoneNumber}&Password=${data.Password}`, {method: "GET"}).then(response => response.json()).then(response =>{
                if (response.message || (response.error && response.error === "account with no token")){
                    fetch(`${location.origin}/login/generateUserToken`, {method: "POST", headers: {"Content-type": "application/json; charset=UTF-8"}, body: JSON.stringify(data)}).then(response => response.json()).then(response =>{
                        if (response.token){
                            // Save the token to the cookies
                            addNewCookie(30, 'token', response.token);
                            location.href = "/";
                        }else if (response.failedNoAccount){
                            CreateErrorMessage(phoneNumber, "لا يوجد حساب مسجل بنفس رقم الهاتف!");
                        }
                    }).catch(err => {
                        location.href = "/login";
                        console.log(err);
                    })
                }else if (response.CompareErr){
                    CreateErrorMessage(Password, response.CompareErr);
                    setTimeout(() =>{
                        RemoveErrorMessage(Password);
                    }, 4000)
                }else if(response.error && response.error != "account with no token"){
                    CreateErrorMessage(phoneNumber, response.error);
                    setTimeout(() =>{
                        RemoveErrorMessage(phoneNumber);
                    }, 4000)
                }else{
                    console.log('yeah')
                }
            }).catch(err => console.log(err))    

            setTimeout(() => {
                Debounce = false;
            }, 2000);
        }
    }
}
