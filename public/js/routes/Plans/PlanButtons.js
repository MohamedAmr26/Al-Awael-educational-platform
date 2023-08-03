function RenewPlan(){
    fetch(`${location.origin}/plans/renewPlan`, {method:"PUT", headers:{"Content-type": "application/json"}}).then(response => response.json()).then(response =>{
        console.log(response);
        if (response.planDidnotExpire){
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