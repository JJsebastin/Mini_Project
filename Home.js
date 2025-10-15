// Typing effect for project name
const text = "Welcome to AlgoVision!";
let index = 0;
const projectName = document.getElementById("project-name");

function typeWriter() {
    if (index < text.length) {
        projectName.innerHTML += text.charAt(index);
        index++;
        setTimeout(typeWriter, 100);
    }
}

window.onload = typeWriter;
