window.onload = function(){
  if (document.querySelector('#BackToTopButton')){
    const btn = document.querySelector('#BackToTopButton');

    window.onscroll = () =>{
      if (document.body.scrollTop > 40 || document.documentElement.scrollTop > 40) {
        btn.className = 'show';
      } else {
        btn.className = '';
      }
    };
    
    btn.addEventListener('click', (e) =>{
      e.preventDefault();
      window.scrollTo({top: 0, behavior: 'smooth'});
    })
  }
}