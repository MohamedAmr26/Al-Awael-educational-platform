function OpenContent(CaretButton, index, assi){
    let LectureContent = document.getElementsByClassName("LectureContent")[index];
    
    if (assi){
        LectureContent = document.getElementsByClassName("AssignmentContent")[index];
    }

    if (LectureContent.classList.contains('hidden')) {
        LectureContent.classList.remove('hidden');
        LectureContent.classList.add('SliderAnimation');
        CaretButton.firstChild.classList.remove('fa-caret-down');
        CaretButton.firstChild.classList.add('fa-caret-up');
        const inter = setInterval(() => {
            CaretButton.parentElement.parentElement.style.marginBottom = LectureContent.offsetHeight+"px";
        }, 50);
        setTimeout(() => {
            clearInterval(inter);
        }, 200);
        for (const child of LectureContent.children) {
            child.classList.remove('hidden');
        }
    }else{
        LectureContent.classList.add('ReturningAnim');
        LectureContent.classList.remove('SliderAnimation');
        setTimeout(() => {
            LectureContent.classList.remove('ReturningAnim');
            LectureContent.classList.add('hidden');
            CaretButton.firstChild.classList.add('fa-caret-down');
            CaretButton.firstChild.classList.remove('fa-caret-up');
            const inter = setInterval(() => {
                CaretButton.parentElement.parentElement.style.marginBottom = LectureContent.offsetHeight+"px";
            }, 50);
            setTimeout(() => {
                clearInterval(inter);
            }, 200);
            for (const child of LectureContent.children) {
                child.classList.add('hidden');
            }
        }, 200);
    }
}