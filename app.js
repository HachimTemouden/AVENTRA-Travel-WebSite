
// AVENTRA - JavaScript

// MENU
document.getElementById("menuToggle").onclick = function () {
    document.getElementById("mainNav").classList.toggle("open");
};

// VARIABLES
let globe, marker, routeLine, destinationMarker, planeMarker;
let currentPlace = "Earth", is2D = false;

// AIRPORTS
const airports = [
    ["CMN","Casablanca","Morocco",-7.5898,33.3675,"2,500 MAD","Paris","France",2.5479,49.0097],
    ["RAK","Marrakech","Morocco",-8.0363,31.6069,"1,800 MAD","London","United Kingdom",-0.4543,51.4700],
    ["CDG","Paris","France",2.5479,49.0097,"2,900 MAD","Marrakech","Morocco",-8.0363,31.6069],
    ["LHR","London","United Kingdom",-0.4543,51.4700,"3,200 MAD","Casablanca","Morocco",-7.5898,33.3675],
    ["JFK","New York","USA",-73.7781,40.6413,"5,500 MAD","Paris","France",2.5479,49.0097],
    ["DXB","Dubai","UAE",55.3644,25.2532,"3,000 MAD","Casablanca","Morocco",-7.5898,33.3675],
    ["HND","Tokyo","Japan",139.7798,35.5494,"7,000 MAD","Paris","France",2.5479,49.0097],
    ["IST","Istanbul","Turkey",28.7519,41.2753,"2,700 MAD","Marrakech","Morocco",-8.0363,31.6069],
    ["SIN","Singapore","Singapore",103.9915,1.3644,"6,200 MAD","Tokyo","Japan",139.7798,35.5494],
    ["DOH","Doha","Qatar",51.6138,25.2731,"3,400 MAD","London","UK",-0.4543,51.4700],
    ["MAD","Madrid","Spain",-3.5676,40.4983,"2,200 MAD","Casablanca","Morocco",-7.5898,33.3675],
    ["CPT","Cape Town","South Africa",18.6021,-33.9715,"6,500 MAD","Marrakech","Morocco",-8.0363,31.6069]
];

// ADD AIRPORTS
function addAirports() {
    airports.forEach(function (a, i) {
        globe.entities.add({
            position: Cesium.Cartesian3.fromDegrees(a[3], a[4]),
            point: {
                pixelSize: 8,
                color: Cesium.Color.GOLD,
                outlineColor: Cesium.Color.WHITE,
                outlineWidth: 2
            },
            label: {
                text: "✈ " + a[0] + "\n" + a[1] + "\n" + a[5],
                font: "13px sans-serif",
                fillColor: Cesium.Color.GOLD,
                outlineColor: Cesium.Color.BLACK,
                outlineWidth: 3,
                style: Cesium.LabelStyle.FILL_AND_OUTLINE,
                showBackground: true,
                backgroundColor: Cesium.Color.BLACK.withAlpha(0.75),
                pixelOffset: new Cesium.Cartesian2(0, -35),
                disableDepthTestDistance: Number.POSITIVE_INFINITY
            },
            properties: { airportIndex: i }
        });
    });
}

// DISTANCE
function calculateDistance(lat1, lon1, lat2, lon2) {
    const r = Math.PI / 180;
    const a = Math.sin((lat2-lat1)*r/2)**2 +
        Math.cos(lat1*r)*Math.cos(lat2*r)*Math.sin((lon2-lon1)*r/2)**2;
    return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
}

// SHOW FLIGHT
function showFlight(a) {
    let distance = calculateDistance(a[4], a[3], a[9], a[8]);
    let hours = Math.round((distance / 800 + 0.5) * 2) / 2;
    let h = Math.floor(hours), m = Math.round((hours-h)*60);

    [routeLine, destinationMarker, planeMarker].forEach(function (item) {
        if (item) globe.entities.remove(item);
    });

    routeLine = globe.entities.add({
        polyline: {
            positions: Cesium.Cartesian3.fromDegreesArray([a[3],a[4],a[8],a[9]]),
            width: 3,
            material: Cesium.Color.GOLD,
            arcType: Cesium.ArcType.GEODESIC
        }
    });

    destinationMarker = globe.entities.add({
        position: Cesium.Cartesian3.fromDegrees(a[8],a[9]),
        point: { pixelSize: 12, color: Cesium.Color.WHITE },
        label: { text: a[6], fillColor: Cesium.Color.GOLD, showBackground: true }
    });

    planeMarker = globe.entities.add({
        position: Cesium.Cartesian3.fromDegrees((a[3]+a[8])/2,(a[4]+a[9])/2,300000),
        label: { text: "✈", font: "25px sans-serif", fillColor: Cesium.Color.GOLD }
    });

    let sphere = Cesium.BoundingSphere.fromPoints([
        Cesium.Cartesian3.fromDegrees(a[3],a[4]),
        Cesium.Cartesian3.fromDegrees(a[8],a[9])
    ]);
    globe.camera.flyToBoundingSphere(sphere,{duration:2});

    document.getElementById("routeInfo").innerHTML =
        "<h3>"+a[1]+" → "+a[6]+"</h3>" +
        "<p>Country: "+a[7]+"</p>" +
        "<p>Airport: "+a[0]+"</p>" +
        "<p>Distance: "+distance.toLocaleString()+" km</p>" +
        "<p>Flight Time: "+h+"h "+m+"min</p>" +
        "<p>Price: "+a[5]+"</p>";

    document.getElementById("selectedName").textContent = a[1]+" → "+a[6];
    currentPlace = a[1];
}

// START GLOBE
function startGlobe() {
    let loading = document.getElementById("mapLoading");

    if (typeof Cesium == "undefined") {
        loading.textContent = "Please check your internet connection.";
        return;
    }

    globe = new Cesium.Viewer("cesiumContainer", {
        animation:false, timeline:false, geocoder:false,
        homeButton:false, sceneModePicker:false,
        navigationHelpButton:false, baseLayerPicker:false,
        fullscreenButton:false, infoBox:false,
        selectionIndicator:false
    });

    globe.camera.setView({
        destination: Cesium.Cartesian3.fromDegrees(-15,25,19000000)
    });

    addAirports();

    let handler = new Cesium.ScreenSpaceEventHandler(globe.scene.canvas);
    handler.setInputAction(function (click) {
        let picked = globe.scene.pick(click.position);
        if (Cesium.defined(picked) && picked.id && picked.id.properties &&
            picked.id.properties.airportIndex) {
            showFlight(airports[picked.id.properties.airportIndex.getValue()]);
        }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    Cesium.ArcGisMapServerImageryProvider.fromUrl(
        "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer"
    ).then(function (provider) {
        globe.imageryLayers.removeAll();
        globe.imageryLayers.addImageryProvider(provider);
        loading.style.display = "none";
    }).catch(function () {
        loading.textContent = "Satellite map unavailable.";
    });
}

startGlobe();

// MAP CONTROLS
document.getElementById("mapMode").onclick = function () {
    if (is2D) {
        globe.scene.morphTo3D(1.5);
        this.textContent = "Switch to 2D";
    } else {
        globe.scene.morphTo2D(1.5);
        this.textContent = "Switch to 3D";
    }
    is2D = !is2D;
};

document.getElementById("zoomIn").onclick = function () {
    globe.camera.zoomIn(500000);
};
document.getElementById("zoomOut").onclick = function () {
    globe.camera.zoomOut(500000);
};

document.getElementById("resetGlobe").onclick = function () {
    [routeLine,destinationMarker,planeMarker,marker].forEach(function (item) {
        if (item) globe.entities.remove(item);
    });
    routeLine = destinationMarker = planeMarker = marker = null;
    document.getElementById("routeInfo").innerHTML = "";
    document.getElementById("selectedName").textContent = "Earth";
    currentPlace = "Earth";
    if (is2D) {
        globe.scene.morphTo3D(1.5);
        is2D = false;
        document.getElementById("mapMode").textContent = "Switch to 2D";
    }
    globe.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(-15,25,19000000),
        duration:2
    });
};

// SEARCH PLACE
function searchPlace(place) {
    if (!place.trim()) return alert("Please enter a place.");

    fetch("https://nominatim.openstreetmap.org/search?format=json&q="+encodeURIComponent(place))
    .then(r => r.json())
    .then(data => {
        if (!data.length) return alert("Place not found.");
        flyToPlace(data[0].display_name.split(",")[0],Number(data[0].lon),Number(data[0].lat));
    })
    .catch(() => alert("Search failed. Check your internet."));
}

function flyToPlace(name, lon, lat) {
    currentPlace = name;
    document.getElementById("selectedName").textContent = name;
    if (!globe) return;

    globe.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(lon,lat,550000),
        duration:2
    });

    if (marker) globe.entities.remove(marker);
    marker = globe.entities.add({
        position: Cesium.Cartesian3.fromDegrees(lon,lat),
        point: { pixelSize:12, color:Cesium.Color.GOLD }
    });
}

document.getElementById("mapSearch").onclick = function () {
    searchPlace(document.getElementById("mapQuery").value);
};
document.getElementById("mapQuery").onkeydown = function (e) {
    if (e.key == "Enter") searchPlace(this.value);
};

// PLACE SUGGESTIONS
const placeInputs = ["mapQuery","planDestination","flightFrom","flightTo","hotelCity"];
const placeOptions = document.getElementById("placeOptions");
let searchTimer;

placeInputs.forEach(function (id) {
    let input = document.getElementById(id);
    input.oninput = function () {
        clearTimeout(searchTimer);
        let value = this.value.trim();
        if (value.length < 2) {
            placeOptions.innerHTML = "";
            return;
        }
        searchTimer = setTimeout(function () {
            fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(value)+"&count=100&language=en&format=json")
            .then(r => r.json())
            .then(data => {
                placeOptions.innerHTML = "";
                if (!data.results) return;
                data.results.sort((a,b) => a.name.localeCompare(b.name));
                data.results.forEach(function (p) {
                    let option = document.createElement("option");
                    option.value = p.name + (p.admin1 ? ", "+p.admin1 : "") + (p.country ? ", "+p.country : "");
                    placeOptions.appendChild(option);
                });
            });
        },500);
    };
});

// DESTINATIONS
const destinations = [
    ["Marrakech",-7.9811,31.6295],
    ["Paris",2.3522,48.8566],
    ["Tokyo",139.6917,35.6895],
    ["Bali",115.1889,-8.4095]
];

document.querySelectorAll("[data-place]").forEach(function (button) {
    button.onclick = function () {
        let place = destinations.find(d => d[0] == button.dataset.place);
        if (place) {
            document.getElementById("explore").scrollIntoView({behavior:"smooth"});
            flyToPlace(place[0],place[1],place[2]);
        }
    };
});

// STREET VIEW
document.getElementById("streetView").onclick = function () {
    window.open("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(currentPlace),"_blank");
};

// SAVED TRIPS
function getTrips() {
    return JSON.parse(localStorage.getItem("aventraTrips") || "[]");
}

function displayTrips() {
    let trips = getTrips(), list = document.getElementById("tripList");
    document.getElementById("tripCount").textContent = trips.length+" saved trips";
    list.innerHTML = "";

    if (!trips.length) {
        list.textContent = "Your saved journeys will appear here.";
        return;
    }

    trips.forEach(function (trip,index) {
        let item = document.createElement("div");
        item.className = "trip-item";
        item.innerHTML = "<div><strong>"+trip.destination+"</strong><br><small>"+
            trip.date+" - "+trip.travelers+" travelers - "+trip.style+"</small></div>";

        let remove = document.createElement("button");
        remove.textContent = "Remove";
        remove.className = "remove-trip";
        remove.onclick = function () {
            let saved = getTrips();
            saved.splice(index,1);
            localStorage.setItem("aventraTrips",JSON.stringify(saved));
            displayTrips();
        };
        item.appendChild(remove);
        list.appendChild(item);
    });
}

document.getElementById("plannerForm").onsubmit = function (e) {
    e.preventDefault();
    let trip = {
        destination:document.getElementById("planDestination").value,
        date:document.getElementById("planDate").value,
        travelers:document.getElementById("planTravelers").value,
        style:document.getElementById("planStyle").value
    };
    let trips = getTrips();
    trips.push(trip);
    localStorage.setItem("aventraTrips",JSON.stringify(trips));
    document.getElementById("plannerMessage").textContent = "Your trip has been saved successfully.";
    this.reset();
    displayTrips();
};

displayTrips();

// FLIGHTS
document.getElementById("flightForm").onsubmit = function (e) {
    e.preventDefault();
    let from = document.getElementById("flightFrom").value.trim();
    let to = document.getElementById("flightTo").value.trim();
    let date = document.getElementById("flightDate").value;
    if (!from || !to || !date) return alert("Please complete all flight details.");
    window.open("https://www.google.com/travel/flights?q="+encodeURIComponent("Flights from "+from+" to "+to+" on "+date),"_blank");
};

// HOTELS
document.getElementById("hotelForm").onsubmit = function (e) {
    e.preventDefault();
    let city = document.getElementById("hotelCity").value.trim();
    let checkin = document.getElementById("hotelCheckin").value;
    let checkout = document.getElementById("hotelCheckout").value;
    let guests = document.getElementById("hotelGuests").value;
    if (!city || !checkin || !checkout) return alert("Please complete all hotel details.");
    if (checkout <= checkin) return alert("Check-out date must be after check-in date.");
    window.open("https://www.booking.com/searchresults.html?ss="+encodeURIComponent(city)+"&checkin="+checkin+"&checkout="+checkout+"&group_adults="+guests,"_blank");
};

// CONTACT
document.getElementById("contactForm").onsubmit = function (e) {
    e.preventDefault();
    document.getElementById("contactStatus").textContent =
        "Thank you! To contact AVENTRA, please use our official contact details.";
    this.reset();
};

// VACATION LOCATIONS

const vacationLocations = [
    ["Maldives",73.5093,4.1755],
    ["Bali",115.1889,-8.4095],
    ["Swiss Alps",7.8632,46.6863],
    ["Norway",5.3221,60.3913],
    ["Santorini",25.4615,36.3932],
    ["Venice",12.3155,45.4408],
    ["Marrakech",-7.9811,31.6295],
    ["Istanbul",28.9784,41.0082]
];

document.querySelectorAll("[data-vacation-place]").forEach(function (button) {
    button.onclick = function () {

        let place = vacationLocations.find(function (location) {
            return location[0] == button.dataset.vacationPlace;
        });

        if (place) {
            document.getElementById("explore").scrollIntoView({
                behavior: "smooth"
            });

            flyToPlace(place[0],place[1],place[2]);
        }
    };
});
