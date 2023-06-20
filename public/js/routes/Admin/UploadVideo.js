var AccessKey = '';
var libraryID = '';
var collectionId = '';

fetch(`${location.origin}/admin/getAPIInformation?token=${getCheckCookie('adminToken')}`,{method:"GET", headers: {"Content-type": "application/json; charset=UTF-8"}}).then(response => response.json()).then(result =>{
    if (result.success){
        AccessKey = result.BunnyAPIData.ACCESS_KEY;
        libraryID = result.BunnyAPIData.LIBRARY_ID;
        collectionId = result.BunnyAPIData.COLLECTION_ID;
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

const form = document.querySelector('form');
const videoInput = document.querySelector('input[type="file"]');
const progressBar = document.querySelector('.progressBar');
const titleInput = document.querySelector('#titleInput');
const ID = document.querySelector('#ID');
const VideoTitle = document.querySelector('#VideoTitle');

function UploadVideo(file, json, AccessKey, collectionId, libraryID){
    const url = `https://video.bunnycdn.com/library/${libraryID}/videos/${json.guid}`;
    const options = {
        method: 'PUT',
        headers: {
            accept: 'application/json',
            AccessKey
        },
        body: file
    };

    fetch(url, options)
    .then(res => res.json())
    .then(jsons => {console.log(jsons); progressBar.textContent = 'Video Uploaded with'; ID.textContent = `ID: ${json.guid}`; VideoTitle.textContent = `Video Title: ${json.title}`;})
    .catch(err => console.error('error:' + err));
}

form.onsubmit = async function(e)
{
    e.preventDefault();

    const video = videoInput.files[0];

    const url = `https://video.bunnycdn.com/library/${libraryID}/videos`;
    const options = {
        method: 'POST',
        headers: {
        accept: 'application/json',
        'content-type': 'application/*+json',
        AccessKey
        },
        body: JSON.stringify({
        title: titleInput.value,
        collectionId
        })
    };
    
    fetch(url, options)
    .then(res => res.json())
    .then(json => {
        progressBar.textContent = 'Uploading...';
        UploadVideo(video, json, AccessKey, collectionId, libraryID);
    })
    .catch(err => console.error('error:' + err))
}
