function checkCards(){
    fetch(`${location.origin}/admin/updateWalletRequests`, { method: 'GET', headers: { "Content-type": "text/html" } })
        .then(response => response.text())
        .then(html => {
            document.body.innerHTML = html;
        })
        .catch(err => {
            console.log(err);
        });
}

setInterval(() => {
    checkCards();
}, 5000);