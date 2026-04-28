let audioCtx;
let globalGain;
let cols = 24;
let rows = 10;
let visSize = 30;
let fillChance = 0.05;

let grid;
let interval;

let noteGain = 0.1;

let intervalTime = 5000;
let rowTimeOffset = 0.5;
let noteDuration = 0.3;

document.addEventListener("DOMContentLoaded", function(event) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    globalGain = audioCtx.createGain();
    globalGain.gain.value = 0.7;
    globalGain.connect(audioCtx.destination);
    initVisual();
    grid = initGrid();
    updateVisual(grid);


})

function startCA() {
    if(!interval) {
        mainLoop();
        interval = setInterval(mainLoop, intervalTime);
    }
}

function resetCA() {
    grid = initGrid();
    updateVisual(grid);
    if(interval) clearInterval(interval);
    interval = null;
}



function initGrid() {
    let grid = new Array(rows);
    for(let i=0; i<rows; i++) {
        grid[i] = new Array(cols)
        for(let j=0; j<cols; j++) {
            grid[i][j] = Math.random() > 1-fillChance ? 1 : 0
        }
    }
    return grid;
}





function initVisual() {
    let div = document.getElementById('visDiv');
    let c = document.createElement('canvas');
    c.id = 'gridVisual';
    c.width = visSize * cols;
    c.height = visSize * rows;
    c.style.border = '2px solid black';
    div.appendChild(c);
}


function updateVisual(newGrid) {
    let canvas = document.getElementById('gridVisual');
    let c = canvas.getContext('2d');
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = 'black';
    for(let i=0; i<rows; i++) {
        for(let j=0; j<cols; j++) {
            if(newGrid[i][j] == 1) {
                c.fillRect(j * visSize, i * visSize, visSize, visSize);
            }
        }
    }
}

function updateGrid(oldGrid) {
    let newGrid = structuredClone(oldGrid);
    for(let i=0; i<rows; i++) {
        for(let j=0; j<cols; j++) {
            if(oldGrid[i][j] == 1) {
                let xOff = Math.random() > 0.5 ? 1 : -1
                let yOff = Math.random() > 0.5 ? 1 : -1
                if(i == 0) yOff = 1;
                if(i == rows-1) yOff = -1;
                if(j == 0) xOff = 1;
                if(j == cols-1) xOff = -1;
                newGrid[i][j] = 0;
                newGrid[i+yOff][j+xOff] = 1;
            }
        }
    }
    return newGrid;
}


let frequencies = [261.625565300598634, 277.182630976872096, 293.664767917407560, 311.126983722080910,
        329.627556912869929, 349.228231433003884, 369.994422711634398, 391.995435981749294,
        415.304697579945138, 440.000000000000000, 466.163761518089916, 493.883301256124111,
        523.251130601197269, 554.365261953744192, 587.329535834815120, 622.253967444161821,
        659.255113825739859, 698.456462866007768, 739.988845423268797, 783.990871963498588, 830.609395159890277,
        880.000000000000000, 932.327523036179832, 987.766602512248223]

function mainLoop() {
    grid = updateGrid(grid);
    updateVisual(grid);
    playGrid(grid);
}

function playGrid(grid) {
    let notes = Array(cols);
    let time = audioCtx.currentTime;
    for(let i=0; i<rows; i++) {
        for(let j=0; j<cols; j++) {
            if(grid[i][j] == 1) {
                playNote(frequencies[j], time + i * rowTimeOffset, noteDuration);
            }
        }
    }
}


function playNote(freq, time, dur) {
    let osc = audioCtx.createOscillator();
    osc.type = 'triangle';
    let gain = audioCtx.createGain();
    osc.frequency.value = freq;
    osc.connect(gain);
    gain.connect(globalGain);
    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.linearRampToValueAtTime(noteGain, time + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, time+dur)
    osc.start(time);
    osc.stop(time+dur);
}

let rateInput = document.getElementById('rateInput');
rateInput.addEventListener('input', (e) => {
    let rateValue = document.getElementById('rateValue');
    rateValue.textContent = e.target.value + " s";
    intervalTime = e.target.value * 1000;
    rowTimeOffset = intervalTime / 1000 / rows;
    noteDuration = rowTimeOffset * 0.6;
});
