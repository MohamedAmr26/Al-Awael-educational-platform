function createCard(Username, SendingNumber, SenderNumber, Amount, phoneNumber, CreationDate, ObjectId){
    const cards = document.getElementsByClassName('card');
    let search = false;
    for (let card of cards){
        if (card.children[9].textContent === ObjectId){
            search = true;
        }
    }
    //setTimeout(() => {
        if (search == false){
            const tempCard = document.querySelector('.tempCard').cloneNode(true);
            tempCard.classList.remove('tempCard');
            tempCard.classList.remove('hidden');
            tempCard.classList.add('card');
            tempCard.querySelector('#Username').textContent = Username;
            tempCard.querySelector('#SendingNumber').textContent = SendingNumber;
            tempCard.querySelector('#SenderNumber').textContent = SenderNumber;
            tempCard.querySelector('#Amount').textContent = Amount;
            tempCard.querySelector('#phoneNumber').textContent = phoneNumber;
            tempCard.querySelector('#ObjectId').textContent = ObjectId;
        
            document.querySelector('.Holder').appendChild(tempCard);

            fetch(`${location.origin}/admin/formatDate`, {method:'POST', headers:{"Content-type": "application/json"}, body: JSON.stringify({CreationDate})}).then(response => response.json()).then(response => {
                if (response.text && tempCard.querySelector('#CreationDate')){
                    tempCard.querySelector('#CreationDate').innerHTML = response.text;
                }
            }).catch(err => {
                console.log(err);
            })        
        }
    //}, 500);
}
function checkCards(){
    fetch(`${location.origin}/admin/walletRequestsARR`, {method:'GET', headers:{"Content-type": "application/json"}}).then(response => response.json()).then(response => {
        const arr = response.response;
        arr.forEach(element => {
            createCard(element.Username, element.SendingPhoneNumber, element.SenderPhoneNumber, element.Amount, element.phoneNumber, element.CreationDate, element._id);
        });
    }).catch(err => {
        console.log(err);
    })
}

setInterval(() => {
    checkCards();
}, 7000);