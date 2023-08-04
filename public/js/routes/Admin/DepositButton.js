    function getData(parent){
        return {
            phoneNumber: parent.querySelector('#phoneNumber').textContent,
            Amount: parent.querySelector('#Amount').textContent,
            ObjectId: parent.querySelector('#ObjectId').textContent
        }
    }

    async function DepositButtonClick(targetElement){
        Swal.fire({
            title: 'يرجي الأنتظار',
            allowOutsideClick: false
        });
        Swal.showLoading();

        const data = getData(targetElement.parentElement);
        targetElement.parentElement.remove();
        await fetch(`${location.origin}/admin/walletRequests`, {method:'PUT', headers:{"Content-type": "application/json"}, body: JSON.stringify(data)}).then(response => response.json()).then(response => {
            if (response.CardDelete){
                Swal.close();
                Swal.fire({
                    icon: 'success',
                    title: 'تمت عملية الأيداع بنجاح',
                    html: `المبلغ: <b>${data.Amount}</b><br> رقم هاتف الحساب: <b>${data.phoneNumber}</b>`,
                    timer: 2000,
                    timerProgressBar: true
                })
            }
        }).catch(err => {
            Swal.fire({
                icon: 'error',
                title: 'حدث خطأ',
                text: err,
                allowOutsideClick: false
            })
        })
    }
    async function RejectButtonClick(targetElement){
            Swal.fire({
                title: 'يرجي الأنتظار',
                allowOutsideClick: false
            });
            Swal.showLoading();

        const data = getData(targetElement.parentElement);
        targetElement.parentElement.remove();
        await fetch(`${location.origin}/admin/walletRequests`, {method:'DELETE', headers:{"Content-type": "application/json"}, body: JSON.stringify(data)}).then(response => response.json()).then(response => {
            if (response.CardDelete){
                    Swal.close();
                    Swal.fire({
                        icon: 'error',
                        title: 'تمت عملية الرفض بنجاح',
                        html: `المبلغ: <b>${data.Amount}</b><br> رقم هاتف الحساب: <b>${data.phoneNumber}</b>`,
                        timer: 2000,
                        timerProgressBar: true
                    })
            }
        }).catch(err => {
            Swal.fire({
                icon: 'error',
                title: 'حدث خطأ',
                text: err,
                allowOutsideClick: false
            })
        })
    }

    const DepositAll = document.querySelector(".DepositAll");
    const RejectAll = document.querySelector(".RejectAll");

    DepositAll.addEventListener("click", async () => {
        Swal.fire({
            title: 'يرجي الأنتظار',
            allowOutsideClick: false
        });
        Swal.showLoading();

        const cards = document.getElementsByClassName('card');
        for (const card of Array.from(cards)){
            const data = getData(card);
            await fetch(`${location.origin}/admin/walletRequests`, {method:'PUT', headers:{"Content-type": "application/json"}, body: JSON.stringify(data)}).then(response => response.json()).then(response => {
                if (response.CardDelete){
                    console.log('successfully deposited!')
                }
            }).catch(err => {
                Swal.fire({
                    icon: 'error',
                    title: 'حدث خطأ',
                    text: err,
                    allowOutsideClick: false
                })
            })
        }

        Swal.close();
        Array.from(cards).forEach((card) => {
            card.remove();
        });
        Swal.fire({
            icon: 'success',
            title: 'تم ايداع كل الطلبات بنجاح',
            timer: 4000,
            timerProgressBar: true
        })
    })

    RejectAll.addEventListener("click", async () => {
        Swal.fire({
            title: 'يرجي الأنتظار',
            allowOutsideClick: false
        });
        Swal.showLoading();

        const cards = document.getElementsByClassName('card');
        for (const card of Array.from(cards)){
            const data = getData(card);
            await fetch(`${location.origin}/admin/walletRequests`, {method:'DELETE', headers:{"Content-type": "application/json"}, body: JSON.stringify(data)}).then(response => response.json()).then(response => {
                if (response.CardDelete){
                    console.log('successfully rejected!')
                }
            }).catch(err => {
                Swal.fire({
                    icon: 'error',
                    title: 'حدث خطأ',
                    text: err,
                    allowOutsideClick: false
                })
            })    
        }
        
        Swal.close();
        Array.from(cards).forEach((card) => {
            card.remove();
        });
        Swal.fire({
            icon: 'success',
            title: 'تم رفض كل طلبات الأيداع بنجاح',
            timer: 4000,
            timerProgressBar: true
        })
    })
