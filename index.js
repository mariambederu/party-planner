
const BASE = "https://fsa-crud-2aa9294fe819.herokuapp.com/api";
const COHORT = "/2109-CPU-RM-WEB-PT";  // Make sure to change this!
const API = BASE + COHORT;

// Global state
//let declares variables whose values can be reassigned later as the user interacts with the app.
// === State ===
let parties = [];
let selectedParty;
let rsvps = [];
let guests = [];

//update all parties
async function getParties() { //asynchronous function to pause and wait for network requests without freezing the webpage.
  // *try and catch* block to handle errors that may occur during the fetch operation.
    try { 
        //If anything inside try fails (like a lost internet connection or a broken server),
    const response = await fetch(API + "/events"); 
    //Sends a GET request to the events endpoint of a base API URL and waits for the server to reply.
    const result = await response.json(); 
    //Reads the raw response from the server and parses it from JSON text into a usable JavaScript object.
    parties = result.data; 
    //Takes the array of events nested inside the data property of the response and stores it in the global **parties state variable**.
    render(); 
    //Calls a separate UI function to redraw the webpage so the newly fetched parties appear on screen.
  } catch (error) {
    //the code jumps to catch and logs the error (console.error(e)) instead of crashing the app.
    console.error("Error fetching parties:", error);
  }
}

//update single party

async function getParty(id) { //• asynchronous function takes party's id as a parameter.
  try {
    const response = await fetch(API + "/events/" + id); //Uses string concatenation (+) to build the full destination URL. 
                                                        //For example, if API is "https://example.com" and id is 5, this creates "https://example.com".
    const result = await response.json();
    selectedParty = result.data;
    render();
  } catch (error) {
    console.error("Error fetching id:", error);
  }
}

//update rsvps
async function getRsvps() { 
  try {
    const response = await fetch(API + "/rsvps"); //Sends a GET request and waits for the server to reply. 
    const result = await response.json();
    rsvps = result.data;        
    render(); 
  } catch (error) {
    console.error("Error fetching id:", error);
  }
}   


//update guests
async function getGuests() {
  try {
    const response = await fetch(API + "/guests");
    const result = await response.json();
    guests = result.data;
    render();
  } catch (error) {
    console.error("Error fetching guests:", error);
  }
} 

//=== components ===

function PartyListItem(party) { //Defines a reusable UI component function that accepts a party object (like id and name).
  const $li = document.createElement("li"); //Creates a new, empty <li> (list item) DOM element in memory. 

  if (party.id === selectedParty?.id) { //Checks if this specific party matches a globally tracked selectedParty. The ?. 
                                       //operator is optional chaining, which prevents errors if selectedParty is undefined.
    $li.classList.add("selected"); //If the IDs match, it adds the CSS class "selected" to the <li> 
                                  //so it can be visually styled differently (e.g., highlighted).
  }

  //Injects an anchor (<a>) tag inside the list item displaying the party's name. 
  $li.innerHTML = `
    <a href="#selected">${party.name}</a> 
  `;
  $li.addEventListener("click", () => getParty(party.id));
  return $li;
}

/** A list of names of all parties */
function PartyList() {
  const $ul = document.createElement("ul");
  $ul.classList.add("parties");

  const $parties = parties.map(PartyListItem);
  $ul.replaceChildren(...$parties);

  return $ul;
}

/** Detailed information about the selected party */
function SelectedParty() {
  if (!selectedParty) {
    const $p = document.createElement("p");
    $p.textContent = "Please select a party to learn more.";
    return $p;
  }

  const $party = document.createElement("section");
  $party.innerHTML = `
    <h3>${selectedParty.name} #${selectedParty.id}</h3>
    <time datetime="${selectedParty.date}">
      ${selectedParty.date.slice(0, 10)}
    </time>
    <address>${selectedParty.location}</address>
    <p>${selectedParty.description}</p>
    <GuestList></GuestList>
  `;
  $party.querySelector("GuestList").replaceWith(GuestList());

  return $party;
}

/** List of guests attending the selected party */
function GuestList() {
  const $ul = document.createElement("ul");
  const guestsAtParty = guests.filter((guest) =>
    rsvps.find(
      (rsvp) => rsvp.guestId === guest.id && rsvp.eventId === selectedParty.id
    )
  );

  // Simple components can also be created anonymously:
  const $guests = guestsAtParty.map((guest) => {
    const $guest = document.createElement("li");
    $guest.textContent = guest.name;
    return $guest;
  });
  $ul.replaceChildren(...$guests);

  return $ul;
}

// === Render ===
function render() {
  const $app = document.querySelector("#app");
  $app.innerHTML = `
    <h1>Party Planner</h1>
    <main>
      <section>
        <h2>Upcoming Parties</h2>
        <PartyList></PartyList>
      </section>
      <section id="selected">
        <h2>Party Details</h2>
        <SelectedParty></SelectedParty>
      </section>
    </main>
  `;

  $app.querySelector("PartyList").replaceWith(PartyList());
  $app.querySelector("SelectedParty").replaceWith(SelectedParty());
}

async function init() {
  await getParties();
  await getRsvps();
  await getGuests();
  render();
}

init();