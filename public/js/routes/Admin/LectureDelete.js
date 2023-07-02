const gradeSelect = document.querySelector('#Grade');
const subjectsSelect = document.querySelector('#Subjects');
const lecturesSelect = document.querySelector('#LectureChoose');
let obj = {};

const LectureName = document.querySelector('#LectureName');
const LecturePrice = document.querySelector('#LecturePrice');
const EstimatedTime = document.querySelector('#EstimatedTime');
const ContentVideo = document.querySelector('#ContentVideo');
const ContentHolder = document.querySelector('.ContentHolder');

function CreateOption(select, Option_Text , Option_Value){
    let newOption = new Option(Option_Text,Option_Value);
    select.add(newOption, undefined);
}

function UpdateOptions(){
    LectureName.value = '';
    LecturePrice.value = '';
    EstimatedTime.value = '';
    for (let ele of ContentHolder.querySelectorAll('#ContentVideo:not(.hidden)')){
        ele.remove();
    }

    const Grade = gradeSelect.value;
    while (subjectsSelect.options.length > 0) {
        subjectsSelect.remove(0);
    }
    fetch(`${location.origin}/admin/subjectsFromGrade?Grade=${gradeSelect.value}`,{method:"GET", headers: {"Content-type": "application/json; charset=UTF-8"}}).then(response => response.json()).then(result =>{
        var addedOptions = {};
        result.forEach((current, index) => {
            for (let i = 0; i < Object.values(current.Subjects).length; i++){
                if (!addedOptions.hasOwnProperty(Object.keys(current.Subjects)[i])){
                    addedOptions[Object.keys(current.Subjects)[i]] = Object.values(current.Subjects)[i];
                    CreateOption(subjectsSelect, Object.values(current.Subjects)[i], Object.keys(current.Subjects)[i]);
                }
            }
            if (index+1 === current.length){
                addedOptions = {};
            }
        });
        UpdateLectures();
    }).catch(error =>{
        // failed
        alert('please try again, error in fetching!')
        location.href = '/admin/panel';
    })
}
function UpdateLectures(){
    for (let ele of ContentHolder.querySelectorAll('#ContentVideo:not(.hidden)')){
        ele.remove();
    }

    fetch(`${location.origin}/admin/lecturesFromSubject?subject=${subjectsSelect.value}`,{method:"GET", headers: {"Content-type": "application/json; charset=UTF-8"}}).then(response => response.json()).then(result =>{
        if (!result.EmptyInput && !result.cannotFindCollection && !result.ServerError){
            while (lecturesSelect.options.length > 0) {
                lecturesSelect.remove(0);
            }
            obj = result;
            result.map((ele) => {
                CreateOption(lecturesSelect, ele.LectureName , ele._id);
                ShowDetails(ele);
            });
        }else{
            alert(result);
        }
    }).catch(error =>{
        // failed
        console.log(error)
        //alert('please try again, error in fetching!')
        //location.href = '/admin/panel';
    })
}
UpdateOptions();

function ShowDetails(obj){
    if (lecturesSelect.value !== obj._id){return}    
    LectureName.value = obj.LectureName;
    LecturePrice.value = obj.LecturePrice;
    EstimatedTime.value = obj.EstimatedTime;

    for (let index = 0; index < Object.keys(obj.LectureContent).length; index++){
        const cloneContentVideo = ContentVideo.cloneNode(true);
        cloneContentVideo.classList.remove("hidden");
        cloneContentVideo.querySelector('#VideoName').value = Object.keys(obj.LectureContent)[index];
        cloneContentVideo.querySelector('#VideoID').value = Object.values(obj.LectureContent)[index];
        ContentHolder.prepend(cloneContentVideo);
    }
}

function ChangeLecture(){
    obj.map((ele) => {
        if (ele._id === lecturesSelect.value){
            ShowDetails(ele);
        }
    })
}