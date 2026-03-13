let web3;
let contract;
let account;
let chart;

let remainingTime = 0;
let timerInterval = null;

let namesGlobal = [];
let votesGlobal = [];

window.addEventListener("load", async () => {

if (window.ethereum) {

web3 = new Web3(window.ethereum);

await window.ethereum.request({ method: "eth_requestAccounts" });

const accounts = await web3.eth.getAccounts();
account = accounts[0];

document.getElementById("account").innerText =
"Account: " + account;

const response = await fetch("build/contracts/AdvancedVoting.json");
const data = await response.json();

const networkId = await web3.eth.net.getId();

const deployedNetwork = data.networks[networkId];

contract = new web3.eth.Contract(
data.abi,
deployedNetwork.address
);

loadCandidates();

} else {

alert("Please install MetaMask");

}

});


/* LOAD CANDIDATES */

async function loadCandidates() {

const count = await contract.methods.candidatesCount().call();

const container = document.getElementById("candidates");

container.innerHTML = "";

namesGlobal = [];
votesGlobal = [];

for (let i = 1; i <= count; i++) {

const candidate = await contract.methods.candidates(i).call();

let img = "images/male.png";

if (candidate.name.includes("-female"))
img = "images/female.png";

const displayName = candidate.name.split("-")[0];

const div = document.createElement("div");

div.className = "col-md-4";

div.innerHTML = `
<div class="card p-4 shadow candidate-card text-center">

<img src="${img}" class="candidate-img">

<h4>${displayName}</h4>

<p>Votes : ${candidate.voteCount}</p>

<button class="btn btn-primary w-100"
onclick="vote(${candidate.id})">
Vote
</button>

</div>
`;

container.appendChild(div);

namesGlobal.push(displayName);
votesGlobal.push(parseInt(candidate.voteCount));

}

drawChart(namesGlobal, votesGlobal);

}


/* VOTE */

async function vote(id) {

await contract.methods.vote(id).send({
from: account
});

loadCandidates();

}


/* ADD CANDIDATE */

async function addCandidate() {

const name = document.getElementById("candidateName").value;
const gender = document.getElementById("gender").value;

if (name === "") {
alert("Enter candidate name");
return;
}

const fullName = name + "-" + gender;

await contract.methods.addCandidate(fullName).send({
from: account
});

document.getElementById("candidateName").value = "";

loadCandidates();

}


/* START VOTING */

async function startVoting() {

const duration = document.getElementById("duration").value;

if (duration === "") {
alert("Enter duration in seconds");
return;
}

remainingTime = parseInt(duration);

await contract.methods.startVoting(duration).send({
from: account
});

startTimer();

}


/* TIMER */

function startTimer() {

const timer = document.getElementById("timer");

if (timerInterval)
clearInterval(timerInterval);

timerInterval = setInterval(async () => {

if (remainingTime <= 0) {

clearInterval(timerInterval);

timer.innerHTML = "Voting Finished";

await loadCandidates();   // refresh vote counts

announceWinner();

return;

}

timer.innerHTML =
"Voting ends in : " + remainingTime + " seconds";

remainingTime--;

}, 1000);

}


/* PIE CHART */

function drawChart(names, votes) {

const ctx = document.getElementById("voteChart");

if (chart) {
chart.destroy();
}

chart = new Chart(ctx, {
type: "pie",
data: {
labels: names,
datasets: [{
label: "Votes",
data: votes
}]
}
});

}


/* WINNER ANNOUNCEMENT */

function announceWinner(){

if(namesGlobal.length === 0){
return;
}

let maxVotes = Math.max(...votesGlobal);

let index = votesGlobal.indexOf(maxVotes);

let winnerName = namesGlobal[index];

document.getElementById("winner").innerHTML =
"🎉 Congratulations " + winnerName + " ! You are the Winner 🏆";

}