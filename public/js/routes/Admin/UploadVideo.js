var AccessKey = '';
var libraryID = '';
var collectionId = '';

function getCookie(cname) {
    let name = cname + "=";
    let decodedCookie = decodeURIComponent(document.cookie);
    let ca = decodedCookie.split(';');
    for(let i = 0; i <ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) == ' ') {
            c = c.substring(1);
        }
        if (c.indexOf(name) == 0) {
            return c.substring(name.length, c.length);
        }
    }
    return "";
}  

fetch(`${location.origin}/admin/getAPIInformation?token=${getCookie('adminToken')}`,{method:"GET", headers: {"Content-type": "application/json; charset=UTF-8"}}).then(response => response.json()).then(result =>{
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
const progressBar = document.querySelector('#progressBar');
const titleInput = document.querySelector('#titleInput');
const ID = document.querySelector('#ID');
const VideoTitle = document.querySelector('#VideoTitle');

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
        AccessKey,
        'Access-Control-Allow-Origin': true
        },
        body: JSON.stringify({
        title: titleInput.value,
        collectionId
        })
    };
    
    fetch(url, options)
    .then(res => res.json())
    .then(json => {
        UploadVideo2(video, json, AccessKey, collectionId, libraryID);
    })
    .catch(err => console.error('error:' + err))
}

function UploadVideo2(video, json, AccessKey, collectionId, libraryID){
    const expirationTime = Math.floor(Date.now() / 1000) + 3600;
    const data = libraryID + AccessKey + expirationTime + json.guid;
    const authorizationSignature = CryptoJS.SHA256(data).toString();

// Create a new tus upload
var upload = new tus.Upload(video, {
    endpoint: "https://video.bunnycdn.com/tusupload",
    retryDelays: [0, 3000, 5000, 10000, 20000, 60000, 60000],
    headers: {
        AuthorizationSignature: authorizationSignature, // SHA256 signature (library_id + api_key + expiration_time + video_id)
        AuthorizationExpire: expirationTime, // Expiration time as in the signature,
        VideoId: json.guid, // The guid of a previously created video object through the Create Video API call
        LibraryId: libraryID,
    },
    metadata: {
        filetype: video.type,
        title: 'video test',
        collection: collectionId
    },
    onError: function (error) { },
    onProgress: function (bytesUploaded, bytesTotal) {
        const percentage = (bytesUploaded*100)/bytesTotal;
        progressBar.style.width = `${percentage}%`;
        progressBar.textContent = `${Math.floor(percentage)}%`;
    },
    onSuccess: function () { 
        console.log('uploaded!');
        ID.textContent = "Video Id: "+json.guid;
        VideoTitle.textContent = "Video Title: "+titleInput.value;
        // Iterate over localStorage keys
        for (var key in localStorage) {
            // Check if the key starts with "tus"
            if (key.startsWith("tus")) {
            // Remove the item from localStorage
                localStorage.removeItem(key);
            }
        }        
    }
})

// Check if there are any previous uploads to continue.
upload.findPreviousUploads().then(function (previousUploads) {
    // Found previous uploads so we select the first one. 
    if (previousUploads.length) {
        upload.resumeFromPreviousUpload(previousUploads[0])
    }

    // Start the upload
    upload.start()
})
}