///////////////// COLLECT LECTURE DATA //////////////////////////
const Grade = gradeSelect;
const Subject = subjectsSelect;
const LectureName = document.querySelector('#LectureName');
const LectureTeacher = document.querySelector('#LectureTeacherSelect');
const LecturePrice = lecturePrice;
const EstimatedTime = estimatedTimeInput;
const form = document.querySelector('form');
//ContentHolder, QuestionsHolder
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

form.addEventListener('keypress', function(e) {
    if (e.keyCode === 13) {
        e.preventDefault();
    }
});
form.onsubmit = async function(e){
    e.preventDefault();
    var LocalImages = [];
    var Lecture = {
        LectureName: LectureName.value.trim().replace(/-/g, 'v'),
        LectureTeacher: LectureTeacher.value,
        LecturePrice: LecturePrice.value,
        EstimatedTime: EstimatedTime.value,
        LectureContent: {},
        LectureHomework: {},
        LectureHomeworkImageURLs: [],
        CreationDate: new Date()
    }

    await new Promise(async (resolve) => {
        const ContentHolder = document.querySelector('.ContentHolder');
        for (let i = 0; i < ContentHolder.children.length; i++){
            Lecture.LectureContent[ContentHolder.children[i].children[0].value] = ContentHolder.children[i].children[2].value;
        }
        for (let i = 0; i < QuestionsHolder.children.length; i++){
            const questionTitle = QuestionsHolder.children[i].children[1];
            const answers = QuestionsHolder.children[i].children[5];
            const image = QuestionsHolder.children[i].children[0];
            var answersList = {};

            for (let x = 0; x < 4; x++){
                answersList[answers.children[x].children[1].value] = answers.children[x].children[0].checked;
            }
    
            Lecture.LectureHomework[questionTitle.value] = answersList;
            
            if (image.getAttribute('src') === ""){
                LocalImages.push('None');
            }else{
                LocalImages.push(image.getAttribute('src'));
            }

            if (i+1 === QuestionsHolder.children.length){
                resolve(Lecture);
            }
        }
    })

    // Upload Local images
    document.querySelector('.Loading').classList.remove('hidden');
    uploadImages(LocalImages, Lecture).then(NewLecture => {
        const data = {
            NewLecture,
            Subject: Subject.value,
            token: getCookie('adminToken')
        }
        
        // Send the Lecture to the database
        fetch(`${location.origin}/admin/uploadLecture`, {method:"POST", headers: {"Content-type": "application/json; charset=UTF-8"}, body: JSON.stringify(data)}).then(response => response.json()).then(response =>{
            if (response.success){
                // Iterate over localStorage keys
                for (var key in localStorage) {
                    // Check if the key starts with "tus"
                    if (key.startsWith("tus")) {
                    // Remove the item from localStorage
                        localStorage.removeItem(key);
                    }
                }
                document.querySelector('.Loading').classList.add('hidden');
                Swal.fire({
                    title: '!تم انشاء الحصة بنجاح',
                    text: 'تم رفع الحصة التي قمت بأختيارها لقاعدة البيانات',
                    icon: 'success',
                    allowOutsideClick: false
                }).then((result) => {
                    if (result.isConfirmed === true){
                        location.href = "/admin/panel";
                    }
                })    
            }else if(response.error){
                alert(response.error);
            }
        }).catch(err => {
            console.log("cannot upload the lecture to the database, ",err);
        })    
    });
}

/////////////////////////////////////////////////////////////////
var AccessKey = '';
var libraryID = '';
var collectionId = '';
var storageZone = '';
var storageZoneName = '';
var ReadOnlyAccessKey = "";
var folderName = "QuestionsImages";

fetch(`${location.origin}/admin/getAPIInformation?token=${getCookie('adminToken')}`,{method:"GET", headers: {"Content-type": "application/json; charset=UTF-8"}}).then(response => response.json()).then(result =>{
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

function getReadAccessKey(){
    return ReadOnlyAccessKey;
}
function replaceElement(arr, targetElement, newElement) {
    const index = arr.indexOf(targetElement);
    if (index !== -1) {
        arr.splice(index, 1, newElement);
    }
}
function uploadImages(LocalImages, Lecture){
    const OriginalLocalImages = LocalImages;
    var UploadedImages = LocalImages;
    return new Promise(async (resolve) => {
        for (let index = 0; index < OriginalLocalImages.length; index++){
            const element = LocalImages[index];
            if (element !== 'None') {
                function imageUrlToBlob(url) {
                    return fetch(url)
                    .then(response => response.blob());
                }
        
                await imageUrlToBlob(element).then(async blob => {
                    const formData = new FormData();
                    formData.append('file', blob);
                    const requestOptions = {
                        method: 'PUT',
                        headers: {
                            AccessKey
                        },
                        body: blob,
                    };
        
                    function generateUUID() {
                        return self.crypto.randomUUID();
                    }
                    const uuid = generateUUID();
                    
                    await fetch(`https://storage.bunnycdn.com/${storageZoneName}/${folderName}/${uuid}.${blob.type.split('/')[1]}`, requestOptions)
                    .then((response) => {
                        if (response.ok) {
                            console.log('Image uploaded successfully!', response);
                            replaceElement(UploadedImages, element, `https://alawael.b-cdn.net/QuestionsImages/${uuid}.${blob.type.split('/')[1]}`);
                            Lecture.LectureHomeworkImageURLs = UploadedImages;
                        } else {
                            throw new Error('Image upload failed.');
                        }
                    })
                    .catch((error) => {
                        console.log(error);
                    });
                }).catch(error => {
                    // Handle any errors that occur during the conversion
                    console.error('Error converting image URL to Blob:', error);
                });    
            }
            if (index+1 === OriginalLocalImages.length){
                resolve(Lecture);
            }
        }
    })
}

//this.setAttribute('src', `https://storage.bunnycdn.com/alawael-images/QuestionsImages/8302-beluga.png?AccessKey=${getReadAccessKey()}`)