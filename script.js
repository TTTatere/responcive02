
document.addEventListener("DOMContentLoaded", () => {
    const gallery = document.getElementById("gallery");
    const pagination = document.getElementById("pagination");
    const filterButtons = document.querySelectorAll(".filter-button");

    const modal = document.getElementById("modal");
    const modalImg = document.getElementById("modalImg");
    const modalImg2 = document.getElementById("modalImg2");
    const mapContainer = document.getElementById("mapContainer");
    const googleMap = document.getElementById("googleMap");
    const modalClose = document.getElementById("modalClose");

    if (!gallery || !pagination || !modal || !modalImg || !modalImg2 ||
        !mapContainer || !googleMap || !modalClose) {
        console.error("必要なHTML要素が見つかりません");
        return;
    }

    const cards = Array.from(gallery.querySelectorAll(".card"));
    const regionSections = Array.from(gallery.querySelectorAll(".region-section"));

    const itemsPerPage = 4;
    let currentFilter = "all";
    let currentPage = 1;

    function getFilteredCards() {
        if (currentFilter === "all") {
            return cards;
        }

        return cards.filter(card => card.classList.contains(currentFilter));
    }

    function showGallery() {
        const filteredCards = getFilteredCards();
        const totalPages = Math.ceil(filteredCards.length / itemsPerPage);

        if (currentPage > totalPages) {
            currentPage = Math.max(1, totalPages);
        }

        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const visibleCards = filteredCards.slice(startIndex, endIndex);

        cards.forEach(card => {
            card.classList.add("page-hidden");
        });

        visibleCards.forEach(card => {
            card.classList.remove("page-hidden");
        });

        regionSections.forEach(section => {
            const hasVisibleCard = Array.from(section.querySelectorAll(".card"))
                .some(card => !card.classList.contains("page-hidden"));

            section.classList.toggle("section-hidden", !hasVisibleCard);
        });

        createPagination(totalPages);
    }

    function createPagination(totalPages) {
        pagination.innerHTML = "";

        if (totalPages <= 1) {
            return;
        }

        const prevButton = document.createElement("button");
        prevButton.type = "button";
        prevButton.textContent = "前へ";
        prevButton.className = "page-button";
        prevButton.disabled = currentPage === 1;
        prevButton.addEventListener("click", () => {
            if (currentPage > 1) {
                currentPage--;
                showGallery();
            }
        });
        pagination.appendChild(prevButton);

        for (let page = 1; page <= totalPages; page++) {
            const pageButton = document.createElement("button");
            pageButton.type = "button";
            pageButton.textContent = page;
            pageButton.className = "page-button";

            if (page === currentPage) {
                pageButton.classList.add("active");
                pageButton.setAttribute("aria-current", "page");
            }

            pageButton.addEventListener("click", () => {
                currentPage = page;
                showGallery();
            });

            pagination.appendChild(pageButton);
        }

        const nextButton = document.createElement("button");
        nextButton.type = "button";
        nextButton.textContent = "次へ";
        nextButton.className = "page-button";
        nextButton.disabled = currentPage === totalPages;
        nextButton.addEventListener("click", () => {
            if (currentPage < totalPages) {
                currentPage++;
                showGallery();
            }
        });
        pagination.appendChild(nextButton);
    }

    function changeFilter(filter) {
        currentFilter = filter;
        currentPage = 1;

        filterButtons.forEach(button => {
            const isActive = button.dataset.filter === filter;
            button.classList.toggle("active", isActive);
        });

        showGallery();
    }

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            changeFilter(button.dataset.filter);
        });
    });

    window.filterGallery = function (category) {
        changeFilter(category);
    };

    function isValidImage(img) {
        if (!img) return false;

        const src = img.getAttribute("src");

        return Boolean(
            src &&
            src.trim() !== "" &&
            !src.endsWith("/.jpg") &&
            !src.endsWith("/.png")
        );
    }

    function openModal(img) {
        modalImg.src = img.src;
        modalImg.alt = img.alt || "選択した店舗の画像";
        modalImg.style.display = "block";

        const secondImage = img.dataset.secondImage;

        if (secondImage && secondImage.trim() !== "") {
            modalImg2.src = secondImage;
            modalImg2.alt = (img.alt || "店舗") + "の別画像";
            modalImg2.style.display = "block";

            modalImg2.onerror = () => {
                modalImg2.removeAttribute("src");
                modalImg2.alt = "";
                modalImg2.style.display = "none";
            };
        } else {
            modalImg2.removeAttribute("src");
            modalImg2.alt = "";
            modalImg2.style.display = "none";
            modalImg2.onerror = null;
        }

        const lat = img.dataset.lat;
        const lng = img.dataset.lng;

        if (
            lat && lng &&
            lat.trim() !== "" &&
            lng.trim() !== "" &&
            Number.isFinite(Number(lat)) &&
            Number.isFinite(Number(lng))
        ) {
            googleMap.src =
                `https://maps.google.com/maps?q=${encodeURIComponent(lat + "," + lng)}&z=16&output=embed`;

            mapContainer.style.display = "block";
        } else {
            googleMap.removeAttribute("src");
            mapContainer.style.display = "none";
        }

        modal.classList.add("show");
        document.body.style.overflow = "hidden";
    }

    function closeModal() {
        modal.classList.remove("show");
        document.body.style.overflow = "";

        modalImg.removeAttribute("src");
        modalImg.alt = "";
        modalImg.style.display = "block";

        modalImg2.removeAttribute("src");
        modalImg2.alt = "";
        modalImg2.style.display = "none";
        modalImg2.onerror = null;

        googleMap.removeAttribute("src");
        mapContainer.style.display = "none";
    }

    gallery.addEventListener("click", event => {
        const img = event.target.closest(".card img");

        if (!img || !isValidImage(img)) {
            return;
        }

        const clickedCard = img.closest(".card");

        if (!clickedCard || clickedCard.classList.contains("page-hidden")) {
            return;
        }

        openModal(img);
    });

    modalClose.addEventListener("click", event => {
        event.stopPropagation();
        closeModal();
    });

    modal.addEventListener("click", event => {
        if (event.target === modal) {
            closeModal();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && modal.classList.contains("show")) {
            closeModal();
        }
    });

    showGallery();
});
