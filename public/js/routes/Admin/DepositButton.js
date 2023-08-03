    function getData(parent){
        return {
            phoneNumber: parent.querySelector('#phoneNumber').textContent,
            Amount: parent.querySelector('#Amount').textContent,
            ObjectId: parent.querySelector('#ObjectId').textContent
        }
    }

    function notification(notificationText, obj){
        if (!("Notification" in window)) {
            alert("Your browser does not support desktop notification");
        } else if (Notification.permission === "granted") {
            const notification = new Notification(notificationText, obj);
        } else if (Notification.permission !== "denied") {
            Notification.requestPermission().then((permission) => {
            if (permission === "granted") {
                const notification = new Notification(notificationText, obj);
            }
            });
        }
    }

    /*async function DepositButtonClick(targetElement){
        const data = getData(targetElement.parentElement);
        targetElement.parentElement.remove();
        await fetch(`${location.origin}/admin/walletRequests`, {method:'PUT', headers:{"Content-type": "application/json"}, body: JSON.stringify(data)}).then(response => response.json()).then(response => {
            if (response.CardDelete){
                // notification the admin that its accepted
                notification("تم ايداع الرصيد للمحفظة بنجاح", {body: `رقم هاتف الحساب: ${data.phoneNumber}`, icon: "https://cdn2.iconfinder.com/data/icons/flat-money/114/money-add-512.png"});
            }
        }).catch(err => {
            alert(err);
            location.reload();
        })
    }*/
    /*async function RejectButtonClick(targetElement){
        const data = getData(targetElement.parentElement);
        targetElement.parentElement.remove();
        await fetch(`${location.origin}/admin/walletRequests`, {method:'DELETE', headers:{"Content-type": "application/json"}, body: JSON.stringify(data)}).then(response => response.json()).then(response => {
            if (response.CardDelete){
                // notification the admin that its accepted
                notification("تم رفض عملية الايداع بنجاح", {body: `رقم هاتف الحساب: ${data.phoneNumber}`, icon: "https://img.freepik.com/free-icon/x-button_318-391115.jpg"});
            }
        }).catch(err => {
            alert(err);
            location.reload();
        })
    }*/