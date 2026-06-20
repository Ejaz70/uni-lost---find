// Seed Mock Data
const MOCK_ITEMS = [
    {
        id: "mock-1",
        title: "Apple MacBook Pro 14 inch",
        category: "Electronics",
        status: "lost",
        location: "Humanities Lecture Block",
        date: "2026-06-17",
        desc: "Sleek silver Apple MacBook Pro 14 inch. Has a black GitHub Octocat sticker and a VS Code sticker on the outer casing cover. Left it in the Humanities block computer lab on the second floor. Really need it for finals!",
        image: "assets/lost_laptop.png",
        reward: "Rs. 5000 / Treat",
        storage: "",
        contactName: "Ejaz Ahmed",
        contactEmail: "ejaz.ahmed@kiu.edu.pk",
        contactPhone: "03215551234",
        resolved: false
    },
    {
        id: "mock-2",
        title: "Keys with Leather Keychain",
        category: "Keys & Cards",
        status: "found",
        location: "KIU Central Library",
        date: "2026-06-18",
        desc: "A bunch of 3 keys (looks like main gate and room keys) with a premium brown leather keychain and a brass split ring. Left at the study cubicle #24 on the library ground floor.",
        image: "assets/found_keys.png",
        reward: "",
        storage: "Library Front Desk",
        contactName: "Ayesha Ali",
        contactEmail: "ayesha.ali@kiu.edu.pk",
        contactPhone: "03337774567",
        resolved: false
    },
    {
        id: "mock-3",
        title: "Brown Leather Wallet",
        category: "Wallets & IDs",
        status: "found",
        location: "Main Cafeteria",
        date: "2026-06-19",
        desc: "Found a brown leather wallet on a corner table in the cafeteria. It contains a student ID card and some cash. To prevent false claims, please confirm the student registration number or name starting letter when contacting me.",
        image: "assets/found_wallet.png",
        reward: "",
        storage: "Cafeteria Manager Office",
        contactName: "Zainab Khan",
        contactEmail: "zainab.k@kiu.edu.pk",
        contactPhone: "03009876543",
        resolved: false
    },
    {
        id: "mock-4",
        title: "Casio Scientific Calculator fx-991EX",
        category: "Books & Stationery",
        status: "lost",
        location: "Science Lecture Block",
        date: "2026-06-16",
        desc: "Classwiz fx-991EX calculator lost in Room 102. It has the name 'Bilal' written in small marker letters on the back. It also has a slight scratch on the screen.",
        image: "assets/lost_calculator.png",
        reward: "A cup of coffee",
        storage: "",
        contactName: "Bilal Riaz",
        contactEmail: "bilal.riaz@kiu.edu.pk",
        contactPhone: "03456667890",
        resolved: false
    }
];

class UniFindApp {
    constructor() {
        this.items = [];
        this.currentFilters = {
            search: "",
            category: "all",
            location: "all",
            status: "all"
        };
        this.selectedImageBase64 = {
            lost: null,
            found: null
        };

        this.init();
    }

    init() {
        // Load data from LocalStorage or seed defaults
        const stored = localStorage.getItem("kiufind_items");
        if (stored) {
            this.items = JSON.parse(stored);
        } else {
            this.items = [...MOCK_ITEMS];
            this.saveToStorage();
        }

        this.setupTheme();
        this.registerDOMEvents();
        this.renderStats();
        this.renderGrid();
    }

    saveToStorage() {
        localStorage.setItem("kiufind_items", JSON.stringify(this.items));
    }

    setupTheme() {
        const themeSun = document.getElementById("theme-sun");
        const themeMoon = document.getElementById("theme-moon");
        const toggleBtn = document.getElementById("theme-toggle");

        // Load saved theme
        const savedTheme = localStorage.getItem("kiufind_theme") || "dark";
        document.documentElement.setAttribute("data-theme", savedTheme);
        
        if (savedTheme === "light") {
            themeSun.style.display = "block";
            themeMoon.style.display = "none";
        } else {
            themeSun.style.display = "none";
            themeMoon.style.display = "block";
        }

        toggleBtn.addEventListener("click", () => {
            const currentTheme = document.documentElement.getAttribute("data-theme");
            const newTheme = currentTheme === "dark" ? "light" : "dark";
            
            document.documentElement.setAttribute("data-theme", newTheme);
            localStorage.setItem("kiufind_theme", newTheme);

            if (newTheme === "light") {
                themeSun.style.display = "block";
                themeMoon.style.display = "none";
            } else {
                themeSun.style.display = "none";
                themeMoon.style.display = "block";
            }
            this.showToast(`Switched to ${newTheme} mode!`, "success");
        });
    }

    registerDOMEvents() {
        // Modal Controls
        const lostTriggers = document.querySelectorAll(".btn-lost-trigger");
        const foundTriggers = document.querySelectorAll(".btn-found-trigger");
        const modalLost = document.getElementById("modal-lost");
        const modalFound = document.getElementById("modal-found");
        const modalDetails = document.getElementById("modal-details");
        const closes = document.querySelectorAll(".modal-close, .modal-close-btn");

        // Open Lost Modal
        lostTriggers.forEach(btn => {
            btn.addEventListener("click", () => {
                modalLost.classList.add("active");
                document.getElementById("lost-date").valueAsDate = new Date();
            });
        });

        // Open Found Modal
        foundTriggers.forEach(btn => {
            btn.addEventListener("click", () => {
                modalFound.classList.add("active");
                document.getElementById("found-date").valueAsDate = new Date();
            });
        });

        // Close any modal
        closes.forEach(btn => {
            btn.addEventListener("click", () => {
                document.querySelectorAll(".modal-overlay").forEach(m => m.classList.remove("active"));
                this.resetPreviews();
            });
        });

        // Close on overlay click
        window.addEventListener("click", (e) => {
            if (e.target.classList.contains("modal-overlay")) {
                e.target.classList.remove("active");
                this.resetPreviews();
            }
        });

        // Image Upload Previews (FileReader)
        this.setupImageUpload("lost");
        this.setupImageUpload("found");

        // Form Submit Actions
        document.getElementById("form-lost").addEventListener("submit", (e) => this.handleReportSubmit(e, "lost"));
        document.getElementById("form-found").addEventListener("submit", (e) => this.handleReportSubmit(e, "found"));

        // Search & Filters Input Actions
        document.getElementById("search-bar").addEventListener("input", (e) => {
            this.currentFilters.search = e.target.value;
            this.renderGrid();
        });

        document.getElementById("filter-category").addEventListener("change", (e) => {
            this.currentFilters.category = e.target.value;
            this.renderGrid();
        });

        document.getElementById("filter-location").addEventListener("change", (e) => {
            this.currentFilters.location = e.target.value;
            this.renderGrid();
        });

        const statusBtns = document.querySelectorAll(".status-btn");
        statusBtns.forEach(btn => {
            btn.addEventListener("click", (e) => {
                statusBtns.forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                this.currentFilters.status = btn.getAttribute("data-status");
                this.renderGrid();
            });
        });

        // Close drawer matches
        document.getElementById("btn-close-drawer").addEventListener("click", () => this.toggleDrawer(false));
        document.getElementById("drawer-backdrop").addEventListener("click", () => this.toggleDrawer(false));
    }

    setupImageUpload(type) {
        const fileBox = document.getElementById(`upload-${type}-box`);
        const fileInput = document.getElementById(`${type}-image`);
        const previewContainer = document.getElementById(`preview-${type}-container`);
        const previewImg = document.getElementById(`preview-${type}-img`);
        const removeBtn = document.getElementById(`btn-remove-${type}-preview`);

        fileBox.addEventListener("click", (e) => {
            if (e.target !== removeBtn && !previewContainer.contains(e.target)) {
                fileInput.click();
            }
        });

        fileInput.addEventListener("change", (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    previewImg.src = event.target.result;
                    previewContainer.style.display = "flex";
                    this.selectedImageBase64[type] = event.target.result;
                };
                reader.readAsDataURL(file);
            }
        });

        removeBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            fileInput.value = "";
            previewImg.src = "";
            previewContainer.style.display = "none";
            this.selectedImageBase64[type] = null;
        });
    }

    resetPreviews() {
        this.selectedImageBase64.lost = null;
        this.selectedImageBase64.found = null;
        document.getElementById("preview-lost-container").style.display = "none";
        document.getElementById("preview-found-container").style.display = "none";
        document.getElementById("form-lost").reset();
        document.getElementById("form-found").reset();
    }

    handleReportSubmit(e, type) {
        e.preventDefault();

        const form = e.target;
        let itemObj = {
            id: `item-${Date.now()}`,
            title: document.getElementById(`${type}-title`).value,
            category: document.getElementById(`${type}-category`).value,
            status: type,
            location: document.getElementById(`${type}-location`).value,
            date: document.getElementById(`${type}-date`).value,
            desc: document.getElementById(`${type}-desc`).value,
            contactName: document.getElementById(`${type}-contact-name`).value,
            contactPhone: document.getElementById(`${type}-contact-phone`).value,
            contactEmail: document.getElementById(`${type}-contact-email`).value,
            resolved: false
        };

        // Handle Image Attachment
        if (this.selectedImageBase64[type]) {
            itemObj.image = this.selectedImageBase64[type];
        } else {
            // Assign fallback default based on type
            itemObj.image = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100' fill='%236366f1'><rect width='100' height='100' rx='10' fill='%231e293b'/><text x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%236b7280' font-family='sans-serif' font-size='12'>No Image</text></svg>";
        }

        // Fields unique to lost or found
        if (type === "lost") {
            itemObj.reward = document.getElementById("lost-reward").value || "";
            itemObj.storage = "";
        } else {
            itemObj.reward = "";
            itemObj.storage = document.getElementById("found-safe-storage").value || "With Finder";
        }

        // Insert into memory, save to local storage
        this.items.unshift(itemObj);
        this.saveToStorage();

        // Close Report Modal
        document.getElementById(`modal-${type}`).classList.remove("active");
        this.resetPreviews();

        // Refresh Statistics & Listings Grid
        this.renderStats();
        this.renderGrid();

        // Find potential auto matches
        const matches = this.calculateAutoMatches(itemObj);
        if (matches.length > 0) {
            this.showToast(`Report posted! ${matches.length} auto-matches found.`, "success");
            setTimeout(() => {
                this.renderMatchesDrawer(matches, itemObj);
            }, 800);
        } else {
            this.showToast(`Report posted successfully!`, "success");
        }
    }

    calculateAutoMatches(newItem) {
        // Look for items with the opposite status
        const targetStatus = newItem.status === "lost" ? "found" : "lost";
        const candidates = this.items.filter(item => item.status === targetStatus && !item.resolved);

        const matchesList = candidates.map(candidate => {
            let score = 0;

            // Category match (40%)
            if (newItem.category.toLowerCase() === candidate.category.toLowerCase()) {
                score += 40;
            }

            // Location match (40%)
            if (newItem.location.toLowerCase() === candidate.location.toLowerCase()) {
                score += 40;
            }

            // Keyword overlapping (max 20%)
            const keywordScore = this.calculateKeywordSimilarity(
                `${newItem.title} ${newItem.desc}`,
                `${candidate.title} ${candidate.desc}`
            );
            score += keywordScore;

            return {
                item: candidate,
                score: score
            };
        });

        // Filter matches with high similarity (>= 50%)
        return matchesList
            .filter(match => match.score >= 50)
            .sort((a, b) => b.score - a.score);
    }

    calculateKeywordSimilarity(text1, text2) {
        const cleanWords = (text) => {
            const stopWords = ["the", "and", "for", "with", "this", "that", "lost", "found", "item", "was", "has", "some", "here", "there", "have", "you"];
            return text.toLowerCase()
                .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
                .split(/\s+/)
                .filter(w => w.length > 2 && !stopWords.includes(w));
        };

        const words1 = new Set(cleanWords(text1));
        const words2 = new Set(cleanWords(text2));

        if (words1.size === 0 || words2.size === 0) return 0;

        let intersection = 0;
        words1.forEach(w => {
            if (words2.has(w)) intersection++;
        });

        const union = new Set([...words1, ...words2]).size;
        return Math.round((intersection / union) * 20); // Scaled to max 20 points
    }

    renderGrid() {
        const grid = document.getElementById("listings-grid");
        grid.innerHTML = "";

        // Apply filters
        const filtered = this.items.filter(item => {
            // Search filter
            if (this.currentFilters.search) {
                const searchLower = this.currentFilters.search.toLowerCase();
                const matchesSearch = item.title.toLowerCase().includes(searchLower) ||
                    item.desc.toLowerCase().includes(searchLower) ||
                    item.location.toLowerCase().includes(searchLower) ||
                    item.category.toLowerCase().includes(searchLower);
                if (!matchesSearch) return false;
            }

            // Category filter
            if (this.currentFilters.category !== "all") {
                if (item.category !== this.currentFilters.category) return false;
            }

            // Location filter
            if (this.currentFilters.location !== "all") {
                if (item.location !== this.currentFilters.location) return false;
            }

            // Status filter
            if (this.currentFilters.status !== "all") {
                if (item.status !== this.currentFilters.status) return false;
            }

            return true;
        });

        if (filtered.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🔍</div>
                    <h3>No items found</h3>
                    <p>Try adjusting your filters, search terms, or report a new item.</p>
                </div>
            `;
            return;
        }

        filtered.forEach(item => {
            const card = document.createElement("div");
            card.className = "item-card";
            card.innerHTML = `
                <div class="item-image-wrapper">
                    <span class="badge badge-${item.resolved ? 'resolved' : item.status}">
                        ${item.resolved ? 'Resolved' : item.status}
                    </span>
                    <span class="item-category-tag">${item.category}</span>
                    <img class="item-image" src="${item.image}" alt="${item.title}" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' fill=\\'%236366f1\\' viewBox=\\'0 0 100 100\\'><rect width=\\'100\\' height=\\'100\\' fill=\\'%231e293b\\'/><text x=\\'50%25\\' y=\\'50%25\\' dominant-baseline=\\'middle\\' text-anchor=\\'middle\\' fill=\\'%236b7280\\'>No Image</text></svg>'">
                </div>
                <div class="item-content">
                    <h3 class="item-title">${item.title}</h3>
                    <p class="item-desc">${item.desc}</p>
                    <div class="item-metadata">
                        <div class="item-meta-item">
                            <svg fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                            <span>${item.location}</span>
                        </div>
                        <div class="item-meta-item">
                            <svg fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                            <span>${this.formatDate(item.date)}</span>
                        </div>
                    </div>
                </div>
            `;
            card.addEventListener("click", () => this.openDetailsModal(item));
            grid.appendChild(card);
        });
    }

    renderStats() {
        const lost = this.items.filter(item => item.status === "lost" && !item.resolved).length;
        const found = this.items.filter(item => item.status === "found" && !item.resolved).length;
        const resolved = this.items.filter(item => item.resolved).length;

        document.getElementById("stat-lost-count").innerText = lost;
        document.getElementById("stat-found-count").innerText = found;
        document.getElementById("stat-resolved-count").innerText = resolved;
    }

    openDetailsModal(item) {
        const modal = document.getElementById("modal-details");
        document.getElementById("details-modal-title").innerText = `${item.status === 'lost' ? 'Lost' : 'Found'} Item Details`;
        document.getElementById("details-title").innerText = item.title;
        document.getElementById("details-desc").innerText = item.desc;
        document.getElementById("details-location").innerText = item.location;
        document.getElementById("details-date").innerText = this.formatDate(item.date);
        document.getElementById("details-img").src = item.image;

        // Tags
        const badge = document.getElementById("details-badge");
        badge.className = `badge badge-${item.resolved ? 'resolved' : item.status}`;
        badge.innerText = item.resolved ? 'Resolved' : item.status;

        document.getElementById("details-category-tag").innerText = item.category;

        // Reward (Lost only)
        const rewardRow = document.getElementById("details-reward-row");
        if (item.status === "lost" && item.reward) {
            rewardRow.style.display = "flex";
            document.getElementById("details-reward").innerText = item.reward;
        } else {
            rewardRow.style.display = "none";
        }

        // Storage Location (Found only)
        const storageRow = document.getElementById("details-storage-row");
        if (item.status === "found" && item.storage) {
            storageRow.style.display = "flex";
            document.getElementById("details-storage").innerText = item.storage;
        } else {
            storageRow.style.display = "none";
        }

        // Contact Button Mailto
        const contactBtn = document.getElementById("details-contact-btn");
        const subject = encodeURIComponent(`KIU Find Match - Inquiry about ${item.title}`);
        const bodyText = encodeURIComponent(`Hi ${item.contactName},\n\nI am contacting you regarding the "${item.title}" reported on KIU Find (reported at ${item.location}).\n\nLet's coordinate to reunite the item!`);
        contactBtn.href = `mailto:${item.contactEmail}?subject=${subject}&body=${bodyText}`;
        contactBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
            Contact ${item.status === 'lost' ? 'Owner' : 'Finder'} (${item.contactName})
        `;

        // Resolve Button Action
        const resolveBtn = document.getElementById("details-resolve-btn");
        if (item.resolved) {
            resolveBtn.style.display = "none";
        } else {
            resolveBtn.style.display = "block";
            // Re-bind click event to prevent duplicates
            resolveBtn.onclick = () => {
                item.resolved = true;
                this.saveToStorage();
                this.renderStats();
                this.renderGrid();
                modal.classList.remove("active");
                this.showToast("Congratulations! Item marked as successfully returned.", "success");
            };
        }

        modal.classList.add("active");
    }

    renderMatchesDrawer(matches, newItem) {
        const list = document.getElementById("drawer-match-list");
        list.innerHTML = "";

        matches.forEach(match => {
            const card = document.createElement("div");
            card.className = "match-card";
            card.innerHTML = `
                <div class="match-thumb">
                    <img src="${match.item.image}" alt="${match.item.title}">
                </div>
                <div class="match-info">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                        <h4 class="match-card-title">${match.item.title}</h4>
                        <span class="match-score">${match.score}% Match</span>
                    </div>
                    <div class="match-meta">
                        📍 ${match.item.location} | 📅 ${this.formatDate(match.item.date)}
                    </div>
                </div>
            `;
            
            card.addEventListener("click", () => {
                this.toggleDrawer(false);
                setTimeout(() => {
                    this.openDetailsModal(match.item);
                }, 300);
            });

            list.appendChild(card);
        });

        this.toggleDrawer(true);
    }

    toggleDrawer(show) {
        const drawer = document.getElementById("drawer-matches");
        const backdrop = document.getElementById("drawer-backdrop");
        if (show) {
            drawer.classList.add("active");
            backdrop.classList.add("active");
        } else {
            drawer.classList.remove("active");
            backdrop.classList.remove("active");
        }
    }

    showToast(message, type = "info") {
        const container = document.getElementById("toast-container");
        const toast = document.createElement("div");
        toast.className = `toast toast-${type}`;
        
        let icon = "🔔";
        if (type === "success") icon = "✅";
        if (type === "error") icon = "❌";

        toast.innerHTML = `
            <span>${icon}</span>
            <span>${message}</span>
        `;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = "slideInToast 0.2s reverse forwards";
            setTimeout(() => {
                toast.remove();
            }, 200);
        }, 3500);
    }

    formatDate(dateStr) {
        if (!dateStr) return "";
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateStr).toLocaleDateString('en-US', options);
    }
}

// Instantiate the App on window load
window.addEventListener("DOMContentLoaded", () => {
    window.app = new UniFindApp();
});
