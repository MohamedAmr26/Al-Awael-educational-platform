if (document.querySelector('#Amount')){
    const Button = document.getElementsByClassName('DepositButton');
    const RejectButton = document.getElementsByClassName('RejectButton');
    const Locker = document.querySelector('#Locker');

    function getData(parent){
        return {
            phoneNumber: parent.querySelector('#phoneNumber').textContent,
            Amount: parent.querySelector('#Amount').textContent,
            ObjectId: parent.querySelector('#ObjectId').textContent
        }
    }

    function LockThePage(card){
        card.remove();
    }

    for (let i = 0; i < Button.length; i++){
        Button[i].addEventListener('click', (event) => {
                let targetElement = event.target || event.srcElement;
                const data = getData(targetElement.parentElement);
                LockThePage(targetElement.parentElement);
                fetch(`${location.origin}/admin/walletRequests`, {method:'PUT', headers:{"Content-type": "application/json"}, body: JSON.stringify(data)}).then(response => response.json()).then(response => {
                    if (response.CardDelete){
                        // notification the admin that its accepted
                    }
                }).catch(err => {
                    alert(err);
                    location.reload();
                })
        })
        RejectButton[i].addEventListener('click', (event) => {
                let targetElement = event.target || event.srcElement;
                const data = getData(targetElement.parentElement);
                LockThePage(targetElement.parentElement);
                fetch(`${location.origin}/admin/walletRequests`, {method:'DELETE', headers:{"Content-type": "application/json"}, body: JSON.stringify(data)}).then(response => response.json()).then(response => {
                    if (response.CardDelete){
                        // notification the admin that its accepted
                    }
                }).catch(err => {
                    alert(err);
                    location.reload();
                })   
        })
    }
}
