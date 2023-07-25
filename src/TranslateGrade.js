function TranslateGrade(Grade){
    switch(Grade){
        case "middleFirst":
            return "1P";
            break;
        case "middleSecond":
            return "2P";
            break;
        case "middleThird":
            return "3P";
            break;
        case "secondaryOne":
            return "1S";
            break;
        case "secondaryTwo":
            return "2S";
            break;
        case "secondaryThree":
            return "3S";
            break;
    }
}

module.exports = {TranslateGrade};