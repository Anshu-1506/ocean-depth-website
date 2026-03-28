# 🌊 Into The Depths

An immersive, cinematic storytelling website that simulates a deep-sea dive from the ocean surface to the mysterious Hadal Zone.

🔗 **Live Demo:** https://ocean-depth-website.vercel.app/

---

## 🚀 Overview

"Into The Depths" is not a traditional website — it is a **scroll-driven experience** where users dive deeper into the ocean as they scroll.

The project focuses on:

* Cinematic storytelling
* Smooth scroll-based animations
* Realistic underwater immersion

As the user scrolls:

* The environment becomes darker
* The mood shifts from calm → mysterious → intense
* Text narrates the journey through ocean depth zones

---

## 🎬 Features

* 🎥 **Scroll-controlled video playback** (smooth transitions)
* 🌊 **Ocean depth journey** (Surface → Sunlight → Twilight → Midnight → Abyss → Hadal)
* ✨ **Cinematic text animations**
* 🔊 **Ambient ocean + bubble sound effects**
* 🌫️ **Depth-based visual effects** (darkness, blur, contrast)
* ⚡ **High-performance rendering**

---

## 🧠 Concept

This project is inspired by:

* Deep-sea exploration documentaries
* Cinematic storytelling experiences
* Awwwards-style interactive websites

The goal was to create a feeling of:

> “Diving into the unknown.”

---

## 🛠️ Tech Stack

* **Frontend:** React (Vite)
* **Styling:** Tailwind CSS
* **Animations:** GSAP (ScrollTrigger), Framer Motion
* **Media:** HTML5 Video + Audio
* **Deployment:** Vercel

---

## ⚙️ How It Works

* Scroll position is mapped to **video playback**
* The entire journey is controlled by a **single merged video**
* GSAP ScrollTrigger synchronizes scroll with animation
* Text appears based on scroll progress
* Audio intensity changes with depth

---

## 📁 Project Structure

```
/public
   ocean-depth.mp4
   /sounds
      ocean-ambient.mp3
      bubbles.mp3

/src
   /components
   /hooks
   App.jsx
```

---

## ▶️ Run Locally

```bash
npm install
npm run dev
```

---

## 📦 Build

```bash
npm run build
```

---

## 🌐 Deployment

Deployed on Vercel:
https://ocean-depth-website.vercel.app/

---

## 🎯 Key Learnings

* Scroll-based animation systems
* Video synchronization with user input
* Performance optimization for media-heavy sites
* Creating immersive UI/UX experiences

---

## 🚀 Future Improvements

* Add 3D elements using Three.js
* Add interactive marine life
* Enhance mobile performance
* Add sound control (mute/unmute UI)

---

## 🙌 Credits

* Inspired by cinematic storytelling websites and deep-sea documentaries
* Built as part of a hackathon project

---

## 💡 Author

**Anshuman Tiwari**
B.Tech CSE | Frontend Developer

---

⭐ If you like this project, feel free to star the repository!
