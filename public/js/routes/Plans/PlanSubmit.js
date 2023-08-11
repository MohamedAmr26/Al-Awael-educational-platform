let Debounce = false;

document.querySelector('.OrderButton').onclick = function(){
    if (Debounce == false){
        let validate = 0;
        Debounce = true;
        const peers = document.querySelectorAll('.peer');
        let count = 0;
        let Subjects = [];
        let Teachers = [];
        for (const ele of Array.from(peers)){
            if (ele.checked === true){
                count+=1;
                Subjects.push(ele.name);
                Teachers.push(ele.getAttribute('teacherName'));
            }
        }
        if (SubjectsNumber === count){
            validate +=1;
        }
        
        setTimeout(() => {
            Debounce = false;
        }, 5000);
        if (validate != 1){return};
        let data = {
            Subjects,
            Teachers,
            ChangePlan: location.href.includes('change')
        }

        Swal.fire({
            title: 'يرجي الأنتظار',
            allowOutsideClick: false
        });
        Swal.showLoading();    
        fetch(`${location.origin}/plans/purchasePlan/${location.href.split('/')[5]}`, {method:"POST", headers:{"Content-type": "application/json"}, body: JSON.stringify(data)}).then(response => response.json()).then(response =>{
            Swal.close();
            if (response.cannotAfford){
                Swal.fire({
                    title: 'لا يمكنك شراء الباقة',
                    text: 'رصيدك الحالي في المحفظة لا يكفي لشراء الباقة',
                    icon: 'error',
                    allowOutsideClick: true
                })
            }else if(response.success){
                Swal.fire({
                    title: '<strong>!تم شراء الباقة بنجاح</strong>',
                    icon: 'success',
                    html: `<b>يمكنك الأن الاستمتاع بباقتك في منصة الأوائل التعليمية</b>`,
                    showCloseButton: false,
                    showCancelButton: false,
                    focusConfirm: true,
                    confirmButtonText:
                        '<i class="fa fa-house"></i> العودة',
                    allowOutsideClick: false                    
                }).then((result) => {
                    if (result.isConfirmed === true){
                        location.href = '/dashboard/plans';
                    }
                })
            }else if(response.error){
                Swal.fire({
                    title: 'حدث خطأ',
                    text: response.error,
                    icon: 'error',
                    allowOutsideClick: true
                })
            }else if(response.alreadyIn){
                Swal.fire({
                    title: 'حدث خطأ',
                    text: 'أنت لديك حاليا في حسابك باقة لم يتنهي مدتها',
                    icon: 'error',
                    allowOutsideClick: true
                })
            }else if(response.noPlan){
                Swal.fire({
                    title: 'حدث خطأ',
                    text: 'ليس لديك باقة لكي يتم تغييرها, الرجاء شراء باقة أولاً',
                    icon: 'error',
                    allowOutsideClick: true
                })
            }
        }).catch(err => {
            console.log(err)
        })
    }
}