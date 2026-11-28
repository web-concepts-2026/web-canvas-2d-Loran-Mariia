
const canvas = document.querySelector(".my-canvas");
const ctx = canvas.getContext("2d",{ willReadFrequently: true });

const width = ctx.canvas.width = 480;
const height = ctx.canvas.height = 320;

const draw = document.getElementById("draw")
const erase = document.getElementById("erase")
const undo = document.getElementById("undo")
const clean = document.getElementById("clean")
const stamp = document.getElementById("stamp")


const size = document.getElementById("size")
const color = document.getElementById("color")

const save = []
ctx.lineCap = "round"
let currentTool = "idle";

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

draw.addEventListener("click", function (event) {
    currentTool = "draw";
    ctx.globalCompositeOperation = "source-over";
});

stamp.addEventListener("click", function (event) {
    currentTool = "stamp";
    ctx.globalCompositeOperation = "source-over";
});

erase.addEventListener("click", function (event) {
    currentTool = "erase";
    ctx.globalCompositeOperation = "destination-out";
});

clean.addEventListener("click", function (event) {
    save.push(ctx.getImageData(0, 0, width, height));
    ctx.clearRect(0,0 ,width, height);
});

undo.addEventListener("click", function (event) {
    Undo();
});


function state(onDraw, onIdle) {
    const STATE = {
        IDLE: "idle",
        DRAW: "draw"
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
                        if (currentTool === "stamp" ) {
                            save.push(ctx.getImageData(0, 0, width, height));
                            return drawStamp(event.offsetX, event.offsetY);
                        }
                        save.push(ctx.getImageData(0, 0, width, height));
                        currentState = STATE.DRAW;
                    }
                    break;
            }
        }
    }
}


function Undo(){
    if (save.length >0 ){
        const prevSt = save.pop();
        ctx.putImageData(prevSt,0,0 );
    }
}

function drawStamp(x,y){

    ctx.beginPath();
    // ctx.strokeText("★", x, y);
    ctx.arc(x, y, 45, 0,Math.PI *2)
    ctx.stroke();
}
