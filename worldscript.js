var zoomlevel = 'globe';
let regionPins = [];
let currentYear = 1500;
let locs;
let regionsData = {};
const timeline = document.getElementById('timeline');
const dates = document.getElementById('dates');
const backbutton = document.getElementById('goback');

var region = {
    xpos: '0',
    ypos: '0'
}

function zoom(pin) {
    pin.classList.add("fadeOut-animation");
    pin.style.display = "none";
    const element = document.getElementById('map'); 
    const { xpos, ypos } = region;
    zoomlevel = 'regional'
    element.style.transformOrigin = `${xpos}% ${100 - ypos}%`;
    element.classList.remove("zoomout-animation");
    element.classList.remove("zoom-animation");
    void element.offsetWidth;
    element.classList.add("zoom-animation");
    zoomlevel = "regional";
}

fetch("regs.json")
.then(response => response.json())
.then(regions => {
    regionsData = regions;
    Object.entries(regions).forEach(
        ([regionName, data]) => {
        const pin = document.getElementById(data.pin);
        if (!pin) {
            console.error(
                "Missing regional pin:",
                data.pin
            );
            return;
        }
        regionPins.push(pin);
        pin.addEventListener("click", () => {
            regionPins.forEach(regionPin => {
            if (!regionPin) return;
                regionPin.classList.remove("fadeOut-animation");
                void regionPin.offsetWidth;
                regionPin.classList.add("fadeOut-animation");
            });
            region.xpos = data.zoom.x;
            region.ypos = data.zoom.y;
            const map = document.getElementById("map");
            const zoomFinished = (e) => {
                if (e.animationName !== "region-zoom") {
                    return;
                }
                backbutton.style.display = "block";
                document.dispatchEvent(
                    new CustomEvent("regionzoomed", {
                        detail: {
                            reg: regionName
                        }
                    })
                );
            };
            map.addEventListener(
                "animationend",
                zoomFinished,
                { once: true }
            );
            zoom(pin);
            timeline.style.display = "none";
            slider.style.display = "none";
            dates.style.display = "none";

        });
    });
    updateRegionPins();
})

document.addEventListener("timelinechanged", (e) => {
    currentYear = e.detail.year;
    locationData = e.detail.locations;
    updateRegionPins();
});

function updateRegionPins() {
    if (Object.keys(regionsData).length === 0) {
        return;
    }
    Object.entries(regionsData).forEach(
        ([regionName, data]) => {
        const pin = document.getElementById(data.pin);
        if (!pin) {
            return;
        }
        const matchingLocations =
            Object.values(locationData).filter(
                location => {
                if (location.region !== regionName) {
                    return false;
                }
                if (currentYear === 2000) {
                    return location.year >= 2000;
                }
                return (
                    location.year >= currentYear &&
                    location.year < currentYear + 50
                );
            });
        const count = matchingLocations.length;
        const number = pin.querySelector(".pin-circle");
        if (count === 0) {
            pin.style.display = "none";
        }
        else {
            pin.classList.remove("fadeOut-animation");
            pin.classList.remove("stretch-animation");
            pin.style.display = "flex";
            if (number) {
                number.textContent = count;
            }
        }
    });
}

backbutton.addEventListener( "click", () => {
    if (zoomlevel !== "regional") {
        return;
    }
    backbutton.style.display = "none";
    vid.src = vid.src;
    const map = document.getElementById("map");
    const informationElements = [
        document.getElementById("img"),
        document.getElementById("vid"),
        document.getElementById("lanalysis"),
        document.getElementById("hcontext"),
        document.getElementById("infotitle")
    ];
    informationElements.forEach(element => {
        if (!element) return;
        element.style.transition = "opacity 0.5s ease";
        element.style.opacity = "0";
    });

    Object.values(locationData).forEach(
        location => {
        const pin = document.getElementById(location.pin);
        if (!pin) {
            return;
        }
        pin.style.display = "none";
        pin.classList.remove("stretch-animation");
        pin.classList.remove("fadeOut-animation");
    });
    map.classList.remove("zoom-animation");
    map.classList.remove("zoomout-animation");
    map.style.transform = "";
    void map.offsetWidth;
    const zoomOutFinished = (e) => {
        informationElements.forEach(element => {
            if (element) {
                element.style.display = "none";
                element.style.opacity = "1";
            }
        });
        if (e.animationName !== "region-zoomout") {
            return;
        }
        updateRegionPins();
        Object.entries(regionsData).forEach(
            ([regionName, data]) => {
            const pin = document.getElementById(data.pin);
            if (!pin) {
                return;
            }
            const matchingLocations =
                Object.values(locationData).filter(
                    location => {
                    if (
                        location.region !==
                        regionName
                    ) {
                        return false;
                    }
                    if (currentYear === 2000) {
                        return location.year >= 2000;
                    }
                    return (
                        location.year >= currentYear &&
                        location.year <
                        currentYear + 50
                    );
                });
            if (matchingLocations.length > 0) {
                pin.classList.remove(
                    "fadeOut-animation"
                );
                pin.classList.remove(
                    "stretch-animation"
                );
                pin.style.display = "flex";
                if (pin.querySelector(".pin-circle")) {
                    pin.querySelector(".pin-circle").textContent = matchingLocations.length;
                }
                void pin.offsetWidth;
                pin.classList.add("stretch-animation");
            }
        });
        slider.style.display = "block";
        timeline.style.display = "block";
        dates.style.display = "flex";
        slider.classList.remove("fadeOutUI-animation");
        map.style.transform = "scale(1) translate(0px, 0px)";
        map.classList.remove("zoomout-animation");
        map.style.transformOrigin = "0% 0%";
        map.style.setProperty("--pan-x", "0px");
        map.style.setProperty("--pan-y", "0px");
        zoomlevel = "globe";
    };
    map.addEventListener(
        "animationend",
        zoomOutFinished,
        { once: true }
    );
    map.classList.add("zoomout-animation");
});
