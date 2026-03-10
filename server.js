const express = require("express")
const http = require("http")
const { Server } = require("socket.io")
const cors = require("cors")
const bodyParser = require("body-parser")

const app = express()
const server = http.createServer(app)

const io = new Server(server,{
cors:{origin:"*"}
})

app.use(cors())
app.use(bodyParser.json())
app.use(express.static("public"))

/* ---------------- USERS ---------------- */

let users = []

/* ---------------- FLIGHTS ---------------- */

let flights = [

{
flightNumber:"AI203",
route:"Delhi → Mumbai",
status:"On Time",
departure:"10:00",
arrival:"12:10",
estimatedArrival:"12:10",
delayReason:null
},

{
flightNumber:"6E102",
route:"Delhi → Kolkata",
status:"On Time",
departure:"12:30",
arrival:"14:40",
estimatedArrival:"14:40",
delayReason:null
},

{
flightNumber:"UK455",
route:"Mumbai → Bangalore",
status:"Boarding",
departure:"09:45",
arrival:"11:10",
estimatedArrival:"11:10",
delayReason:null
}

]

/* ---------------- RANDOM STATUS ---------------- */

function randomStatus(){

const statuses=[
"On Time",
"Boarding",
"Delayed",
"Departed"
]

return statuses[Math.floor(Math.random()*statuses.length)]

}

/* ---------------- DELAY REASONS ---------------- */

const delayReasons=[

"Weather Conditions",
"Air Traffic Congestion",
"Technical Inspection",
"Crew Availability",
"Airport Operational Delay"

]

function randomReason(){

return delayReasons[Math.floor(Math.random()*delayReasons.length)]

}

/* ---------------- UPDATE FLIGHTS ---------------- */

function updateFlights(){

flights.forEach(f=>{

let s=randomStatus()

f.status=s

if(s==="Delayed"){

f.delayReason=randomReason()

let delay=Math.floor(Math.random()*40)+10

f.estimatedArrival="Delayed +"+delay+" min"

}else{

f.delayReason=null
f.estimatedArrival=f.arrival

}

})

io.emit("flightUpdate",flights)

}

/* Update every 15 seconds */

setInterval(updateFlights,15000)

/* ---------------- REGISTER API ---------------- */

app.post("/api/register",(req,res)=>{

const {username,password}=req.body

users.push({username,password})

res.json({
message:"User Registered Successfully"
})

})

/* ---------------- LOGIN API ---------------- */

app.post("/api/login",(req,res)=>{

const {username,password}=req.body

const user=users.find(
u=>u.username===username && u.password===password
)

if(user){

res.json({success:true})

}else{

res.json({success:false})

}

})

/* ---------------- GET FLIGHTS ---------------- */

app.get("/api/flights",(req,res)=>{

res.json(flights)

})

/* ---------------- SOCKET CONNECTION ---------------- */

io.on("connection",(socket)=>{

console.log("User connected")

socket.emit("flightUpdate",flights)

socket.on("disconnect",()=>{

console.log("User disconnected")

})

})

/* ---------------- SERVER START ---------------- */

server.listen(3000,()=>{

console.log("Server running on http://localhost:3000")

})