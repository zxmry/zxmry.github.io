---
# Edit the text below. Anything in [ brackets ] shows on the site as a grey placeholder.
# Facts come from ~/Documents/FYP (README.md, config.py, models/results_real.json)
# and ~/Documents/FYP Document/GreenPath_FYP2_Full_Report.docx.
order: 3
project: greenpath
label: "Final Year Project"
title: "GreenPath"
summary: "A web app that finds a shorter order for a day's delivery stops, for small courier businesses and independent drivers in the Klang Valley, and shows the distance, fuel money and CO₂ it saves."
role: "Team of two. I built the frontend, the Flask backend, the Genetic Algorithm and the RL research."
timeline: "Two semesters (FYP1 and FYP2)"
stack: "Python, Flask, SQLite, OSRM, Leaflet.js, Stable-Baselines3"
media: "[ 30–60 second demo GIF: entering stops and seeing the optimised route on the map ]"

card:
  image: "[ Screenshot: GreenPath main screen ]"
  blurb: "Small couriers and independent drivers in the Klang Valley type in their stops, and GreenPath finds a shorter route using real road distances, then shows the fuel money and CO₂ saved."
  resultLabel: "My part"
  result: "The frontend, the Flask backend, the Genetic Algorithm route solver and the reinforcement learning research."
  stack: "Python · Flask · Genetic Algorithm · OSRM · Leaflet.js"

problem: "SME couriers and independent riders in the Klang Valley do many stops a day, and a bad stop order wastes distance, fuel and time. [ check: add one sentence on how they plan routes today, from your FYP research ]"
diagram: "[ Simple diagram: addresses → coordinates (Nominatim) → road distances (OSRM) → Genetic Algorithm → best order → map + savings ]"
howItWorks: "The driver types in addresses. GreenPath turns them into coordinates with OpenStreetMap's Nominatim and gets real road distances between every pair of stops from OSRM. A Genetic Algorithm then searches for the shortest order: it keeps a population of 100 routes, mixes good ones together, makes small random swaps, and repeats for 50 generations. The result is shown on a Leaflet map next to the original order, with time, fuel cost and CO₂ worked out for the driver's own vehicle."
decisions:
  - title: "Different numbers for each vehicle."
    text: "In FYP1 every vehicle used the same speed, CO₂ rate and fuel use, so a motorcycle and a van got identical results. In FYP2 each vehicle has its own values: for example 0.06 kg of CO₂ per km for a motorcycle against 0.35 for a van."
  - title: "Live fuel prices, with a fallback."
    text: "FYP1 used a fixed RM 1.99 a litre. FYP2 pulls the weekly RON95, RON97 and Diesel prices from data.gov.my, and falls back to default prices if the API is down, so the app still works."
  - title: "Time windows as a check, not a rule."
    text: "Drivers can set an earliest and latest arrival time per stop. The GA still optimises distance only, and the app then tells the driver which stops would be on time, early or late. Making them hard rules needs a different, harder problem (VRPTW), which we left for future work."
wentWrong:
  title: "My reinforcement learning agent lost to random guessing"
  text: "For FYP2 I tested whether a Deep Q-Network could replace the Genetic Algorithm. I built a training environment from the real Klang Valley road distances, and during training the reward clearly went up, so it looked like it was learning. But on a 5-stop test route the DQN averaged 95.9 km, worse than picking a random order (89.7 km), while the GA found 68.3 km. The lesson: a rising reward isn't the same as a good answer. DQN is built for problems that change over time, and a small fixed routing problem is exactly what evolutionary search is good at. So the GA stayed in the app, and the RL work became a research finding instead."
results:
  - value: "24% shorter"
    label: "GA route vs the average random order on a 5-stop Klang Valley test (68.3 km vs 89.7 km)"
  - value: "68.3 vs 95.9 km"
    label: "Genetic Algorithm vs the DQN agent on the same 5 stops"
nextTime: "Make time windows a real constraint inside the optimiser (VRPTW) instead of a check afterwards. I'd also use the road-network graph I already build to try a Graph Neural Network, which was the original long-term idea."
---
