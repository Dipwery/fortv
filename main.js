const video = document.getElementById('videoPlayer');
const titleDisplay = document.getElementById('videoTitle');
const channelListContainer = document.getElementById('channelList');
const searchInput = document.getElementById('channelSearch');

let hls = new Hls();
let currentIdx = -1;
let activeChannels = [];

// চ্যানেল ডাটাবেজ (এখানে আপনার সব চ্যানেল যোগ করুন)
const channels = [
    { name: "BTV", url: "https://owrcovcrpy.gpcdn.net/bpk-tv/1709/output/1709-audio_113392_eng=113200-video=2202800.m3u8", thumb: "https://www.newsbangla24.com/assets/news_images/2024/09/18/BTV-NB.jpg" },
    { name: "channel i", url: "https://tvsen3.b-cdn.net/qUud8Nxs/tracks-v1a1/mono.ts.m3u8", thumb: "https://upload.wikimedia.org/wikipedia/en/thumb/8/88/Channel-i.svg/1280px-Channel-i.svg.png" },
    { name: "news 24", url: "http://198.195.239.50:8095/News24/tracks-v1a1/mono.m3u8", thumb: "https://www.bashundharagroup.com/assets/upload/wallpaper/wallpaper_1525683191.png" },
    { name: "atn news", url: "http://198.195.239.50:8095/bdixbd.net_AtnNews/video.m3u8", thumb: "https://yt3.googleusercontent.com/ceDID2koAfvhvykNroiBjW4SkTrkGVrjFk1EkWRz8SZdhV_dFsCtuJ3w9l0D-y06VgHjvB-WqA=s900-c-k-c0x00ffffff-no-rj" },
    // আরও চ্যানেল এখানে আসবে...
];

activeChannels = [...channels];

// ১. চ্যানেল লিস্ট রেন্ডার করা
function renderChannels(list) {
    channelListContainer.innerHTML = "";
    list.forEach((ch, index) => {
        const btn = document.createElement('button');
        btn.className = `channel-btn ${index === currentIdx ? 'active' : ''}`;
        btn.innerHTML = `<img src="${ch.thumb}" class="channel-icon"> <span>${ch.name}</span>`;
        btn.onclick = () => playStream(index);
        channelListContainer.appendChild(btn);
    });
}

// ২. ভিডিও প্লে ফাংশন
function playStream(index) {
    if (index < 0 || index >= activeChannels.length) return;
    
    currentIdx = index;
    const selected = activeChannels[index];
    titleDisplay.innerText = "প্লে হচ্ছে: " + selected.name;

    if (Hls.isSupported()) {
        hls.destroy();
        hls = new Hls();
        hls.loadSource(selected.url);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, () => video.play());
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = selected.url;
        video.play();
    }
    renderChannels(activeChannels);
    scrollToActive();
}

// ৩. সার্চ ফিল্টার
searchInput.onkeyup = () => {
    const term = searchInput.value.toLowerCase();
    activeChannels = channels.filter(c => c.name.toLowerCase().includes(term));
    renderChannels(activeChannels);
};

// ৪. কীবোর্ড কন্ট্রোল (১২+ ফিচার)
document.onkeydown = (e) => {
    if (document.activeElement === searchInput) return;

    switch(e.key) {
        case "ArrowDown":
        case "ArrowRight":
            e.preventDefault();
            playStream((currentIdx + 1) % activeChannels.length);
            break;
        case "ArrowUp":
        case "ArrowLeft":
            e.preventDefault();
            playStream((currentIdx - 1 + activeChannels.length) % activeChannels.length);
            break;
        case "f":
        case "F":
            video.requestFullscreen ? video.requestFullscreen() : null;
            break;
        case " ":
            e.preventDefault();
            video.paused ? video.play() : video.pause();
            break;
    }
};

function scrollToActive() {
    const activeBtn = document.querySelector('.channel-btn.active');
    if (activeBtn) activeBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ইনিশিয়াল লোড
renderChannels(channels);