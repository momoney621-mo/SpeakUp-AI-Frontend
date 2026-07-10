/* ==========================================================
   SPEAKUP AI
   PORTFOLIO.JS
   PART 1
========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    /* ==========================================
       DOM ELEMENTS
    ========================================== */

    const portfolioGrid = document.querySelector(".portfolio-grid");

    const searchInput = document.getElementById("speechSearch");

    const filterSelect = document.getElementById("portfolioFilter");

    const analysisButtons = document.querySelectorAll(".analysis-btn");

    const playButtons = document.querySelectorAll(".play-overlay");


    /* ==========================================
       LOCAL STORAGE
    ========================================== */

    let speeches = JSON.parse(localStorage.getItem("speeches")) || [];


    /* ==========================================
       FIRST TIME DEMO DATA
    ========================================== */

    if (speeches.length === 0) {

        speeches = [

            {
                id: 1,
                title: "The Art of Storytelling",
                type: "Demonstration",
                score: 89,
                visibility: "public",
                date: "Jul 8, 2026"
            },

            {
                id: 2,
                title: "Why Failure Is Your Greatest Teacher",
                type: "Motivational",
                score: 85,
                visibility: "public",
                date: "Jul 7, 2026"
            },

            {
                id: 3,
                title: "How Memory Shapes Who We Are",
                type: "Informative",
                score: 78,
                visibility: "private",
                date: "Jul 6, 2026"
            }

        ];

        localStorage.setItem("speeches", JSON.stringify(speeches));

    }


    /* ==========================================
       SEARCH
    ========================================== */

    if (searchInput) {

        searchInput.addEventListener("keyup", function () {

            const value = this.value.toLowerCase();

            document.querySelectorAll(".speech-card").forEach(card => {

                const title = card.querySelector("h3").textContent.toLowerCase();

                card.style.display = title.includes(value) ? "block" : "none";

            });

        });

    }


    /* ==========================================
       FILTER
    ========================================== */

    if (filterSelect) {

        filterSelect.addEventListener("change", function () {

            const filter = this.value.toLowerCase();

            document.querySelectorAll(".speech-card").forEach(card => {

                if (filter === "all") {

                    card.style.display = "block";

                    return;

                }

                const visibility =
                    card.querySelector(".visibility").textContent.toLowerCase();

                const type =
                    card.querySelector(".speech-type").textContent.toLowerCase();

                if (
                    visibility.includes(filter) ||
                    type.includes(filter)
                ) {

                    card.style.display = "block";

                }

                else {

                    card.style.display = "none";

                }

            });

        });

    }


    /* ==========================================
       PLAY BUTTON
    ========================================== */

    playButtons.forEach(button => {

        button.addEventListener("click", () => {

            alert("Video playback will be available once recordings are connected.");

        });

    });


    /* ==========================================
       VIEW ANALYSIS
    ========================================== */

    analysisButtons.forEach(button => {

        button.addEventListener("click", () => {

            alert("Opening Speech Analysis...");

            // Later:
            // window.location.href = "speech-details.html";

        });

    });
    /* ==========================================
       DELETE SPEECH
    ========================================== */

    document.querySelectorAll(".delete-btn").forEach(button => {

        button.addEventListener("click", function () {

            const card = this.closest(".speech-card");

            if (confirm("Delete this speech from your portfolio?")) {

                card.remove();

                updatePortfolioStats();

            }

        });

    });


    /* ==========================================
       RENAME SPEECH
    ========================================== */

    document.querySelectorAll(".rename-btn").forEach(button => {

        button.addEventListener("click", function () {

            const card = this.closest(".speech-card");

            const title = card.querySelector("h3");

            const newTitle = prompt("Enter a new speech title:", title.textContent);

            if (newTitle && newTitle.trim() !== "") {

                title.textContent = newTitle.trim();

            }

        });

    });


    /* ==========================================
       SORT BY SCORE
    ========================================== */

    function sortByHighestScore() {

        const cards = [...document.querySelectorAll(".speech-card")];

        cards.sort((a, b) => {

            const scoreA = parseInt(a.querySelector(".overall-score h2").textContent);

            const scoreB = parseInt(b.querySelector(".overall-score h2").textContent);

            return scoreB - scoreA;

        });

        cards.forEach(card => portfolioGrid.appendChild(card));

    }


    /* ==========================================
       UPDATE DASHBOARD STATS
    ========================================== */

    function updatePortfolioStats() {

        const cards = document.querySelectorAll(".speech-card");

        const totalSpeeches = cards.length;

        let totalScore = 0;

        cards.forEach(card => {

            totalScore += parseInt(
                card.querySelector(".overall-score h2").textContent
            );

        });

        const averageScore = totalSpeeches
            ? Math.round(totalScore / totalSpeeches)
            : 0;

        const statNumbers = document.querySelectorAll(".stat-card h2");

        if (statNumbers.length >= 2) {

            statNumbers[0].textContent = totalSpeeches;

            statNumbers[1].textContent = averageScore;

        }

        if (totalSpeeches === 0) {

            portfolioGrid.innerHTML = `

                <div class="empty-portfolio">

                    <i class="fa-solid fa-folder-open"></i>

                    <h2>No Speeches Yet</h2>

                    <p>

                        Go to the Practice page and record your first speech.

                    </p>

                </div>

            `;

        }

    }


    /* ==========================================
       HOVER PLAY EFFECT
    ========================================== */

    document.querySelectorAll(".speech-thumbnail").forEach(card => {

        card.addEventListener("mouseenter", () => {

            card.style.transform = "scale(1.02)";

        });

        card.addEventListener("mouseleave", () => {

            card.style.transform = "scale(1)";

        });

    });


    /* ==========================================
       SAVE TO LOCAL STORAGE
    ========================================== */

    function savePortfolio() {

        const cards = [];

        document.querySelectorAll(".speech-card").forEach(card => {

            cards.push({

                title: card.querySelector("h3").textContent,

                score: parseInt(
                    card.querySelector(".overall-score h2").textContent
                ),

                type: card.querySelector(".speech-type").textContent,

                visibility: card.querySelector(".visibility").textContent,

                date: card.querySelector(".speech-footer span").textContent

            });

        });

        localStorage.setItem("speeches", JSON.stringify(cards));

    }


    /* ==========================================
       AUTO SAVE
    ========================================== */

    window.addEventListener("beforeunload", savePortfolio);


    /* ==========================================
       INITIALIZE PAGE
    ========================================== */

    sortByHighestScore();

    updatePortfolioStats();

});