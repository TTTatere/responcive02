
document.addEventListener("DOMContentLoaded", () => {
    console.log("JS読み込み成功");

    const gallery = document.getElementById("gallery");
    const modal = document.getElementById("modal");
    const modalImg = document.getElementById("modalImg");
    const modalImg2 = document.getElementById("modalImg2");
    const mapContainer = document.getElementById("mapContainer");
    const googleMap = document.getElementById("googleMap");
    const modalClose = document.getElementById("modalClose");
    const pagination = document.getElementById("pagination");
    const filterButtons = document.querySelectorAll(".filter-btn");

    if (!gallery) {
        console.error("ギャラリーが見つかりません");
        return;
    }

    const cards = Array.from(gallery.querySelectorAll(".card"));
    const itemsPerPage = 4;

    let currentCategory = "all";
    let currentPage = 1;

    function getFilteredCards() {
        return cards.filter(card => {
            return currentCategory === "all" ||
                card.classList.contains(currentCategory);
        });
    }

    function renderGallery() {
        const filteredCards = getFilteredCards();
        const totalPages = Math.ceil(filteredCards.length / itemsPerPage);

        if (totalPages === 0) {
            currentPage = 1;
        } else if (currentPage > totalPages) {
            currentPage = totalPages;
        }

        const start = (currentPage - 1) * itemsPerPage;
        const end = start + itemsPerPage;

        cards.forEach(card => {
            card.classList.add("hide");
        });

        filteredCards.slice(start, end).forEach(card => {
            card.classList.remove("hide");
        });

        renderPagination(totalPages);
    }

    function renderPagination(totalPages) {
        if (!pagination) return;

        pagination.innerHTML = "";

        if (totalPages <= 1) return;

        const prevButton = document.createElement("button");
        prevButton.textContent = "前へ";
        prevButton.disabled = currentPage === 1;

        prevButton.addEventListener("click", () => {
            if (currentPage > 1) {
                currentPage--;
                renderGallery();
            }
        });

        pagination.appendChild(prevButton);

        for (let i = 1; i <= totalPages; i++) {
            const pageButton = document.createElement("button");
            pageButton.textContent = i;

            if (i === currentPage) {
                pageButton.classList.add("active");
            }

            pageButton.addEventListener("click", () => {
                currentPage = i;
                renderGallery();
            });

            pagination.appendChild(pageButton);
        }

        const nextButton = document.createElement("button");
        nextButton.textContent = "次へ";
        nextButton.disabled = currentPage === totalPages;

        nextButton.addEventListener("click", () => {
            if (currentPage < totalPages) {
                currentPage++;
                renderGallery();
            }
        });

        pagination.appendChild(nextButton);
    }

    function filterGallery(category) {
        currentCategory = category;
        currentPage = 1;

        filterButtons.forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.category === category
            );
        });

        renderGallery();
    }

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            filterGallery(button.dataset.category);
        });
    });

    window.filterGallery = filterGallery;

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
        if (!modal || !modalImg || !modalImg2 ||
            !mapContainer || !googleMap) return;

        modalImg.src = img.src;
        modalImg.alt = img.alt || "選択した店舗の画像";
        modalImg.style.display = "block";

        const secondImage = img.dataset.secondImage;

        if (secondImage && secondImage.trim() !== "") {
            modalImg2.src = secondImage;
            modalImg2.alt = (img.alt || "店舗") + "の別画像";
            modalImg2.style.display = "block";

            modalImg2.onerror = () => {
                console.error("2枚目の画像を読み込めません:", secondImage);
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
            lat &&
            lng &&
            lat.trim() !== "" &&
            lng.trim() !== "" &&
            Number.isFinite(Number(lat)) &&
            Number.isFinite(Number(lng))
        ) {
            googleMap.src =
                `https://maps.google.com/maps?q=${encodeURIComponent(
                    lat + "," + lng
                )}&z=16&output=embed`;

            mapContainer.style.display = "block";
        } else {
            googleMap.removeAttribute("src");
            mapContainer.style.display = "none";
        }

        modal.classList.add("show");
        document.body.style.overflow = "hidden";
    }

    function closeModal() {
        if (!modal) return;

        modal.classList.remove("show");
        document.body.style.overflow = "";

        if (modalImg) {
            modalImg.removeAttribute("src");
            modalImg.alt = "";
            modalImg.style.display = "block";
        }

        if (modalImg2) {
            modalImg2.removeAttribute("src");
            modalImg2.alt = "";
            modalImg2.style.display = "none";
            modalImg2.onerror = null;
        }

        if (googleMap) {
            googleMap.removeAttribute("src");
        }

        if (mapContainer) {
            mapContainer.style.display = "none";
        }
    }

    gallery.addEventListener("click", event => {
        const img = event.target.closest(".card img");

        if (!img || !isValidImage(img)) return;

        const clickedCard = img.closest(".card");

        if (!clickedCard || clickedCard.classList.contains("hide")) {
            return;
        }

        openModal(img);
    });

    if (modalClose) {
        modalClose.addEventListener("click", event => {
            event.stopPropagation();
            closeModal();
        });
    }

    if (modal) {
        modal.addEventListener("click", event => {
            if (event.target === modal) {
                closeModal();
            }
        });
    }

    document.addEventListener("keydown", event => {
        if (
            event.key === "Escape" &&
            modal &&
            modal.classList.contains("show")
        ) {
            closeModal();
        }
    });

    renderGallery();
});
