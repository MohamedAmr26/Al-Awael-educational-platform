const IFrame = document.querySelector('#VideoPlayerIframe');
const IDholder = document.getElementsByClassName('IDHolders');
const ContentObjects = document.getElementsByClassName('ContentObject');

IFrame.src = `https://iframe.mediadelivery.net/embed/148412/${IDholder[0].getAttribute('videoID')}?&preload=true`;
ContentObjects[0].classList.add('Selected');

function removeRemainingSelect(){
    for (let i = 0; i < ContentObjects.length; i++){
        ContentObjects[i].classList.remove('Selected');
    }
}

function PlayVideo(Card){
    for (let i = 0; i < IDholder.length; i++){
        if (IDholder[i].getAttribute('index') === Card.getAttribute('index')){
            const videoID = IDholder[i].getAttribute('videoID');
            IFrame.setAttribute('index', IDholder[i].getAttribute('index'));
            removeRemainingSelect();
            ContentObjects[i].classList.add('Selected');
            IFrame.src = `https://iframe.mediadelivery.net/embed/148412/${videoID}?autoplay=false&preload=true`;
            break;
        }
    }
}

function NextContent(){
    for (let i = 0; i < IDholder.length; i++){
        if (IDholder[i].getAttribute('index') === IFrame.getAttribute('index') && IDholder[i+1]){
            const videoID = IDholder[i+1].getAttribute('videoID');
            IFrame.setAttribute('index', IDholder[i+1].getAttribute('index'));
            removeRemainingSelect();
            ContentObjects[i+1].classList.add('Selected');
            IFrame.src = `https://iframe.mediadelivery.net/embed/148412/${videoID}?autoplay=false&preload=true`;
            break;
        }
    }
}
function PreviousContent(){
    for (let i = 0; i < IDholder.length; i++){
        if (IDholder[i].getAttribute('index') === IFrame.getAttribute('index') && IDholder[i-1]){
            const videoID = IDholder[i-1].getAttribute('videoID');
            IFrame.setAttribute('index', IDholder[i-1].getAttribute('index'));
            removeRemainingSelect();
            ContentObjects[i-1].classList.add('Selected');
            IFrame.src = `https://iframe.mediadelivery.net/embed/148412/${videoID}?autoplay=false&preload=true`;
            break;
        }
    }
}