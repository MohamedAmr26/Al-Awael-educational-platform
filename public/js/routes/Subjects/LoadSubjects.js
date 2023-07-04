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

new Promise((resolve, reject) =>{
    if (GotToken == false) {reject("There's no token, cannot load account data!");};
    setInterval(() => {
        if (FetchUserData != undefined){
            resolve(FetchUserData);
        }
    }, 100);
}).then(UserData => {
    axios.post(`${location.origin}/mySubjects`, UserData).then(response => {
        const subjects = response.data.Subjects;
        CreateCards(subjects);
    }).catch(err => console.log(err));
}).catch(err => StopLoading())

function CreateCards(subjects){
    const CardsHolder = document.querySelector(".cardsHolder");

    var ColorPerSubject = {
        "اللغة العربية": "#734124",
        "Applied Mathmatics": "#BF7E7E",
        "Biology": "#3F76A6",
        "Chemistry": "#011640",
        "Mathmatics": "#6C7173",
        "Physics": "#F24C27",
        "Pure Mathmatics": "#6C7173",
        "Science": "#82A8D9",
        "الاحياء": "#3F76A6",
        "التاريخ": "#A6845B",
        "الجغرافيا": "#4A730E",
        "الدراسات الاجتماعية": "#0A3873",
        "الرياضيات البحتة": "#6C7173",
        "الرياضيات التطبيقية": "#BF7E7E",
        "الرياضيات": "#6C7173",
        "العلوم": "#82A8D9",
        "الفلسفة": "#594A2E",
        "الفيزياء": "#F24C27",
        "الكيمياء": "#011640",
        "اللغة الألمانية": "#F21B2D",
        "اللغة الانجليزية": "#54ACBF",
        "اللغة الفرنسية": "#BF0436",
        "علم النفس والاجتماع": "#F2A007",
        "الاقتصاد": "#615073",
        "الجيولوجيا": "#7e4129"
    }

    for (let i = 0; i < Object.values(subjects).length; i++){
        let Card = document.createElement("div");
        Card.className = "card w-[380px] h-[245px] bg-red-50 flex flex-col";
    
        let ImageHolder = document.createElement("div");
        ImageHolder.className = "ImageHolder h-[70%] w-full";
        console.log(Object.values(subjects)[i])
        ImageHolder.style.backgroundImage = `url("Assets/SubjectsImages/${String(Object.values(subjects)[i])}.jpg")`;

        let NameHolder = document.createElement("div");
        NameHolder.className = "NameHolder h-[30%] w-full bg-black self-end rounded-b-[10px]";
        NameHolder.style.backgroundColor = ColorPerSubject[Object.values(subjects)[i]];

        let SubjectName = document.createElement("h1");
        SubjectName.className = "SubjectName relative text-white text-[2em] text-center pt-2";
        SubjectName.textContent = Object.values(subjects)[i];
        
        CardsHolder.appendChild(Card);
        Card.appendChild(ImageHolder);
        Card.appendChild(NameHolder);
        NameHolder.appendChild(SubjectName);

        Card.addEventListener('click', () => {
            const subjectID = Object.keys(subjects)[i];
            location.href = `/mySubjects/${subjectID}&${getCookie('token')}`;
        })
    }
    StopLoading();
}