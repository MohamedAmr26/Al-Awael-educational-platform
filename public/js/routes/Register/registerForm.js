window.onload = function(){   
    function addNewCookie(expiresAfter, cookieName, cookieValue){
        // Set the expiration time for the cookie
        var expirationDate = new Date();
        expirationDate.setDate(expirationDate.getDate() + expiresAfter);

        // Create the cookie
        document.cookie = `${cookieName}=${cookieValue}; expires=` + expirationDate.toUTCString() + "; path=/"
    }

    const form = document.querySelector('form');

    const Username = document.querySelector('#Username');
    const phoneNumber= document.querySelector('#phoneNumber'); 
    const personalPicture = document.querySelector('#personalPicture');
    const ParentalphoneNumber = document.querySelector('#ParentalphoneNumber');
    const Gender = document.querySelector('input[name="Gender"]:checked');
    const Password = document.querySelector('#Password');
    const Gorvernate = document.querySelector('#Gorvernate');
    const LanguageSection = document.querySelector('#LanguageSection');
    const Grade = document.querySelector('#Grade');
    const StudyingSection = document.querySelector('#StudyingSection');

    const ErrorMessage1 = document.querySelector('#ErrorMessage1');
    const EightLetters = document.querySelector('.EightLetters');
    const OneNumber = document.querySelector('.OneNumber');
    const SpecialSymbol = document.querySelector('.SpecialSymbol');
    const eyeButton = document.querySelector('#eyeButton');

    function containsNumbers(str) {
        return /[0-9]/.test(str);
    }
    function containsSpecialChars(str) {
        const specialChars = /[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/;
        return specialChars.test(str);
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
    function validateName(name){
        if (name.split(" ").length >= 4 && containsNumbers(name) == false && containsSpecialChars(name) == false){
            return true
        }else{
            return false
        }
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
        function CreateErrorMessage(input, message){
        if (document.getElementById(`${input.id}message`)){return}
        const label = document.createElement('label');
        input.parentElement.appendChild(label);
        label.setAttribute('for', input.id);
        label.textContent = message;
        label.id = input.id + "message";
        label.className = "text-red-500 mt-1";
    }
    function RemoveErrorMessage(input){
        if (document.getElementById(`${input.id}message`)){
            const label = document.getElementById(`${input.id}message`);
            label.remove();
        }
    }

    Password.addEventListener('input', () =>{
        var root = document.querySelector(':root');

        if (Password.value.length >= 8){
            EightLetters.style.color = "green";
            root.style.setProperty('--EightLetters', 'green');
        }else{
            EightLetters.style.color = "red";
            root.style.setProperty('--EightLetters', 'red');
        }
        if (containsNumbers(Password.value) == true){
            OneNumber.style.color = "green";
            root.style.setProperty('--OneNumber', 'green');
        }else{
            OneNumber.style.color = "red";
            root.style.setProperty('--OneNumber', 'red');
        }
        if (containsSpecialChars(Password.value) == true){
            SpecialSymbol.style.color = "green";
            root.style.setProperty('--SpecialSymbol', 'green');
        }else{
            SpecialSymbol.style.color = "red";
            root.style.setProperty('--SpecialSymbol', 'red');
        }
    })
    phoneNumber.addEventListener('input', () =>{
        if (ParentalphoneNumber.value === phoneNumber.value){
            CreateErrorMessage(phoneNumber, "رقم الهاتف المكتوب مطابق لرقم هاتف ولي الأمر!");
        } else if(phoneNumber.value != ParentalphoneNumber.value){
            RemoveErrorMessage(phoneNumber);
            RemoveErrorMessage(ParentalphoneNumber);
        }
    })
    ParentalphoneNumber.addEventListener('input', () =>{
        if (phoneNumber.value === ParentalphoneNumber.value){
            CreateErrorMessage(ParentalphoneNumber, "رقم الهاتف المكتوب مطابق لرقم هاتف ولي الأمر!");
        } else if(phoneNumber.value != ParentalphoneNumber.value){
            RemoveErrorMessage(ParentalphoneNumber);
            RemoveErrorMessage(phoneNumber);
        }
    })
    Username.addEventListener('input', () =>{
        if (validateName(Username.value) == true){
            RemoveErrorMessage(Username);
        }else{
            CreateErrorMessage(Username, "الأسم يجب ان يكون رباعي, بدون أرقام أو علامات خاصة!");
        }
    })
    var data = {};

form.onsubmit = async function(event){
        event.preventDefault();
        
        // Validate data
        if (Password.value.length >= 8 && containsNumbers(Password.value) == true && containsSpecialChars(Password.value) == true){
        }else{return}
        if (Password.value.length >= 8 && containsNumbers(Password.value) == true && containsSpecialChars(Password.value) == true){
        }else{return}
        var re = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im;
        if (re.test(phoneNumber.value) == true && CountryKeyValidate(phoneNumber.value) == true){
        }else{
            CreateErrorMessage(phoneNumber, "رقم الهاتف غير صحيح!");
            return
        }
        if (re.test(ParentalphoneNumber.value) == true && CountryKeyValidate(ParentalphoneNumber.value) == true){
            validate = 4;
        }else{
            CreateErrorMessage(ParentalphoneNumber, "رقم الهاتف غير صحيح!");
            return
        }
        if (validateName(Username.value) == true){
        }else{return}
        console.log(location.origin !== 'http://localhost:3000', location.origin, 'http://localhost:3000')
        if (location.origin !== 'http://localhost:3000'){
            if (grecaptcha.getResponse().length !== 0) {}else{return}
        }

        const personalPicturePath = await uploadProfilePicture(phoneNumber.value);
        // Upload the profile picture
        if (personalPicturePath === false){return}
        
        // Collect validated input data
        data = {
            Username: Username.value,
            phoneNumber: phoneNumber.value,
            personalPicture: personalPicturePath,
            ParentalphoneNumber: ParentalphoneNumber.value,
            Gender: Gender.value,
            Password: Password.value,
            Gorvernate: Gorvernate.value,
            LanguageSection: LanguageSection.value,
            Grade: Grade.value,
            StudyingSection: StudyingSection.value
        };

        Swal.fire({
            title: "هل انت متأكد؟",
            html: "هل أنت "+"موافق علي جميع <a href='/help/termsOfUse' target='_blank' class='underline'>شروط الأستخدام</a>",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'موافق',
            cancelButtonText: "العودة"
        }).then((result) => {
            if (result.isConfirmed) {
                Swal.fire({
                    title: 'يرجي الأنتظار',
                    allowOutsideClick: false
                });
                Swal.showLoading();
                createAccount();
            }
        })    
    }

    let Debounce = false;

    function createAccount() {
        if (location.origin !== 'http://localhost:3000'){
            if (grecaptcha.getResponse().length !== 0) {}else{return}
        }
    
        if (Object.values(data).length > 0 && Debounce == false){
            Debounce = true;
            // Send it to the server
            fetch(`${location.origin}/register/createUser`,{method:"POST", headers: {"Content-type": "application/json; charset=UTF-8"}, body: JSON.stringify(data)}).then(response => response.json()).then(result =>{
                Swal.close();
                if (result.message){
                    // Automatic login
                    fetch(`${location.origin}/login/generateUserToken`, {method: "POST", headers: {"Content-type": "application/json; charset=UTF-8"}, body: JSON.stringify(data)}).then(response => response.json()).then(response =>{
                        // Save the token to the cookies
                        console.log('yes token' + response.token);
                        addNewCookie(30, 'token', response.token)
                        location.href = "/";
                    }).catch(err => {
                        location.href = "/login";
                        console.log(err);
                    })
                }else{
                    ErrorMessage1.style.display = "block";
                    ErrorMessage1.textContent = 'رقم الهاتف المكتوب مسجل من قبل!'
                    setTimeout(() =>{
                        ErrorMessage1.style.display = "none";
                    }, 4000)
                }
            }).catch(error =>{ console.log(error)})
            setTimeout(() => {
                Debounce = false;
            }, 2000);    
            }else if(Object.values(data).length <= 0){
                ErrorMessage1.style.display = "block";
                ErrorMessage1.textContent = 'حدث خطأ ما, حاول لاحقاً'
                setTimeout(() =>{
                    ErrorMessage1.style.display = "none";
                }, 4000)
            }
    }
}

async function uploadProfilePicture(phoneNumber){
    const selectedFile = personalPicture.files[0];
    const formData = new FormData();
    formData.append('image', selectedFile);

    ErrorMessage1.style.display = 'none';
    ErrorMessage1.textContent = '';
    
    if (!selectedFile) {
        ErrorMessage1.style.display = 'block';
        ErrorMessage1.textContent = 'رجاء يجب وضع صورة شخصية';
        setTimeout(() => {
            ErrorMessage1.style.display = 'none';
        }, 5000);
        return false;
    }

    const allowedFormats = ['image/jpeg', 'image/png', 'image/jpg'];
    const maxFileSize = 4 * 1024 * 1024;

    if (!allowedFormats.includes(selectedFile.type)) {
        ErrorMessage1.style.display = 'block';
        ErrorMessage1.textContent = 'الصيغ المتاحة هي JPG, JPEG, PNG';
        setTimeout(() => {
            ErrorMessage1.style.display = 'none';
        }, 5000);
        return false;
    }
    if (selectedFile.size > maxFileSize) {
        ErrorMessage1.style.display = 'block';
        ErrorMessage1.textContent = 'اقصي مساحة للصورة هي 4 ميجابايت';
        setTimeout(() => {
            ErrorMessage1.style.display = 'none';
        }, 5000);
        return false;
    }
    

    try {
        const response = await fetch(`${location.origin}/register/uploadProfilePicture/${phoneNumber}`, {
            method: "POST",
            body: formData
        });
        if (!response.ok) {
            console.error("Server responded with an error:", response.statusText);
            return false;
        }
    
        const result = await response.json();
        if (result.success){
            return result.url;
        } else {
            console.log("result error: " + result.err)
            return false;
        }
    } catch (error) {
        console.error(error + "error in uploading profile picture");
        return false;
    }
}