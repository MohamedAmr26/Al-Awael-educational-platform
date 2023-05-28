function OpenContent(CaretButton, index){
    const LectureContent = document.getElementsByClassName("LectureContent")[index];

    if (LectureContent.classList.contains('hidden')){
        LectureContent.classList.remove('hidden');
        LectureContent.classList.add('SliderAnimation');
        CaretButton.firstChild.classList.remove('fa-caret-down');
        CaretButton.firstChild.classList.add('fa-caret-up');
        for (const child of LectureContent.children) {
            child.classList.remove('hidden');
        }
    }else{
        LectureContent.classList.remove('SliderAnimation');
        LectureContent.classList.add('ReturningAnim');
        setTimeout(() => {
            LectureContent.classList.remove('ReturningAnim');
            LectureContent.classList.add('hidden');
            CaretButton.firstChild.classList.add('fa-caret-down');
            CaretButton.firstChild.classList.remove('fa-caret-up');
            for (const child of LectureContent.children) {
                child.classList.add('hidden');
            }
        }, 200);
    }
}