fetch(`${location.origin}/mySubjects/getPlansData/${location.href.split('/')[4]}`, {method:"GET"}).then(response => response.json()).then(response =>{
    console.log(response)
}).catch(err => {
    console.log(err)
})