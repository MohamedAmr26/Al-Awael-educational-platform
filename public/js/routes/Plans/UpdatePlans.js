/*fetch(`${location.origin}/plans/updatePlanLectures/${location.pathname.split('/mySubjects/')[1]}`, {method:"PUT", headers:{"Content-type": "application/json"}}).then(response => response.json()).then(response =>{
    if (response.error){
        console.error(response.error);
    }else{
        console.log('updated successfully', response)
    }
}).catch(err => {
    console.log(err)
})*/