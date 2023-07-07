if (location.href === `${location.origin}/dashboard/wallet`) {
    const form = document.querySelector('#depositForm');
    const SendingPhoneNumber = document.querySelector('#SendingPhoneNumber');
    const SenderPhoneNumber = document.querySelector('#SenderPhoneNumber');
    const AmountInput = document.querySelector('#Amount');
    const phoneNumberInput = document.querySelector('#phoneNumberInput');
    const AccUsername = document.querySelector('#AccUsername');
    const Button = document.querySelector('#FormSubmitButton');
    
    CheckDisabledCookies()
    
    function CreateErrorMessage(input, message){
        if (document.getElementById(`${input.id}message`)){return}
        const label = document.createElement('label');
        input.parentElement.appendChild(label);
        label.setAttribute('for', input.id);
        label.textContent = message;
        label.id = input.id + "message";
        label.className = "text-red-500 mt-1";
        setTimeout(() => {
            label.remove();
        }, 3000);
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
    function ValidateAmount(inputValue){
        let isnum = /^\d+$/.test(inputValue);
        return isnum;
    }
    function CheckDisabledCookies(){
        if (getRealCookie('Disabled') == ""){
            Button.removeAttribute('disabled');
            Button.classList.remove('LockEffect');
        }else{
            Button.setAttribute('disabled', '');
            Button.classList.add('LockEffect');
            setTimeout(() => {
                Button.removeAttribute('disabled');
                Button.classList.remove('LockEffect');
            }, 1000*30);
        }
    }
    
    setInterval(() => {
        CheckDisabledCookies();
    }, 3000);

    function getRealCookie(cname) {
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
    
    form.addEventListener('submit', (e) =>{
        e.preventDefault();
        if (getRealCookie('Disabled') == ""){
            var re = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/im;
            if (re.test(SendingPhoneNumber.value) == true && CountryKeyValidate(SendingPhoneNumber.value) == true){
            }else{
                CreateErrorMessage(SendingPhoneNumber, "رقم الهاتف غير صحيح!");
                return;
            }
            if (re.test(SenderPhoneNumber.value) == true && CountryKeyValidate(SenderPhoneNumber.value) == true){
            }else{
                CreateErrorMessage(SenderPhoneNumber, "رقم الهاتف غير صحيح!");
                return;
            }
            if (ValidateAmount(AmountInput.value) == true){}else{
                CreateErrorMessage(AmountInput, "المبلغ غير صحيح!");
                return;
            }
        
            const data ={
                SendingPhoneNumber: SendingPhoneNumber.value,
                SenderPhoneNumber: SenderPhoneNumber.value,
                SenderPhoneNumber: SenderPhoneNumber.value,
                phoneNumber: phoneNumberInput.value,
                Username: AccUsername.value,
                Amount: AmountInput.value
            }
            fetch(`${location.origin}/admin/walletRequests`,{method:"POST", headers: {"Content-type": "application/json; charset=UTF-8"}, body: JSON.stringify(data)}).then(response => response.json()).then(result =>{
                var maxAgeSegment = "; max-age=" + 30;
                document.cookie = encodeURI('Disabled') + "=" + encodeURI(true) + maxAgeSegment;
                Swal.fire({
                    title: '!تم ارسال طلبك بنجاح',
                    text: 'سيتم مراجعة طلبك خلال 48 ساعة',
                    icon: 'success'
                }).then((result) => {
                    if (result.isConfirmed === true){
                        SenderPhoneNumber.value = '';
                        AmountInput.value = '';
                    }
                })
            }).catch(err => console.log(err))
        }
    })
}