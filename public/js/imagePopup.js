const zoomableImages = document.querySelectorAll('.zoomable-image');
const overlay = document.getElementById('overlay');
const closeButton = document.getElementById('close-btn');
const zoomedImage = document.querySelector('.zoomed-image');

zoomableImages.forEach(image => {
    image.addEventListener('click', (event) => {
        if (event.target === image) {
            overlay.style.display = 'block';
            zoomedImage.src = image.src;
        }
    });
});

closeButton.addEventListener('click', () => {
    overlay.style.display = 'none';
});

overlay.addEventListener('click', (event) => {
    if (event.target === overlay) {
        overlay.style.display = 'none';
    }
});
