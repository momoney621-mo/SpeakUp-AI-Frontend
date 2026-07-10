/*====================================================
    SpeakUp AI - Practice Studio
    Part 1
====================================================*/

document.addEventListener("DOMContentLoaded", () => {

    /*=========================================
        DOM ELEMENTS
    =========================================*/

    const camera = document.getElementById("camera");
    const placeholder = document.getElementById("cameraPlaceholder");

    const startBtn = document.getElementById("startRecording");
    const stopBtn = document.getElementById("stopRecording");
    const replayBtn = document.getElementById("replayRecording");
    const downloadBtn = document.getElementById("downloadRecording");

    const uploadInput = document.getElementById("videoUpload");

    const timer = document.getElementById("timer");

    const recordStatus = document.getElementById("recordStatus");

    const generateBtn = document.getElementById("generatePrompt");
    const generatedPrompt = document.getElementById("generatedPromptText");

    const analyzeBtn = document.querySelector(".analyze-btn");



    /*=========================================
        VARIABLES
    =========================================*/

    let mediaStream = null;

    let mediaRecorder = null;

    let recordedChunks = [];

    let recordedBlob = null;

    let recording = false;

    let timerInterval = null;

    let elapsedSeconds = 0;



    /*=========================================
        TIMER
    =========================================*/

    function updateTimer(){

        const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2,"0");

        const seconds = String(elapsedSeconds % 60).padStart(2,"0");

        timer.textContent = `${minutes}:${seconds}`;

    }


    function startTimer(){

        elapsedSeconds = 0;

        updateTimer();

        timerInterval = setInterval(()=>{

            elapsedSeconds++;

            updateTimer();

        },1000);

    }


    function stopTimer(){

        clearInterval(timerInterval);

    }



    /*=========================================
        CAMERA
    =========================================*/

    async function startCamera(){

        try{

            mediaStream = await navigator.mediaDevices.getUserMedia({

                video:true,

                audio:true

            });

            camera.srcObject = mediaStream;

            await camera.play();

            placeholder.style.display = "none";

            return true;

        }

        catch(error){

            alert("Unable to access your camera or microphone.");

            console.error(error);

            return false;

        }

    }



    function stopCamera(){

        if(!mediaStream) return;

        mediaStream.getTracks().forEach(track=>{

            track.stop();

        });

        mediaStream = null;

    }



    /*=========================================
        START RECORDING
    =========================================*/

    async function startRecording(){

        if(recording) return;

        const cameraStarted = await startCamera();

        if(!cameraStarted) return;

        recordedChunks = [];

        mediaRecorder = new MediaRecorder(mediaStream);

        mediaRecorder.ondataavailable = (event)=>{

            if(event.data.size > 0){

                recordedChunks.push(event.data);

            }

        };


        mediaRecorder.onstop = ()=>{

            recordedBlob = new Blob(recordedChunks,{

                type:"video/webm"

            });

        };

        mediaRecorder.start();

        recording = true;

        startTimer();

        startBtn.disabled = true;

        stopBtn.disabled = false;

        replayBtn.disabled = true;

        downloadBtn.disabled = true;

        if(recordStatus){

            recordStatus.innerHTML = `

                <span class="record-dot"></span>

                Recording

            `;

        }

    }



    /*=========================================
        STOP RECORDING
    =========================================*/

    function stopRecording(){

        if(!recording) return;

        mediaRecorder.stop();

        stopCamera();

        stopTimer();

        recording = false;

        startBtn.disabled = false;

        stopBtn.disabled = true;

        replayBtn.disabled = false;

        downloadBtn.disabled = false;

        if(recordStatus){

            recordStatus.innerHTML = `

                <span class="record-dot"></span>

                Recording Complete

            `;

        }

    }



    /*=========================================
        BUTTON EVENTS
    =========================================*/

    startBtn.addEventListener("click",startRecording);

    stopBtn.addEventListener("click",stopRecording);



    /*=========================================
        INITIAL STATE
    =========================================*/

    stopBtn.disabled = true;

    replayBtn.disabled = true;

    downloadBtn.disabled = true;

        /*=========================================
        REPLAY RECORDING
    =========================================*/

    replayBtn.addEventListener("click", () => {

        if (!recordedBlob) {

            alert("No recording available.");

            return;

        }

        const videoURL = URL.createObjectURL(recordedBlob);

        camera.pause();

        camera.srcObject = null;

        camera.src = videoURL;

        camera.controls = true;

        camera.muted = false;

        camera.play();

    });



    /*=========================================
        DOWNLOAD RECORDING
    =========================================*/

    downloadBtn.addEventListener("click", () => {

        if (!recordedBlob) {

            alert("No recording to download.");

            return;

        }

        const videoURL = URL.createObjectURL(recordedBlob);

        const link = document.createElement("a");

        link.href = videoURL;

        link.download = `SpeakUpAI-Speech-${Date.now()}.webm`;

        document.body.appendChild(link);

        link.click();

        document.body.removeChild(link);

        URL.revokeObjectURL(videoURL);

    });



    /*=========================================
        VIDEO UPLOAD
    =========================================*/

    uploadInput.addEventListener("change", (event) => {

        const file = event.target.files[0];

        if (!file) return;

        const fileURL = URL.createObjectURL(file);

        stopCamera();

        camera.srcObject = null;

        camera.src = fileURL;

        camera.controls = true;

        camera.muted = false;

        placeholder.style.display = "none";

        camera.play();

        if (recordStatus) {

            recordStatus.innerHTML = `
                <span class="record-dot"></span>
                Uploaded Video
            `;

        }

    });



    /*=========================================
        GENERATE SPEECH PROMPTS
    =========================================*/

    const prompts = [

        "Describe a challenge that completely changed your perspective on life.",

        "Should artificial intelligence replace traditional classrooms?",

        "Explain why communication is one of the most important life skills.",

        "If you could solve one world problem, what would it be?",

        "What makes a great leader?",

        "How will technology change public speaking over the next 20 years?",

        "Why do people fear public speaking?",

        "Describe someone who inspires you and explain why.",

        "Should social media have age restrictions?",

        "What does success mean to you?"

    ];



    generateBtn.addEventListener("click", () => {

        const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];

        generatedPrompt.innerHTML = `

            <p>${randomPrompt}</p>

        `;

    });



    /*=========================================
        ANALYZE BUTTON
    =========================================*/
/*=========================================
    ANALYZE BUTTON
=========================================*/

analyzeBtn.addEventListener("click", async () => {

    let videoFile;

    if (recordedBlob) {

        videoFile = new File(
            [recordedBlob],
            "speech.webm"
        );

    } else {

        videoFile = uploadInput.files[0];

    }

    if (!videoFile) {

        alert("Please record or upload a speech.");

        return;

    }

    const formData = new FormData();

    formData.append("video", videoFile);

    const response = await fetch(
        "http://127.0.0.1:5000/analyze",
        {
            method: "POST",
            body: formData
        }
    );

    const data = await response.json();

    console.log(data);

    // Later we'll display the scores here.

});

    /*=========================================
        CAMERA PLAYBACK ENDED
    =========================================*/

    camera.addEventListener("ended", () => {

        camera.controls = false;

    });



    /*=========================================
        KEYBOARD SHORTCUT
        SPACE = START / STOP
    =========================================*/

    document.addEventListener("keydown", (event) => {

        if (

            event.code === "Space" &&

            event.target.tagName !== "INPUT" &&

            event.target.tagName !== "TEXTAREA"

        ) {

            event.preventDefault();

            if (!recording) {

                startRecording();

            }

            else {

                stopRecording();

            }

        }

    });



    /*=========================================
        CLEAN UP CAMERA
    =========================================*/

    window.addEventListener("beforeunload", () => {

        stopCamera();

    });



    /*=========================================
        END OF FILE
    =========================================*/

});