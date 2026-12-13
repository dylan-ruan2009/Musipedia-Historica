const hisc = document.getElementById('hcontext');
const vid = document.getElementById('vid');
const img = document.getElementById('img');
const lyr = document.getElementById('lanalysis');
const slider = document.getElementById('slider');
const inf = document.getElementById('infotitle');

let locationPins = [];
let locationData = {};

const dateRange = document.getElementById("dateRange");

function panToPin(pin) {
    const map = document.getElementById("map");
    const pinRect = pin.getBoundingClientRect();
    const pinX = pinRect.left + pinRect.width / 2;
    const pinY = pinRect.top + pinRect.height / 2;
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    const moveX = centerX - pinX;
    const moveY = centerY - pinY;
    const currentTransform = getComputedStyle(map).transform;
    const matrix = new DOMMatrix(currentTransform);
    const currentX = matrix.e;
    const currentY = matrix.f;
    const scaleX = matrix.a;
    const scaleY = matrix.d;
    map.classList.remove("zoom-animation");
    map.style.transform = `translate(${currentX}px, ${currentY}px) scale(${scaleX}, ${scaleY})`;
    requestAnimationFrame(() => {
        map.style.transform = `translate(${currentX + moveX}px, ${currentY + moveY}px) scale(${scaleX}, ${scaleY})`;
    });
}

slider.addEventListener("input", () => {
    currentYear = Number(slider.value);

    if (currentYear === 2000) {
        dateRange.textContent = "2000s";
    } else {
        dateRange.textContent = `${currentYear} - ${currentYear + 50} A.D`;
    }

    document.dispatchEvent(
        new CustomEvent("timelinechanged", {
            detail: {
                year: currentYear,
                locations: locationData
            }
        })
    );
});

fetch("locs.json")
.then(response=>response.json())
.then(locations=>{
    locationData = locations;
    Object.entries(locations).forEach(([locationID,data])=>{
        const pin = document.getElementById(data.pin);
        locationPins.push(pin);
        pin.addEventListener("click", () => {
            panToPin(pin);
            locationPins.forEach(locationPin => {
                if (!locationPin) return;
                locationPin.classList.remove("fadeOut-animation");
                void locationPin.offsetWidth;
                locationPin.classList.add("fadeOut-animation");
            });
            setTimeout(() => {
                openLocation(data);
            }, 200);
        });
    });
    document.dispatchEvent(
        new CustomEvent("timelinechanged", {
            detail: {
                year: currentYear,
                locations: locationData
            }
        })
    );
});

document.addEventListener("regionzoomed", (e) => {
    Object.values(locationData).forEach(location => {
        const pin = document.getElementById(location.pin);
        if (!pin) {
            return;
        }
        if (location.region !== e.detail.reg) {
            pin.style.display = "none";
            return;
        }
        let correctTime;
        if (currentYear === 2000) {
            correctTime = location.year >= 2000;
        }
        else {
            correctTime = location.year >= currentYear && location.year < currentYear + 50;

        }
        if (correctTime) {
            pin.style.display = "flex";
            pin.classList.remove("fadeOut-animation");
            pin.classList.remove("stretch-animation");
            void pin.offsetWidth;
            pin.classList.add("stretch-animation");
        }
        else {
            pin.style.display = "none";
            pin.classList.remove("stretch-animation");
        }
    });
});

function openLocation(location){

    hisc.innerText = location.history;
    img.src = location.image;
    vid.src = location.video;
    inf.innerText = location.infotitle;
    inf.style.fontSize = location.infotitlesize;
    lyr.querySelector(".a").innerText = location.lyrics.a;
    lyr.querySelector(".b").innerText = location.lyrics.b;
    lyr.querySelector(".c").innerText = location.lyrics.c;
    lyr.querySelector(".d").innerText = location.lyrics.d;
    lyr.querySelector(".tooltip-text").innerText = location.tooltip;

    inf.style.display = "block";
    img.style.display = "block";
    vid.style.display = "block";
    hisc.style.display = "block";
    lyr.style.display = "block";
    
    inf.classList.remove("open-animationx")
    lyr.classList.remove("open-animationy");
    hisc.classList.remove("open-animationy");
    vid.classList.remove("open-animationx");
    img.classList.remove("open-animationx");

    void inf.offsetWidth;
    void lyr.offsetWidth;
    void hisc.offsetWidth;
    void vid.offsetWidth;
    void img.offsetWidth;

    inf.classList.add("open-animationx");
    lyr.classList.add("open-animationy");
    hisc.classList.add("open-animationy");
    vid.classList.add("open-animationx");
    img.classList.add("open-animationx");


}
