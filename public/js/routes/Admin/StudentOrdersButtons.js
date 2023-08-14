function ResetTokens(phoneNumber){
    console.log(phoneNumber)
    fetch(`${location.origin}/admin/resetTokens/${phoneNumber}`, { method: 'PUT', headers: { "Content-type": "text/html" } })
    .then(response => response.json())
    .then(result => {
        if (result.message){
            Swal.fire({
                title: '!حدث خطأ ما',
                text: result.message,
                icon: 'error'
            })
        }else if (result.success){
            Swal.fire({
                title: '!تمت العملية بنجاح',
                text: "تم تصفير التوكينات بنجاح",
                icon: 'success'
            })
        }else if (result.err){
            Swal.fire({
                title: '!حدث خطأ ما',
                text: result.err,
                icon: 'error',
                allowOutsideClick: false
            })
        }
    })
    .catch(err => {
        console.log(err);
    });
}