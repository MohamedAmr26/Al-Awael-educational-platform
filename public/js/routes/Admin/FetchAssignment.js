///////////////// COLLECT LECTURE DATA //////////////////////////
const Grade = gradeSelect;
const Subject = subjectsSelect;
const LectureName = document.querySelector('#LectureName');
const LecturePrice = lecturePrice;
const LectureTeacher = document.querySelector('#LectureTeacherSelect');
const EstimatedTime = estimatedTimeInput;
const form = document.querySelector('form');
//QuestionsHolder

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
    const {AssignmentName, AssignmentTeacher, AssignmentPrice, AssignmentLength, AssignmentContent, AssignmentContentImageURLs, MinimumRate, LocalImages1} = await doIt(document.querySelector('.QuestionsHolder'), 1);
    const AlterAssignment = await doIt(document.querySelector('.QuestionsHolder2'), 2);
    const ResultLecture = {
        AssignmentName,
        AssignmentTeacher,
        AssignmentPrice,
        AssignmentLength,
        AssignmentContent,
        AssignmentContentImageURLs,
        MinimumRate: parseInt(MinimumRate),
        AlterAssignmentContent: AlterAssignment.AssignmentContent,
        AlterAssignmentContentImagesURLs: AlterAssignment.AssignmentContentImageURLs,
        CreationDate: new Date()
    }

    uploadImages(LocalImages1, AlterAssignment.LocalImages2, ResultLecture).then(NewLecture => {
        const data = {
            NewLecture,
            Subject: Subject.value
        }
        
        // Send the Lecture to the database
        fetch(`${location.origin}/admin/uploadAssignment`, {method:"POST", headers: {"Content-type": "application/json; charset=UTF-8"}, body: JSON.stringify(data)}).then(response => response.json()).then(response =>{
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
                    title: '!تم انشاء الأمتحان بنجاح',
                    text: 'تم رفع الأمتحان التي قمت بأنشائه لقاعدة البيانات',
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
            console.log("cannot upload the assignment to the database, ",err);
        })
    });

    async function doIt(QuestionsHolder, sorting){
        var LocalImages = [];
        var Lecture = {
            AssignmentName: LectureName.value.trim().replace(/-/g, 'v'),
            AssignmentPrice: LecturePrice.value,
            AssignmentTeacher: LectureTeacher.value,
            AssignmentLength: EstimatedTime.value,
            AssignmentContent: {},
            AssignmentContentImageURLs: [],
            MinimumRate: document.querySelector('#MinimumRate').value,
            AlterAssignmentContent: {},
            AlterAssignmentContentImagesURLs: []
        }
    
        await new Promise(async (resolve) => {
            for (let i = 0; i < QuestionsHolder.children.length; i++){
                const questionTitle = QuestionsHolder.children[i].children[1];
                const answers = QuestionsHolder.children[i].children[5];
                const image = QuestionsHolder.children[i].children[0];
                var answersList = {};
    
                for (let x = 0; x < 4; x++){
                    answersList[answers.children[x].children[1].value] = answers.children[x].children[0].checked;
                }
        
                Lecture.AssignmentContent[questionTitle.value] = answersList;
                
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

        if (sorting == 1){
            Lecture.LocalImages1 = LocalImages;
        }else{
            Lecture.LocalImages2 = LocalImages;
        }

        return Lecture; 
    }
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
function uploadImages(LocalImages1, LocalImages2, Lecture){
    const OriginalLocalImages1 = LocalImages1;
    let UploadedImages1 = LocalImages1;
    const OriginalLocalImages2 = LocalImages2;
    let UploadedImages2 = LocalImages2;

    return new Promise(async (resolve) => {
        await uploading(OriginalLocalImages1, UploadedImages1, 'AssignmentContentImageURLs')
        await uploading(OriginalLocalImages2, UploadedImages2, 'AlterAssignmentContentImagesURLs')
        resolve(Lecture)

        async function uploading(OriginalLocalImages, UploadedImages, ImagesURLs){
            for (let index = 0; index < OriginalLocalImages.length; index++){
                const element = OriginalLocalImages[index];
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
                                console.log('Image uploaded successfully!');
                                replaceElement(UploadedImages, element, `https://alawael.b-cdn.net/QuestionsImages/${uuid}.${blob.type.split('/')[1]}`);
                                Lecture[ImagesURLs] = UploadedImages;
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
            }    
        }
    })
}

//this.setAttribute('src', `https://storage.bunnycdn.com/alawael-images/QuestionsImages/8302-beluga.png?AccessKey=${getReadAccessKey()}`)