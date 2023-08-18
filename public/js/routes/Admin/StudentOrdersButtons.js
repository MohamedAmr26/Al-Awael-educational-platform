function ResetTokens(phoneNumber){
    fetch(`${location.origin}/admin/resetTokens/${phoneNumber}`, { method: 'PUT', headers: { "Content-type": "application/json" } })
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

function ChangeWalletBalance(phoneNumber){
    Swal.fire({
        title: 'ادخل رقم الرصيد المراد',
        input: 'text',
        inputAttributes: {
            autocapitalize: 'off'
        },
        showCancelButton: true,
        confirmButtonText: 'تأكيد',
        cancelButtonText: 'الغاء',
        allowOutsideClick: () => !Swal.isLoading()
    }).then((result) => {
        if (result.isConfirmed) {
            const amount = result.value;

            Swal.fire({
                title: 'يرجي الأنتظار',
                allowOutsideClick: false
            });
            Swal.showLoading();

            fetch(`${location.origin}/admin/changeWalletBalance/${phoneNumber}`, { method: 'PUT', headers: { "Content-type": "application/json" }, body: JSON.stringify({Balance: amount}) })
            .then(response => response.json())
            .then(result => {
                Swal.close();
                if (result.message){
                    Swal.fire({
                        title: '!حدث خطأ ما',
                        text: result.message,
                        icon: 'error'
                    })
                }else if (result.success){
                    Swal.fire({
                        title: '!تمت العملية بنجاح',
                        text: "تم تغيير رصيد الحساب بنجاح",
                        icon: 'success'
                    }).then((result) => {location.reload()})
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
    })
}

function DeleteAccount(phoneNumber){
    Swal.fire({
        title: "هل انت متأكد؟",
        text: "سيتم الغاء الحساب نهائيا مع اي بيانات محفوظة!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'انا متأكد',
        cancelButtonText: "العودة"
    }).then((result) => {
        if (result.isConfirmed) {
            Swal.fire({
                title: 'يرجي الأنتظار',
                allowOutsideClick: false
            });
            Swal.showLoading();

            fetch(`${location.origin}/admin/permantDeleteAccount/${phoneNumber}`, { method: 'DELETE', headers: { "Content-type": "application/json" } })
            .then(response => response.json())
            .then(result => {
                Swal.close();
                if (result.message){
                    Swal.fire({
                        title: '!حدث خطأ ما',
                        text: result.message,
                        icon: 'error'
                    })
                }else if (result.success){
                    Swal.fire({
                        title: '!تمت العملية بنجاح',
                        text: "تم الغاء الحساب بنجاح",
                        icon: 'success'
                    }).then((result) => {location.reload()})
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
    })
}

function ChangeGrade(phoneNumber){
    Swal.fire({
        title: 'اختار الصف الدراسي',
        input: 'select',
        inputAttributes: {
            autocapitalize: 'off'
        },
        inputOptions: {
            "middleFirst": "الصف الأول الاعدادي",
            "middleSecond" : "الصف الثاني الاعدادي" ,
            "middleThird": "الصف الثالث الاعدادي" ,
            "secondaryOne": "الصف الأول الثانوي" ,
            "secondaryTwo": "الصف الثاني الثانوي" ,
            "secondaryThree": "الصف الثالث الثانوي",
        },
        showCancelButton: true,
        confirmButtonText: 'تأكيد',
        cancelButtonText: 'الغاء',
        allowOutsideClick: () => !Swal.isLoading()
    }).then((GradeSelect) => {
        if (GradeSelect.isConfirmed === true){
            const Grade = GradeSelect.value;
            Swal.fire({
                title: 'اختار الشعبة',
                input: 'select',
                inputAttributes: {
                    autocapitalize: 'off'
                },
                inputOptions: {
                    "General": "عامة",
                    "Scientific" : "علمي" ,
                    "Cultural": "أدبي" ,
                    "Scientific_Mathmatics": "علمي رياضة" ,
                    "Scientific_Science": "علمي علوم" 
                },
                showCancelButton: true,
                confirmButtonText: 'تأكيد',
                cancelButtonText: 'الغاء',
                allowOutsideClick: () => !Swal.isLoading()
            }).then((StuydingSectionSelect) => {
                if (StuydingSectionSelect.isConfirmed === true){
                    const StudyingSection = StuydingSectionSelect.value;
    
                    fetch(`${location.origin}/admin/changeGrade/${phoneNumber}`, { method: 'PUT', headers: { "Content-type": "application/json" }, body: JSON.stringify({Grade, StudyingSection})})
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
                                text: "تم تغيير الصف الدراسي بنجاح",
                                icon: 'success'
                            }).then((result) => {location.reload()})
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
            })    
        }
    })
}

function ChangeLanguageSection(phoneNumber){
    Swal.fire({
        title: 'اختار لغة الدراسة',
        input: 'select',
        inputAttributes: {
            autocapitalize: 'off'
        },
        inputOptions: {
            "Arabic": "عربي",
            "English" : "لغات - انجليزي" 
        },
        showCancelButton: true,
        confirmButtonText: 'تأكيد',
        cancelButtonText: 'الغاء',
        allowOutsideClick: () => !Swal.isLoading()
    }).then((result) => {
        if (result.isConfirmed === true){
            const LanguageSection = result.value;

            fetch(`${location.origin}/admin/changeLanguageSection/${phoneNumber}`, { method: 'PUT', headers: { "Content-type": "application/json" }, body: JSON.stringify({LanguageSection}) })
            .then(response => response.json())
            .then(result => {
                Swal.close();
                if (result.message){
                    Swal.fire({
                        title: '!حدث خطأ ما',
                        text: result.message,
                        icon: 'error'
                    })
                }else if (result.success){
                    Swal.fire({
                        title: '!تمت العملية بنجاح',
                        text: "تم تغيير لغة الدراسة بنجاح",
                        icon: 'success'
                    }).then((result) => {location.reload()})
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
    })
}

function ChangeParentalphoneNumber(phoneNumber){
    Swal.fire({
        title: 'ادخل رقم هاتف ولي الامر',
        input: 'text',
        inputAttributes: {
            autocapitalize: 'off'
        },
        showCancelButton: true,
        confirmButtonText: 'تأكيد',
        cancelButtonText: 'الغاء',
        allowOutsideClick: () => !Swal.isLoading()
    }).then((result) => {
        if (result.isConfirmed) {
            const ParentalphoneNumber = result.value;

            Swal.fire({
                title: 'يرجي الأنتظار',
                allowOutsideClick: false
            });
            Swal.showLoading();

            fetch(`${location.origin}/admin/changeParentalphoneNumber/${phoneNumber}`, { method: 'PUT', headers: { "Content-type": "application/json" }, body: JSON.stringify({ParentalphoneNumber}) })
            .then(response => response.json())
            .then(result => {
                Swal.close();
                if (result.message){
                    Swal.fire({
                        title: '!حدث خطأ ما',
                        text: result.message,
                        icon: 'error'
                    })
                }else if (result.success){
                    Swal.fire({
                        title: '!تمت العملية بنجاح',
                        text: "تم تغيير رقم هاتف ولي الأمر بنجاح",
                        icon: 'success'
                    }).then((result) => {location.reload()})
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
    })
}