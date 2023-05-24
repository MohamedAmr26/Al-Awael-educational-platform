let Holder = document.createElement("div");
Holder.style.zIndex = 500000;
Holder.className = "LoadingHolder fixed flex justify-center items-center w-full h-full bg-white overflow-hidden top-0 right-0";
document.querySelector("body").appendChild(Holder);

for(let i = 0; i < 15; i++){    
    let parentEl = document.createElement("div");
    parentEl.classList.add("strand");
    parentEl.innerHTML = `
      <div class="top" style="animation-delay:${i * -0.2}s"></div>
      <div class="bottom" style="animation-delay:${-1.5 - (i * 0.2)}s"></div>
    `
    Holder.appendChild(parentEl);
}
