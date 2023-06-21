const fileInput = document.querySelector('.testingInput');
var AccessKey = '';
var libraryID = '';
var collectionId = '';
var storageZone = '';
var storageZoneName = '';
var ReadOnlyAccessKey = "";
var folderName = "QuestionsImages";

fetch(`${location.origin}/admin/getAPIInformation?token=${getCheckCookie('adminToken')}`,{method:"GET", headers: {"Content-type": "application/json; charset=UTF-8"}}).then(response => response.json()).then(result =>{
    if (result.success){
        AccessKey = result.BunnyAPIData.STORAGE_PASSWORD;
        libraryID = result.BunnyAPIData.LIBRARY_ID;
        collectionId = result.BunnyAPIData.COLLECTION_ID;
        storageZone = result.BunnyAPIData.STORAGE_ZONE;
        storageZoneName = result.BunnyAPIData.STORAGE_ZONE_NAME;
        ReadOnlyAccessKey = result.BunnyAPIData.STORAGE_READ_ONLY_PASSWORD;
    }else{
        // failed
        alert(result.error);
        location.href = '/';
    }
}).catch(error =>{
    // failed
    alert('please try again, error in fetching!')
    location.href = '/';
})

/*fileInput.addEventListener('input', (event) => {
    const file = event.target.files[0];
    const filePath = window.URL.createObjectURL(file);

    const formData = new FormData();
    formData.append('file', file);

    const requestOptions = {
        method: 'PUT',
        headers: {
            AccessKey
        },
        body: file,
    };

    fetch(`https://storage.bunnycdn.com/${storageZoneName}/${folderName}/${file.name}`, requestOptions)
    .then((response) => {
        if (response.ok) {
            console.log('Image uploaded successfully!', response);
        } else {
            throw new Error('Image upload failed.');
        }
    })
    .catch((error) => {
        console.log(error);
    });
});*/

function getReadAccessKey(){
    return ReadOnlyAccessKey;
}

//this.setAttribute('src', `https://storage.bunnycdn.com/alawael-images/QuestionsImages/8302-beluga.png?AccessKey=${getReadAccessKey()}`)