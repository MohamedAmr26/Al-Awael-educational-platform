const paginationCardHolder = document.querySelector('.paginationCardHolder');
//const paginationCard = document.querySelector('.paginationCard');
const Pagination = document.querySelector('.Pagination');

if (paginationCardHolder.children.length > 3){
    Array.from(paginationCardHolder.children).forEach((element, index) => {
        if (index >= 3){
            paginationCardHolder.children.item(index).classList.add('hidden');
        }
    });
}

Array.from(paginationCardHolder.children).forEach((element, index) => {
    if (index+1 != Array.from(paginationCardHolder.children).length && index != 0){
        const aElement = document.createElement('a');
        let classes = "Point relative inline-flex items-center my-4 w-4 h-4 bg-white rounded-full".split(' ');
        aElement.classList.add(...classes);
        aElement.setAttribute('index', index);
        Pagination.appendChild(aElement);
        if (index === 1){
            aElement.classList.add('checked');
        }

        aElement.addEventListener('click', () => {
            document.querySelectorAll('.Point').forEach(ele => {ele.classList.remove('checked')})
            aElement.classList.add('checked');
            Array.from(paginationCardHolder.children).forEach((element, index) => {
                paginationCardHolder.children.item(index).classList.add('panAnimationRemove');
                setTimeout(() => {
                    paginationCardHolder.children.item(index).classList.add('hidden');
                    paginationCardHolder.children.item(index).classList.remove('panAnimationRemove');
                }, 400);
                if (index === parseInt(aElement.getAttribute('index')) || index+1 === parseInt(aElement.getAttribute('index')) || index-1 === parseInt(aElement.getAttribute('index'))){
                    paginationCardHolder.children.item(index).classList.add('panAnimation');
                    paginationCardHolder.children.item(index).style.transform = "scale(1)";
                    setTimeout(() => {
                        paginationCardHolder.children.item(index).classList.remove('hidden');
                        paginationCardHolder.children.item(index).classList.remove('panAnimation');
                    }, 400);
                }
                if (index === parseInt(aElement.getAttribute('index'))){
                    paginationCardHolder.children.item(index).style.transform = "scale(1.1)";
                }
            });
        })
    }else{
        const aElement = document.createElement('a');
        let classes = "Skipping relative flex justify-center items-center text-center my-4 w-6 h-6 bg-white rounded-full".split(' ');
        aElement.classList.add(...classes);
        aElement.setAttribute('index', index);
        Pagination.appendChild(aElement);
        if (index+1 === Array.from(paginationCardHolder.children).length){
            const iElement = document.createElement('i');
            let classes = "fa-solid fa-chevron-right".split(' ');
            aElement.classList.add(...classes);
            aElement.appendChild(iElement);
            aElement.classList.add('nextCard');
        }else{
            const iElement = document.createElement('i');
            let classes = "fa-solid fa-chevron-left".split(' ');
            aElement.classList.add(...classes);
            aElement.appendChild(iElement);
            aElement.classList.add('previousCard');
        }
    }
})