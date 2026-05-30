
let globalArtworksMemory = JSON.parse(localStorage.getItem('artworks_db_v2')) || [];
let publicSquareMessages = JSON.parse(localStorage.getItem('square_messages_v2')) || [];
let liveStoriesFeed = JSON.parse(localStorage.getItem('stories_db_v2')) || [];
let directPrivateConversations = JSON.parse(localStorage.getItem('p2p_chat_db')) || {};
let trackingSystemAccountsCount = parseInt(localStorage.getItem('total_accounts_registered')) || 1;

let activeUserIdentity = JSON.parse(localStorage.getItem('user_identity_v2')) || { 
    name: "Guest Creator", 
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150", 
    followers: 0, 
    following: 0,
    isFollowed: false,
    likedPostsArray: [], 
    instaUrl: "",
    pinUrl: ""
};

let currentlyViewedExhibitArtworkId = null;
let currentTourIndex = 0;
let baseActiveCategoryFilter = "All";
let operationalSearchQueryString = "";


function commitStateToBrowserStorage() {
    localStorage.setItem('artworks_db_v2', JSON.stringify(globalArtworksMemory));
    localStorage.setItem('square_messages_v2', JSON.stringify(publicSquareMessages));
    localStorage.setItem('user_identity_v2', JSON.stringify(activeUserIdentity));
    localStorage.setItem('stories_db_v2', JSON.stringify(liveStoriesFeed));
    localStorage.setItem('p2p_chat_db', JSON.stringify(directPrivateConversations));
    localStorage.setItem('total_accounts_registered', trackingSystemAccountsCount.toString());
}


function formatHumanRelativeTime(timestamp) {
    const deltaMs = Date.now() - timestamp;
    const deltaSecs = Math.floor(deltaMs / 1000);
    const deltaMins = Math.floor(deltaSecs / 60);
    const deltaHours = Math.floor(deltaMins / 60);
    const deltaDays = Math.floor(deltaHours / 24);

    if (deltaSecs < 60) return "Just now";
    if (deltaMins < 60) return `${deltaMins}m ago`;
    if (deltaHours < 24) return `${deltaHours}h ago`;
    return `${deltaDays}d ago`;
}


function navigateTo(targetViewId) {
    document.querySelectorAll('.view-panel').forEach(panel => panel.classList.remove('active'));
    
    const requestedPanel = document.getElementById(targetViewId + '-view');
    if (requestedPanel) {
        requestedPanel.classList.add('active');
        window.scrollTo(0, 0);
    }

    if (targetViewId === 'home') { runVirtualTourLoader(); syncGlobalRegistrationCounters(); assembleStoryRailComponents(); }
    if (targetViewId === 'gallery') buildGalleryDisplay();
    if (targetViewId === 'square') renderSquareMessageWall();
    if (targetViewId === 'profile') loadProfileInterfaceValues();
    if (targetViewId === 'studio') initStudioCanvasEngine();
}

function toggleThemeMode() {
    const currentTheme = document.body.getAttribute('data-theme');
    const targetTheme = (currentTheme === 'dark') ? 'light' : 'dark';
    document.body.setAttribute('data-theme', targetTheme);
    
    const icon = document.getElementById('theme-toggle-btn').querySelector('i');
    icon.className = (targetTheme === 'dark') ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
}

function displayUploadConfirmationText(fileInputRef, targetFeedbackId) {
    const feedbackBox = document.getElementById(targetFeedbackId);
    if(fileInputRef.files && fileInputRef.files[0]) {
        feedbackBox.innerText = `Selected: ${fileInputRef.files[0].name}`;
    } else {
        feedbackBox.innerText = "";
    }
}


function handleGlobalSearchExecution(queryValue) {
    operationalSearchQueryString = queryValue.toLowerCase().trim();
    
   
    const hSearch = document.getElementById('home-search-field');
    const gSearch = document.getElementById('gallery-search-field');
    if(hSearch) hSearch.value = queryValue;
    if(gSearch) gSearch.value = queryValue;


    buildGalleryDisplay();
}


function loadProfileInterfaceValues() {
    document.getElementById('profile-name-display').innerText = activeUserIdentity.name;
    document.getElementById('profile-avatar-display').src = activeUserIdentity.avatar;
    document.getElementById('nav-profile-tag').innerText = activeUserIdentity.name;
    

    document.getElementById('profile-follower-count').innerText = activeUserIdentity.followers || 0;
    document.getElementById('profile-following-count').innerText = activeUserIdentity.following || 0;

    document.getElementById('input-artist-username').value = (activeUserIdentity.name !== "Guest Creator") ? activeUserIdentity.name : "";
    document.getElementById('input-social-insta').value = activeUserIdentity.instaUrl || "";
    document.getElementById('input-social-pin').value = activeUserIdentity.pinUrl || "";

    const instaAnchor = document.getElementById('lnk-insta');
    const pinAnchor = document.getElementById('lnk-pinterest');

    if(activeUserIdentity.instaUrl) { instaAnchor.href = activeUserIdentity.instaUrl; instaAnchor.style.display = "flex"; } else { instaAnchor.style.display = "none"; }
    if(activeUserIdentity.pinUrl) { pinAnchor.href = activeUserIdentity.pinUrl; pinAnchor.style.display = "flex"; } else { pinAnchor.style.display = "none"; }

    const followBtn = document.getElementById('profile-follow-action-btn');
    if(activeUserIdentity.isFollowed) {
        followBtn.classList.add('following-active');
        followBtn.innerHTML = `<i class="fa-solid fa-user-check"></i> Following Hub`;
    } else {
        followBtn.classList.remove('following-active');
        followBtn.innerHTML = `<i class="fa-solid fa-user-plus"></i> Follow Artist`;
    }
    calculateDashboardMetrics();
}

function toggleMockFollowerCount() {
    if(activeUserIdentity.isFollowed) {
        activeUserIdentity.followers = Math.max(0, (activeUserIdentity.followers || 0) - 1);
        activeUserIdentity.isFollowed = false;
    } else {
        activeUserIdentity.followers = (activeUserIdentity.followers || 0) + 1;
        activeUserIdentity.isFollowed = true;
    }
    commitStateToBrowserStorage();
    loadProfileInterfaceValues();
}

function calculateDashboardMetrics() {
    const userExhibitsList = globalArtworksMemory.filter(a => a.authorNode === activeUserIdentity.name);
    document.getElementById('metric-total-posts').innerText = userExhibitsList.length;
}

function registerArtistProfile() {
    const inputName = document.getElementById('input-artist-username').value.trim();
    if (!inputName) return alert("Please map a valid display name.");
    
    if (activeUserIdentity.name === "Guest Creator" && inputName !== "Guest Creator") {
        trackingSystemAccountsCount += 1;
    }

    activeUserIdentity.name = inputName;
    activeUserIdentity.instaUrl = document.getElementById('input-social-insta').value.trim();
    activeUserIdentity.pinUrl = document.getElementById('input-social-pin').value.trim();

    commitStateToBrowserStorage();
    loadProfileInterfaceValues();
    syncGlobalRegistrationCounters();
    alert("Profile saved!");
}

function processAvatarChange(event) {
    const reader = new FileReader();
    reader.onload = function() {
        activeUserIdentity.avatar = reader.result;
        commitStateToBrowserStorage();
        loadProfileInterfaceValues();
    };
    if(event.target.files[0]) reader.readAsDataURL(event.target.files[0]);
}

function syncGlobalRegistrationCounters() {
    document.getElementById('global-accounts-counter').innerText = trackingSystemAccountsCount;
    document.getElementById('global-artworks-counter').innerText = globalArtworksMemory.length;
}


function buildGalleryDisplay() {
    const targetGrid = document.getElementById('gallery-grid-target');
    if (!targetGrid) return;

    let filteredSet = globalArtworksMemory.filter(art => {
        const matchesCategory = (baseActiveCategoryFilter === 'All') || (art.categoryGroup === baseActiveCategoryFilter);
        const matchesSearch = art.titleText.toLowerCase().includes(operationalSearchQueryString) || 
                              art.authorNode.toLowerCase().includes(operationalSearchQueryString) ||
                              art.categoryGroup.toLowerCase().includes(operationalSearchQueryString);
        return matchesCategory && matchesSearch;
    });

    if (filteredSet.length === 0) {
        targetGrid.innerHTML = `<div class="empty-view-notification">No real artifacts match your selection parameters. Go to your Hub to upload your work!</div>`;
        return;
    }

    targetGrid.innerHTML = filteredSet.map(art => `
        <div class="art-card" onclick="launchArtExhibitDetailedViewer(${art.idRecord})">
            ${art.authorNode === activeUserIdentity.name ? `<button class="card-remove-overlay-btn" onclick="removeArtworkNodeFromExhibition(event, ${art.idRecord})">&times;</button>` : ''}
            <img src="${art.urlLocation}">
            <div class="card-info">
                <div class="card-info-header">
                    <h3>${art.titleText}</h3>
                    <span class="runtime-timestamp-stamp">${formatHumanRelativeTime(art.timestampCreated)}</span>
                </div>
                <p>By: <strong>${art.authorNode}</strong></p>
            </div>
        </div>
    `).join('');
}

function filterGallery(scope, btnRef) {
    document.querySelectorAll('.pill').forEach(pill => pill.classList.remove('active'));
    btnRef.classList.add('active');
    baseActiveCategoryFilter = scope;
    buildGalleryDisplay();
}

function handleNewArtUpload() {
    const title = document.getElementById('form-title').value.trim();
    const caption = document.getElementById('form-caption').value.trim();
    const category = document.getElementById('form-category').value;
    const fileSelector = document.getElementById('form-image-file');

    if (!title) return alert("Please specify a valid artwork title.");
    if (!fileSelector.files || !fileSelector.files[0]) return alert("Please choose an image file from your device.");

    const reader = new FileReader();
    reader.onload = function() {
        globalArtworksMemory.push({
            idRecord: Date.now(),
            timestampCreated: Date.now(),
            titleText: title,
            captionText: caption || "No explicit notes provided by the artist.",
            categoryGroup: category,
            urlLocation: reader.result, 
            authorNode: activeUserIdentity.name,
            likes: 0,
            comments: [],
            links: { insta: activeUserIdentity.instaUrl, pin: activeUserIdentity.pinUrl }
        });

        document.getElementById('form-title').value = "";
        document.getElementById('form-caption').value = "";
        fileSelector.value = "";
        document.getElementById('artwork-file-feedback').innerText = "";

        commitStateToBrowserStorage();
        runVirtualTourLoader();
        syncGlobalRegistrationCounters();
        alert("Artwork published live!");
        navigateTo('gallery');
    };
    reader.readAsDataURL(fileSelector.files[0]);
}

function removeArtworkNodeFromExhibition(event, targetRecordId) {
    event.stopPropagation();
    if (!confirm("Remove this masterpiece from the exhibition?")) return;

    globalArtworksMemory = globalArtworksMemory.filter(art => art.idRecord !== targetRecordId);
    commitStateToBrowserStorage();
    buildGalleryDisplay();
    runVirtualTourLoader();
    syncGlobalRegistrationCounters();
}


function runVirtualTourLoader() {
    const carouselBox = document.getElementById('spotlight-carousel-card');
    if(!carouselBox) return;

    if(globalArtworksMemory.length === 0) {
        carouselBox.innerHTML = `<div class="empty-view-notification" style="border:none;">The live spotlight is currently waiting for submissions. Upload an image to get started.</div>`;
        return;
    }

    if(currentTourIndex >= globalArtworksMemory.length) currentTourIndex = 0;
    if(currentTourIndex < 0) currentTourIndex = globalArtworksMemory.length - 1;

    const targetArt = globalArtworksMemory[currentTourIndex];
    carouselBox.innerHTML = `
        <div class="tour-media-frame" onclick="launchArtExhibitDetailedViewer(${targetArt.idRecord})" style="cursor:pointer;">
            <img src="${targetArt.urlLocation}">
        </div>
        <div class="tour-caption-frame">
            <span class="live-badge" style="background:rgba(214,175,55,0.1); color:var(--gold); padding:4px 12px; border-radius:30px; font-size:0.75rem; font-weight:700; width:fit-content; margin-bottom:1rem;"><i class="fa-solid fa-circle" style="font-size:0.5rem; margin-right:6px; color:#e74c3c;"></i> COMMUNITY SPOTLIGHT</span>
            <div class="title-timestamp-row">
                <h3>${targetArt.titleText}</h3>
                <span class="runtime-timestamp-stamp">${formatHumanRelativeTime(targetArt.timestampCreated)}</span>
            </div>
            <p class="author-byline" style="margin-top:5px;">By: ${targetArt.authorNode}</p>
            <div class="tour-controls">
                <button onclick="advanceVirtualTour(-1)"><i class="fa-solid fa-chevron-left"></i> Previous</button>
                <button onclick="advanceVirtualTour(1)">Next Piece <i class="fa-solid fa-chevron-right"></i></button>
            </div>
        </div>
    `;
}

function advanceVirtualTour(direction) {
    currentTourIndex += direction;
    runVirtualTourLoader();
}


let canvasElement, contextFrame;
let dynamicDrawingActive = false;

function initStudioCanvasEngine() {
    canvasElement = document.getElementById('studio-sketchpad');
    contextFrame = canvasElement.getContext('2d');
    
    canvasElement.onmousedown = (e) => { dynamicDrawingActive = true; drawPathTrace(e); };
    canvasElement.onmousemove = (e) => drawPathTrace(e);
    window.onmouseup = () => { dynamicDrawingActive = false; contextFrame.beginPath(); };
}

function drawPathTrace(event) {
    if(!dynamicDrawingActive) return;
    
    const boundaries = canvasElement.getBoundingClientRect();
    const brushColor = document.getElementById('canvas-color-picker').value;
    const brushThickness = document.getElementById('canvas-brush-slider').value;

    contextFrame.lineWidth = brushThickness;
    contextFrame.lineCap = 'round';
    contextFrame.strokeStyle = brushColor;

    contextFrame.lineTo(event.clientX - boundaries.left, event.clientY - boundaries.top);
    contextFrame.stroke();
    contextFrame.beginPath();
    contextFrame.moveTo(event.clientX - boundaries.left, event.clientY - boundaries.top);
}

function clearStudioCanvas() {
    if(confirm("Clear this canvas?")) {
        contextFrame.clearRect(0, 0, canvasElement.width, canvasElement.height);
    }
}

function exportCanvasToExhibition() {
    const titlePrompt = prompt("Give this sketch a title to publish it:");
    if(!titlePrompt) return;

    globalArtworksMemory.push({
        idRecord: Date.now(),
        timestampCreated: Date.now(),
        titleText: titlePrompt.trim(),
        captionText: "A quick pattern draft created in the Digital Sketchpad Studio.",
        categoryGroup: "Sketches & Pencil",
        urlLocation: canvasElement.toDataURL(),
        authorNode: activeUserIdentity.name,
        likes: 0,
        comments: [],
        links: { insta: activeUserIdentity.instaUrl, pin: activeUserIdentity.pinUrl }
    });

    commitStateToBrowserStorage();
    alert("Sketch published successfully!");
    navigateTo('gallery');
}


function openDirectHardwareStorySelector() {
    document.getElementById('direct-hardware-story-ingestion-control').click();
}

function assembleStoryRailComponents() {
    const railTarget = document.getElementById('story-rail-target');
    if (!railTarget) return;

    let dynamicPayload = `
        <div class="story-node" onclick="openDirectHardwareStorySelector()">
            <div class="story-ring user-add-node"><i class="fa-solid fa-plus"></i></div>
            <span>Add Story</span>
        </div>
    `;

    liveStoriesFeed.forEach((node, index) => {
        dynamicPayload += `
            <div class="story-node">
                <button class="story-node-delete-trigger" onclick="event.stopPropagation(); removeStoryNodeInstance(${node.uuid})">&times;</button>
                <div class="story-ring" onclick="triggerStoryPlayer(${index})"><img src="${node.mediaUrl}"></div>
                <span>${node.authorNode}</span>
            </div>
        `;
    });
    railTarget.innerHTML = dynamicPayload;
}

function processDirectHardwareStoryIngestion(event) {
    if(!event.target.files || !event.target.files[0]) return;
    
    const reader = new FileReader();
    reader.onload = function() {
        liveStoriesFeed.push({
            uuid: Date.now(),
            timestampCreated: Date.now(),
            authorNode: activeUserIdentity.name,
            mediaUrl: reader.result
        });
        commitStateToBrowserStorage();
        assembleStoryRailComponents();
        alert("Story frame added!");
    };
    reader.readAsDataURL(event.target.files[0]);
}

function removeStoryNodeInstance(storyUuid) {
    if(!confirm("Are you sure you want to delete this story frame?")) return;
    liveStoriesFeed = liveStoriesFeed.filter(story => story.uuid !== storyUuid);
    commitStateToBrowserStorage();
    assembleStoryRailComponents();
}

let storyTimerLoop;
function triggerStoryPlayer(index) {
    const targetStory = liveStoriesFeed[index];
    if(!targetStory) return;

    const overlay = document.getElementById('story-viewer-overlay');
    const ticker = document.getElementById('story-ticker-line');
    
    document.getElementById('story-main-image-render').src = targetStory.mediaUrl;
    document.getElementById('story-author-display-tag').innerText = targetStory.authorNode;
    document.getElementById('story-timestamp-display-tag').innerText = formatHumanRelativeTime(targetStory.timestampCreated);
    
    overlay.style.display = 'flex';
    ticker.style.width = '0%';

    let count = 0;
    clearInterval(storyTimerLoop);
    storyTimerLoop = setInterval(() => {
        if (count >= 100) { closeStoryViewer(); } 
        else { count++; ticker.style.width = count + '%'; }
    }, 45);
}

function closeStoryViewer() {
    document.getElementById('story-viewer-overlay').style.display = 'none';
    clearInterval(storyTimerLoop);
}


function launchArtExhibitDetailedViewer(id) {
    currentlyViewedExhibitArtworkId = id;
    const art = globalArtworksMemory.find(a => a.idRecord === id);
    if (!art) return;

    document.getElementById('modal-art-image').src = art.urlLocation;
    document.getElementById('modal-art-title').innerText = art.titleText;
    document.getElementById('modal-art-timestamp').innerText = formatHumanRelativeTime(art.timestampCreated);
    document.getElementById('modal-art-category').innerText = art.categoryGroup;
    document.getElementById('modal-art-author').innerText = art.authorNode;
    document.getElementById('modal-art-caption').innerText = art.captionText;
    document.getElementById('modal-like-count').innerText = art.likes || 0;

    const socialsContainer = document.getElementById('modal-artist-socials-target');
    socialsContainer.innerHTML = "";
    if(art.links) {
        if(art.links.insta) socialsContainer.innerHTML += `<a href="${art.links.insta}" target="_blank" class="social-network-anchor"><i class="fa-brands fa-instagram"></i></a>`;
        if(art.links.pin) socialsContainer.innerHTML += `<a href="${art.links.pin}" target="_blank" class="social-network-anchor"><i class="fa-brands fa-pinterest"></i></a>`;
    }

    const likeActionBtn = document.getElementById('modal-like-action-trigger');
    if(!activeUserIdentity.likedPostsArray) activeUserIdentity.likedPostsArray = [];
    
    if(activeUserIdentity.likedPostsArray.includes(id)) {
        likeActionBtn.disabled = true;
        likeActionBtn.style.color = "var(--gold)";
        likeActionBtn.innerHTML = `<i class="fa-solid fa-heart"></i> Liked`;
    } else {
        likeActionBtn.disabled = false;
        likeActionBtn.style.color = "var(--text-primary)";
        likeActionBtn.innerHTML = `<i class="fa-solid fa-heart"></i> <span id="modal-like-count">${art.likes}</span> Likes`;
    }

    renderModalCommentsFeed(art.comments);
    document.getElementById('global-art-viewer-modal').style.display = 'flex';
}

function closeArtExhibitModal() {
    document.getElementById('global-art-viewer-modal').style.display = 'none';
    currentlyViewedExhibitArtworkId = null;
}

function handleLikeIncrement() {
    if (!currentlyViewedExhibitArtworkId) return;
    
    if(!activeUserIdentity.likedPostsArray) activeUserIdentity.likedPostsArray = [];
    if(activeUserIdentity.likedPostsArray.includes(currentlyViewedExhibitArtworkId)) return;

    const art = globalArtworksMemory.find(a => a.idRecord === currentlyViewedExhibitArtworkId);
    if (art) {
        art.likes = (art.likes || 0) + 1;
        activeUserIdentity.likedPostsArray.push(currentlyViewedExhibitArtworkId);
        
        commitStateToBrowserStorage();
        calculateDashboardMetrics();
        launchArtExhibitDetailedViewer(currentlyViewedExhibitArtworkId);
    }
}

function renderModalCommentsFeed(commentsArray) {
    const box = document.getElementById('modal-comments-feed');
    if (!commentsArray || commentsArray.length === 0) {
        box.innerHTML = `<div style="color:var(--text-secondary); font-size:0.85rem; font-style:italic;">No comments yet. Start the conversation!</div>`;
        return;
    }
    box.innerHTML = commentsArray.map(c => `
        <div class="comment-node">
            <div><strong>${c.by}:</strong> <span>${c.text}</span></div>
            <small style="color:var(--text-secondary); font-size:0.7rem;">${formatHumanRelativeTime(c.timestamp)}</small>
        </div>
    `).join('');
}

function submitNewCommentToExhibit() {
    const input = document.getElementById('modal-new-comment-input');
    if (!input.value.trim() || !currentlyViewedExhibitArtworkId) return;

    const art = globalArtworksMemory.find(a => a.idRecord === currentlyViewedExhibitArtworkId);
    if (art) {
        if (!art.comments) art.comments = [];
        art.comments.push({ 
            by: activeUserIdentity.name, 
            text: input.value.trim(),
            timestamp: Date.now()
        });
        
        input.value = "";
        commitStateToBrowserStorage();
        renderModalCommentsFeed(art.comments);
    }
}

// --- PLATFORM AUDIT REPORT LOGS ---
function openReasonedAuditReportModal() {
    document.getElementById('reasoned-report-modal-overlay').style.display = 'flex';
}

function closeReasonedAuditReportModal() {
    document.getElementById('reasoned-report-modal-overlay').style.display = 'none';
    document.getElementById('report-reason-narrative').value = "";
}

function submitReasonedIncidentAuditLog() {
    const selectedReason = document.getElementById('report-reason-dropdown').value;
    alert(`Report filed successfully.\nReason Category: ${selectedReason}\nPlatform moderators will review this piece against our guidelines.`);
    closeReasonedAuditReportModal();
}


function openDirectMessageTerminalFromProfile() {
    const targetArtistName = activeUserIdentity.name;
    document.getElementById('dm-modal-title-display').innerText = `Chat with ${targetArtistName}`;
    document.getElementById('direct-message-terminal-modal').style.display = 'flex';
    renderDirectMessagesFeed();
}

function closeDirectMessageTerminal() {
    document.getElementById('direct-message-terminal-modal').style.display = 'none';
    document.getElementById('dm-terminal-text-field').value = "";
}

function renderDirectMessagesFeed() {
    const targetArtistName = activeUserIdentity.name;
    const conversationWall = document.getElementById('dm-conversation-wall');
    
    if(!directPrivateConversations[targetArtistName]) {
        directPrivateConversations[targetArtistName] = [];
    }

    const messages = directPrivateConversations[targetArtistName];
    if(messages.length === 0) {
        conversationWall.innerHTML = `<div style="color:var(--text-secondary); text-align:center; padding:2rem 0; font-size:0.88rem; font-style:italic;">No messages here yet. Use the dropdown above to test talking back and forth as different artists!</div>`;
        return;
    }

    conversationWall.innerHTML = messages.map(m => `
        <div style="margin-bottom:12px; background:var(--card-bg); padding:10px 14px; border-radius:10px; border:1px solid var(--border-line);">
            <div style="display:flex; justify-content:space-between; font-size:0.8rem; margin-bottom:4px;">
                <strong style="color:${m.sender === 'You' ? 'var(--text-primary)' : 'var(--gold)'};">${m.sender}</strong>
                <span style="color:var(--text-secondary);">${formatHumanRelativeTime(m.timestamp)}</span>
            </div>
            <p style="font-size:0.92rem; color:var(--text-primary);">${m.text}</p>
        </div>
    `).join('');
    conversationWall.scrollTop = conversationWall.scrollHeight;
}

function dispatchDirectPrivateMessageInstance() {
    const inputField = document.getElementById('dm-terminal-text-field');
    const msgText = inputField.value.trim();
    if(!msgText) return;

    const targetArtistName = activeUserIdentity.name;
    const selectedSenderIdentity = document.getElementById('chat-sender-identity-select').value;
    
    // Set actual display identity label based on testing perspective switch selection
    const calculatedSenderLabel = (selectedSenderIdentity === 'You') ? 'You' : targetArtistName;

    if(!directPrivateConversations[targetArtistName]) {
        directPrivateConversations[targetArtistName] = [];
    }

    directPrivateConversations[targetArtistName].push({
        sender: calculatedSenderLabel,
        text: msgText,
        timestamp: Date.now()
    });

    inputField.value = "";
    commitStateToBrowserStorage();
    renderDirectMessagesFeed();
}


function publishSquareMessage() {
    const field = document.getElementById('square-message-input');
    if (!field.value.trim()) return;

    publicSquareMessages.push({ 
        idTimestamp: Date.now(), 
        payloadMessageString: field.value.trim(), 
        originSenderNodeName: activeUserIdentity.name 
    });
    field.value = "";
    commitStateToBrowserStorage();
    renderSquareMessageWall();
}

function renderSquareMessageWall() {
    const wall = document.getElementById('message-wall');
    if (!wall) return;

    if (publicSquareMessages.length === 0) {
        wall.innerHTML = `<div style="color:var(--text-secondary); text-align:center; padding:4rem 0; font-style:italic;">The message board is empty. Write something to start a conversation!</div>`;
        return;
    }

    wall.innerHTML = publicSquareMessages.map(m => `
        <div class="message-bubble">
            <strong>${m.originSenderNodeName}</strong>
            <span class="forum-timestamp">${formatHumanRelativeTime(m.idTimestamp)}</span>
            <p style="margin-top:6px; font-size:0.95rem; line-height:1.4;">${m.payloadMessageString}</p>
            ${m.originSenderNodeName === activeUserIdentity.name ? `
            <div class="bubble-controls">
                <button class="edit" onclick="modifySquareMessage(${m.idTimestamp})">Edit</button>
                <button class="delete" onclick="removeSquareMessage(${m.idTimestamp})">Delete</button>
            </div>` : ''}
        </div>
    `).join('');
    wall.scrollTop = wall.scrollHeight;
}

function removeSquareMessage(id) {
    publicSquareMessages = publicSquareMessages.filter(m => m.idTimestamp !== id);
    commitStateToBrowserStorage();
    renderSquareMessageWall();
}

function modifySquareMessage(id) {
    const msg = publicSquareMessages.find(m => m.idTimestamp === id);
    const updated = prompt("Modify current discussion string entry:", msg.payloadMessageString);
    if (updated && updated.trim() !== "") {
        msg.payloadMessageString = updated.trim();
        commitStateToBrowserStorage();
        renderSquareMessageWall();
    }
}

function clearLocalSession() {
    if (confirm("Reset current application session profile states?")) {
        localStorage.clear();
        location.reload();
    }
}


window.onload = function() {
    assembleStoryRailComponents();
    loadProfileInterfaceValues();
    runVirtualTourLoader();
    syncGlobalRegistrationCounters();
    navigateTo('home');
    
    setInterval(() => {
        if (document.getElementById('home-view').classList.contains('active')) runVirtualTourLoader();
        if (document.getElementById('gallery-view').classList.contains('active')) buildGalleryDisplay();
        if (document.getElementById('square-view').classList.contains('active')) renderSquareMessageWall();
    }, 60000);
};