// Global Variables
let currentSection = "general";
let disasterIndex = 0;
let readDisasters = [];
let formTimer = null;
let lastRequest = null;

// Contact information
const quickContacts = [
    { label: "To report an emergency", number: "911" },
    { label: "Non-emergency line (placeholder)", number: "(123) 456-7890" },
    { label: "Emergency Management office (placeholder)", number: "(123) 456-7890" }
];

// Information about emergencies
const disasters = [
    {
        name: "Earthquake",
        category: "Natural",
        summary: "Oregon sits near the Cascadia fault, so strong shaking is possible without warning.",
        steps: ["Drop, cover, and hold on.", "Stay away from windows and heavy furniture.", "After shaking stops, check for injuries and gas leaks."]
    },
    {
        name: "Wildfire",
        category: "Natural",
        summary: "Dry summers raise the chance of fast-moving fires and heavy smoke.",
        steps: ["Know your evacuation routes.", "Keep a go bag by the door.", "Leave early if told to evacuate."]
    },
    {
        name: "Flood",
        category: "Natural",
        summary: "Heavy winter rain can raise rivers and creeks and close roads.",
        steps: ["Move to higher ground.", "Never walk or drive through floodwater.", "Turn off utilities if it is safe to do so."]
    },
    {
        name: "Winter Storm",
        category: "Natural",
        summary: "Ice and snow can cause power outages and make travel dangerous.",
        steps: ["Stay indoors and keep warm layers on.", "Keep extra blankets, food, and water.", "Never run a generator indoors."]
    },
    {
        name: "Extreme Heat",
        category: "Natural",
        summary: "Long hot spells are dangerous for children, older adults, and pets.",
        steps: ["Drink water often, even if you are not thirsty.", "Stay in a cool place during the hottest hours.", "Check on neighbors who live alone."]
    },
    {
        name: "Hazardous Materials Spill",
        category: "Man-made",
        summary: "A spill from a truck, train, or business can release harmful chemicals into the air or water.",
        steps: ["Move away and stay upwind.", "Shelter inside and close windows if told to.", "Call 911 and follow official instructions."]
    },
    {
        name: "Gas Leak or Explosion",
        category: "Man-made",
        summary: "A damaged gas line can cause fires, explosions, or dangerous fumes.",
        steps: ["Leave right away if you smell gas.", "Do not use light switches or phones inside.", "Call 911 from a safe distance."]
    },
    {
        name: "Infrastructure Failure",
        category: "Man-made",
        summary: "A failure of the power, water, or communication systems can last for days.",
        steps: ["Keep a supply of water and food.", "Keep phones and power banks charged.", "Learn where your local aid or warming center is."]
    }
];

// Random safety tips
const safetyTips = [
    "Keep a flashlight where you can reach it in the dark.",
    "Practice your escape route with everyone in the house.",
    "Check the batteries in your smoke alarm twice a year.",
    "Save emergency numbers in your phone and on paper.",
    "Keep your gas tank at least half full during storm season.",
    "Store a few days of any medicine you need.",
    "Pick a meeting spot outside your neighborhood."
];

// Checklist areas
const checklistAreas = [
    { panelId: "checklist-panel", progressId: "progress-text" }
];

// One object per sidebar section
const sections = [
    {
        id: "general",
        button: "btn-general",
        title: "General Preparation Plans",
        intro: "This page will have general emergency preparedness knowledge for Philomath households, such as:",
        items: [
            "How to put together a basic emergency kit",
            "How to make a household emergency plan",
            "Where to find local alerts and warnings",
            "What to do in the first 72 hours after an emergency"
        ],
        panel: ""
    },
    {
        id: "types",
        button: "btn-contacts",
        title: "Types of Emergencies",
        intro: "Short pages on natural and man-made disasters. Use Next and Previous to change pages, and check off each one you have read.",
        items: [],
        panel: "types-panel"
    },
    {
        id: "lowcost",
        button: "btn-lowcost",
        title: "Low Cost Preparedness",
        intro: "You can get ready without spending much. Check off what you already have.",
        items: [],
        panel: "checklist-panel"
    },
    {
        id: "info",
        button: "btn-info",
        title: "Request More Information",
        intro: "Send a question to the emergency management office (mock form, nothing is sent).",
        items: [],
        panel: "form-panel"
    }
];

// DOM Elements
const searchInput = document.getElementById("search-input");
const noResults = document.getElementById("no-results");
const sectionTitle = document.getElementById("section-title");
const sectionIntro = document.getElementById("section-intro");
const sectionList = document.getElementById("section-list");
const contactList = document.getElementById("contact-list");
const typeFilter = document.getElementById("type-filter");
const disasterCategory = document.getElementById("disaster-category");
const disasterName = document.getElementById("disaster-name");
const disasterSummary = document.getElementById("disaster-summary");
const disasterSteps = document.getElementById("disaster-steps");
const readCheck = document.getElementById("read-check");
const prevButton = document.getElementById("prev-btn");
const nextButton = document.getElementById("next-btn");
const pageIndicator = document.getElementById("page-indicator");
const readProgress = document.getElementById("read-progress");
const tipText = document.getElementById("tip-text");
const formMessage = document.getElementById("form-message");
const requestJson = document.getElementById("request-json");

// Finds a section object by its id
function getSectionById(id) {
    return sections.find(function (section) {
        return section.id === id;
    });
}

// Returns the disasters that match the dropdown choice
function getFilteredDisasters() {
    const category = typeFilter.value;
    if (category === "All") {
        return disasters;
    }
    return disasters.filter(function (disaster) {
        return disaster.category === category;
    });
}

// Returns the names of the disasters that have not been read yet
function getUnreadNames() {
    return disasters
        .map(function (disaster) {
            return disaster.name;
        })
        .filter(function (name) {
            return !readDisasters.includes(name);
        });
}

// Counts how many checklist boxes are checked inside one panel
function countChecked(panelId) {
    const boxes = document.querySelectorAll("#" + panelId + " .check-item");
    let count = 0;
    for (let i = 0; i < boxes.length; i++) {
        if (boxes[i].checked) {
            count++;
        }
    }
    return count;
}

// Returns a random safety tip from the tips array
function getRandomTip() {
    const index = Math.floor(Math.random() * safetyTips.length);
    return safetyTips[index];
}

// Checks the request form values and returns a list of error messages
function validateRequestForm(name, household, message) {
    const errors = [];
    const householdNumber = Number(household);

    if (name === "") {
        errors.push("Please enter your name.");
    }
    if (household === "" || isNaN(householdNumber) || householdNumber < 1) {
        errors.push("Household size must be a number of 1 or more.");
    }
    if (message.length < 10) {
        errors.push("Please write a message of at least 10 characters.");
    }
    return errors;
}

// Functions that do not return a value

// Removes everything inside an element using a while loop
function clearElement(element) {
    while (element.firstChild) {
        element.removeChild(element.firstChild);
    }
}

// Fills the contact list in the right column from the quickContacts array
function loadQuickContacts() {
    quickContacts.forEach(function (contact) {
        const item = document.createElement("li");
        const number = document.createElement("strong");
        number.textContent = contact.number;
        item.appendChild(number);
        item.appendChild(document.createTextNode(contact.label));
        contactList.appendChild(item);
    });
}

// Highlights the sidebar button for the current section
function updateSidebar() {
    sections.forEach(function (section) {
        const button = document.getElementById(section.button);
        button.classList.toggle("active", section.id === currentSection);
    });
}

// Shows the chosen section in the main content area
function showSection(id) {
    try {
        const section = getSectionById(id);
        if (!section) {
            throw new Error("Section not found: " + id);
        }
        currentSection = id;

        sectionTitle.textContent = section.title;
        sectionIntro.textContent = section.intro;

        clearElement(sectionList);
        for (let i = 0; i < section.items.length; i++) {
            const item = document.createElement("li");
            item.textContent = section.items[i];
            sectionList.appendChild(item);
        }

        const panels = document.querySelectorAll(".panel");
        panels.forEach(function (panel) {
            panel.classList.add("hidden");
        });
        if (section.panel !== "") {
            document.querySelector("#" + section.panel).classList.remove("hidden");
        }

        updateSidebar();
    } catch (error) {
        sectionTitle.textContent = "Something went wrong";
        sectionIntro.textContent = error.message;
    }
}

// Hides sidebar buttons that do not match the search term
function searchSections() {
    const term = searchInput.value.trim().toLowerCase();
    let matches = 0;

    sections.forEach(function (section) {
        const button = document.getElementById(section.button);
        if (section.title.toLowerCase().includes(term)) {
            button.classList.remove("hidden");
            matches++;
        } else {
            button.classList.add("hidden");
        }
    });

    noResults.classList.toggle("hidden", matches > 0);
}

// Shows the current page
function showDisaster() {
    const list = getFilteredDisasters();
    const disaster = list[disasterIndex];

    clearElement(disasterSteps);

    disasterName.textContent = disaster.name;
    disasterSummary.textContent = disaster.summary;
    disasterCategory.textContent = disaster.category;
    if (disaster.category === "Natural") {
        disasterCategory.className = "badge badge-natural";
    } else {
        disasterCategory.className = "badge badge-manmade";
    }

    disaster.steps.forEach(function (step) {
        const item = document.createElement("li");
        item.textContent = step;
        disasterSteps.appendChild(item);
    });

    readCheck.checked = readDisasters.includes(disaster.name);
    pageIndicator.textContent = "Page " + (disasterIndex + 1) + " of " + list.length;
    prevButton.disabled = disasterIndex === 0;
    nextButton.disabled = disasterIndex === list.length - 1;

    updateReadProgress();
}

// Moves to the next or previous page
function changeDisaster(direction) {
    const list = getFilteredDisasters();
    const newIndex = disasterIndex + direction;

    if (newIndex >= 0 && newIndex < list.length) {
        disasterIndex = newIndex;
        showDisaster();
    }
}

// Goes back to page 1 when the dropdown choice changes
function filterDisasters() {
    disasterIndex = 0;
    showDisaster();
}

// Adds or removes the current disaster from the list
function toggleDisasterRead() {
    const list = getFilteredDisasters();
    const name = list[disasterIndex].name;
    const position = readDisasters.indexOf(name);

    if (readCheck.checked && position === -1) {
        readDisasters.push(name);
    } else if (!readCheck.checked && position !== -1) {
        readDisasters.splice(position, 1);
    }
    updateReadProgress();
}

// Updates progress under the disaster pages
function updateReadProgress() {
    const unread = getUnreadNames();
    let text = "Read " + readDisasters.length + " of " + disasters.length + " topics.";

    if (unread.length === 0) {
        text += " All topics read!";
    } else {
        text += " Still to read: " + unread.join(", ");
    }
    readProgress.textContent = text;
}

// Updates the progress text for one checklist area
function updateProgress(area) {
    const total = document.querySelectorAll("#" + area.panelId + " .check-item").length;
    const progress = document.getElementById(area.progressId);
    progress.textContent = countChecked(area.panelId) + " of " + total + " items ready";
}

// Adds change listeners to every checklist and shows the starting progress
function setUpChecklists() {
    checklistAreas.forEach(function (area) {
        const boxes = document.querySelectorAll("#" + area.panelId + " .check-item");
        boxes.forEach(function (box) {
            box.addEventListener("change", function () {
                updateProgress(area);
            });
        });
        updateProgress(area);
    });
}

// Shows a random safety tip
function showRandomTip() {
    tipText.textContent = getRandomTip();
}

// Hides the form message and JSON summary
function hideFormMessage() {
    formMessage.textContent = "";
    requestJson.classList.add("hidden");
}

// Validates the request form
function submitRequest() {
    const name = document.getElementById("req-name").value.trim();
    const household = document.getElementById("req-household").value.trim();
    const topic = document.getElementById("req-topic").value;
    const message = document.getElementById("req-message").value.trim();

    const errors = validateRequestForm(name, household, message);

    // Cancels any earlier timer
    clearTimeout(formTimer);

    if (errors.length > 0) {
        formMessage.textContent = errors.join(" ");
        formMessage.className = "error";
        requestJson.classList.add("hidden");
    } else {
        lastRequest = { name: name, household: Number(household), topic: topic, message: message };

        formMessage.textContent = "Thanks, " + name + "! Your request was received (mock site: nothing was sent).";
        formMessage.className = "success";

        // Show the request as JSON text
        requestJson.textContent = JSON.stringify(lastRequest, null, 2);
        requestJson.classList.remove("hidden");

        document.getElementById("req-name").value = "";
        document.getElementById("req-household").value = "";
        document.getElementById("req-message").value = "";

        // Hide the success message after 8 seconds
        formTimer = setTimeout(hideFormMessage, 8000);
    }
}

// Event listeners
searchInput.addEventListener("input", searchSections);
readCheck.addEventListener("change", toggleDisasterRead);

// Initialize page
loadQuickContacts();
setUpChecklists();
showDisaster();
showRandomTip();
showSection(currentSection);

// Change the safety tip every 15 seconds
setInterval(showRandomTip, 15000);