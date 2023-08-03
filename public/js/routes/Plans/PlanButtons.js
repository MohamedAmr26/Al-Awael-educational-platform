function RenewPlan(){
    Swal.fire({
        title: 'يرجي الأنتظار',
        allowOutsideClick: false
    });
    Swal.showLoading();

    fetch(`${location.origin}/plans/renewPlan`, {method:"PUT", headers:{"Content-type": "application/json"}}).then(response => response.json()).then(response =>{
        Swal.close();
        if (response.success){
            Swal.fire({
                title: '<strong>!تم تجديد باقتك بنجاح</strong>',
                icon: 'success',
                html: `<b>يمكنك الأن الاستمتاع بباقتك في منصة الأوائل التعليمية</b>`,
                showCloseButton: false,
                showCancelButton: false,
                focusConfirm: false,
                allowOutsideClick: false                    
            })
        }else if (response.planDidnotExpire){
            Swal.fire({
                title: 'حدث خطأ',
                text: "باقتك الحالية لا تزال سارية",
                icon: 'error',
                allowOutsideClick: true
            })
        }else if(response.err){
            Swal.fire({
                title: 'حدث خطأ',
                text: response.err,
                icon: 'error',
                allowOutsideClick: true
            })
        }
    }).catch(err => {
        console.log(err)
    })
}