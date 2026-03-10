let socket = io()

let currentUser = null
let trackedFlights = []
let previousStatus = {}

if ("Notification" in window) {

Notification.requestPermission()

}

async function register(){

let username=document.getElementById("regUser").value
let password=document.getElementById("regPass").value

await fetch("/api/register",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({username,password})
})

alert("User Registered")

}

async function login(){

let username=document.getElementById("loginUser").value
let password=document.getElementById("loginPass").value

let res=await fetch("/api/login",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({username,password})
})

let data=await res.json()

if(data.success){

currentUser=username

document.getElementById("auth").style.display="none"
document.getElementById("dashboard").style.display="block"

loadFlights()

}else{

alert("Invalid Login")

}

}

async function loadFlights(){

let res=await fetch("/api/flights")
let flights=await res.json()

renderFlights(flights)

}

function track(){

let f=document.getElementById("flightInput").value.toUpperCase()

trackedFlights.push(f)

}

function renderFlights(flights){

let table=document.getElementById("flightTable")

table.innerHTML=""

flights.forEach(f=>{

if(trackedFlights.length===0 || trackedFlights.includes(f.flightNumber)){

let cls="ontime"

if(f.status==="Delayed") cls="delayed"
if(f.status==="Boarding") cls="boarding"

table.innerHTML += `
<tr>
<td>${f.flightNumber}</td>
<td>${f.route}</td>
<td class="${cls}">${f.status}</td>
<td>${f.departure}</td>
<td>${f.arrival}</td>
<td>${f.estimatedArrival}</td>
<td>${f.delayReason || "-"}</td>
</tr>
`

}

})

}

function showNotification(flight){

if(Notification.permission==="granted"){

new Notification("Flight Update",{

body: flight.flightNumber + " is now " + flight.status

})

}

}

socket.on("flightUpdate",(flights)=>{

flights.forEach(f=>{

if(previousStatus[f.flightNumber] && previousStatus[f.flightNumber] !== f.status){

showNotification(f)

}

previousStatus[f.flightNumber]=f.status

})

renderFlights(flights)

})