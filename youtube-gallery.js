(() => {
  const VIDEO_ID_PATTERN = /^[\w-]{11}$/;

  const videoIdFromItem = (item) => {
    try {
      const link = new URL(item.link);
      const videoId = link.searchParams.get("v") || item.guid?.match(/yt:video:([\w-]{11})/)?.[1];
      return VIDEO_ID_PATTERN.test(videoId || "") ? videoId : null;
    } catch {
      return null;
    }
  };

  const createVideoCard = (item, videoId) => {
    const card = document.createElement("article");
    card.className = "youtube-video-card";

    const playButton = document.createElement("button");
    playButton.className = "youtube-video-play";
    playButton.type = "button";
    playButton.setAttribute("aria-label", `Play ${item.title || "YouTube video"}`);

    const thumbnail = document.createElement("img");
    thumbnail.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    thumbnail.alt = "";
    thumbnail.loading = "lazy";
    thumbnail.decoding = "async";

    const playIcon = document.createElement("span");
    playIcon.className = "youtube-video-play-icon";
    playIcon.setAttribute("aria-hidden", "true");
    playIcon.textContent = "\u25B6";
    playButton.append(thumbnail, playIcon);

    playButton.addEventListener("click", () => {
      const player = document.createElement("iframe");
      player.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`;
      player.title = item.title || "YouTube video";
      player.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      player.referrerPolicy = "strict-origin-when-cross-origin";
      player.allowFullscreen = true;
      player.setAttribute("frameborder", "0");
      playButton.replaceWith(player);
    }, { once: true });

    const title = document.createElement("a");
    title.className = "youtube-video-title";
    title.href = `https://www.youtube.com/watch?v=${videoId}`;
    title.target = "_blank";
    title.rel = "noopener noreferrer";
    title.textContent = item.title || "Watch video on YouTube";

    card.append(playButton, title);
    return card;
  };

  const loadGallery = async (gallery) => {
    const channelId = gallery.dataset.channelId;
    if (!channelId || gallery.dataset.loading === "true") return;
    gallery.dataset.loading = "true";

    const feedUrl = new URL("https://www.youtube.com/feeds/videos.xml");
    feedUrl.searchParams.set("channel_id", channelId);
    const apiUrl = new URL("https://api.rss2json.com/v1/api.json");
    apiUrl.searchParams.set("rss_url", feedUrl.href);

    try {
      const response = await fetch(apiUrl.href, { credentials: "omit" });
      if (!response.ok) throw new Error(`Feed request failed (${response.status})`);
      const data = await response.json();
      if (data.status !== "ok" || !Array.isArray(data.items)) throw new Error("The channel feed is unavailable.");

      const videos = data.items
        .map((item) => ({ item, videoId: videoIdFromItem(item) }))
        .filter(({ videoId }) => videoId)
        .slice(0, 6);
      if (!videos.length) throw new Error("No public videos were found.");

      const grid = document.createElement("div");
      grid.className = "youtube-video-grid";
      videos.forEach(({ item, videoId }) => grid.append(createVideoCard(item, videoId)));
      gallery.replaceChildren(grid);
    } catch (error) {
      const status = document.createElement("p");
      status.className = "youtube-gallery-status";
      status.textContent = "Videos are unavailable right now. Visit the channel to watch them.";
      gallery.replaceChildren(status);
      console.error("Could not load YouTube gallery:", error);
    } finally {
      delete gallery.dataset.loading;
    }
  };

  window.initYouTubeGalleries = (root = document) => {
    root.querySelectorAll("[data-youtube-gallery]").forEach((gallery) => void loadGallery(gallery));
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => window.initYouTubeGalleries(), { once: true });
  } else {
    window.initYouTubeGalleries();
  }
})();
