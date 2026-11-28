
const canvas = document.querySelector(".my-canvas");
const ctx = canvas.getContext("2d");

ctx.canvas.width = 480;
ctx.canvas.height = 320;

const draw = document.getElementById("draw")
const erase = document.getElementById("erase")
const undo = document.getElementById("undo")
const clean = document.getElementById("clean")

const size = document.getElementById("size")
const color = document.getElementById("color")

// ctx.lineWidth = 4;
// ctx.strokeStyle = "red"
// ctx.lineCap = "round"

 const prevState = {
     lastX : undefined,
     lastY : undefined
 }

function onDraw(x, y) {
     if (prevState.lastX !== undefined && prevState.lastY !== undefined) {
         ctx.beginPath();
         ctx.moveTo(prevState.lastX, prevState.lastY);
         ctx.lineTo(x,y);
         ctx.stroke();
         //ctx.closePath();
     }
     prevState.lastX = x;
     prevState.lastY = y;
 }

function onIdle(x, y) {
    prevState.lastX = x;
    prevState.lastY = y;
}

const stateMachine = state(onDraw, onIdle)

canvas.addEventListener("mousemove", function (event) {
    stateMachine.next(event)
});
canvas.addEventListener("mousedown", function (event) {
    stateMachine.next(event)
});
window.addEventListener("mouseup", function (event) {
    stateMachine.next(event)
});


size.addEventListener("input", function (event) {
    ctx.lineWidth = event.target.valueAsNumber;
});

color.addEventListener("input", function (event) {
    ctx.strokeStyle = event.target.value;
});


function state(onDraw, onIdle) {
    const STATE = {
        IDLE: "idle",
        DRAW: "draw",
    }

    let currentState = STATE.IDLE;

    return {
        next: (event) => {
            switch(event.type) {
                case "mousemove":
                    if (currentState === STATE.IDLE) {
                        onIdle(event.offsetX, event.offsetY);
                    } else if (currentState === STATE.DRAW) {
                        onDraw(event.offsetX, event.offsetY);
                    }
                    break;
                case "mouseup":
                    if (currentState === STATE.DRAW) {
                        currentState = STATE.IDLE;
                    }
                    break;
                case "mousedown":
                    if (currentState === STATE.IDLE) {
                        currentState = STATE.DRAW;
                    }
                    break;
            }
        }
    }
}