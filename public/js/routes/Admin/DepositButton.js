if (document.querySelector('#Amount')){
    const Amount = document.querySelector('#Amount').textContent;
    const phoneNumber = document.querySelector('#phoneNumber').textContent;
    const ObjectId = document.querySelector('#ObjectId').textContent;
    const Button = document.getElementsByClassName('DepositButton');
    const RejectButton = document.getElementsByClassName('RejectButton');
    const card = document.getElementsByClassName('card');
    const Locker = document.querySelector('#Locker');

    function LockThePage(){
        Locker.classList.remove('hidden');
        location.href = "/admin/walletRequests";
    }

    for (let i = 0; i < Button.length; i++){
        Button[i].addEventListener('click', () => {
            const data ={
                phoneNumber,
                Amount,
                ObjectId
            }
            fetch(`${location.origin}/admin/walletRequests`, {method:'PUT', headers:{"Content-type": "application/json"}, body: JSON.stringify(data)}).then(response => response.json()).then(response => {
                if (response.CardDelete){
                    LockThePage();
                }
            }).catch(err => LockThePage())
        })
        RejectButton[i].addEventListener('click', () => {
            const data ={
                phoneNumber,
                Amount,
                ObjectId
            }
            fetch(`${location.origin}/admin/walletRequests`, {method:'DELETE', headers:{"Content-type": "application/json"}, body: JSON.stringify(data)}).then(response => response.json()).then(response => {
                if (response.CardDelete){
                    LockThePage();
                }
            }).catch(err => LockThePage())
        })
    }    
}
