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

function CancelPlan(){
    Swal.fire({
        title: "هل انت متأكد؟",
        text: "حصص باقتك المتبقية سيتم حذفها بالكامل ولن تستطيع العودة اليها , اذا اردت تغيير الباقة فقط لا تضغط هنا, اضغط علي تغيير الباقة",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: '!انا متأكد',
        cancelButtonText: "العودة"
    }).then((result) => {
        if (result.isConfirmed) {
            Swal.fire({
                title: 'يرجي الأنتظار',
                allowOutsideClick: false
            });
            Swal.showLoading();

            fetch(`${location.origin}/plans/cancelPlan`, {method:"DELETE", headers:{"Content-type": "application/json"}}).then(response => response.json()).then(response =>{
                Swal.close();
                if (response.success){
                    Swal.fire({
                        title: '<strong>!تم حذف باقتك بنجاح</strong>',
                        icon: 'success',
                        html: `<b></b>`,
                        showCloseButton: false,
                        showCancelButton: false,
                        focusConfirm: false,
                        allowOutsideClick: false                    
                    }).then((result) => {
                        if (result.isConfirmed) {
                            location.reload();
                        }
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
    })      
}

function changePlan(){
}