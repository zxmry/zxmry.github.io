---
# Edit the text below. Anything in [ brackets ] shows on the site as a grey placeholder.
# Facts come from github.com/zxmry/GreenPathFYP (README.md and code, up to the
# 4 Dec 2026 update), models/results_real.json and the FYP2 report.
order: 3
project: greenpath
label: "Final Year Project"
title: "GreenPath"
summary: "A web app that finds a shorter order for a day's delivery stops, for small courier businesses and independent drivers in the Klang Valley, and shows the distance, fuel money and CO₂ it saves."
role: "Team of two. I built the frontend, the Flask backend, the Genetic Algorithm and the RL research."
timeline: "Two semesters (FYP1 and FYP2)"
stack: "Python, Flask, SQLite / Postgres, OSRM, Leaflet.js, Stable-Baselines3"
media: "[ 30–60 second demo GIF: entering stops and seeing the optimised route on the map ]"

card:
  image: ../../assets/images/greenpath-main.webp
  imageAlt: "GreenPath main screen: a form for adding delivery stops beside a map of Kuala Lumpur"
  blurb: "Small couriers and independent drivers in the Klang Valley type in their stops, and GreenPath finds a shorter route using real road distances, then shows the fuel money and CO₂ saved."
  resultLabel: "My part"
  result: "The frontend, the Flask backend, the Genetic Algorithm route solver and the reinforcement learning research."
  stack: "Python · Flask · Genetic Algorithm · OSRM · Leaflet.js"

problem: "SME couriers and independent riders in the Klang Valley do many stops a day, and a bad stop order wastes distance, fuel and time. [ check: add one sentence on how they plan routes today, from your FYP research ]"
diagram: ../../assets/images/greenpath-diagram.webp
diagramAlt: "Diagram: addresses become coordinates with Nominatim, OSRM gives road distances between every pair of stops, the Genetic Algorithm searches 100 routes over 50 generations for the best order, then the app shows the map and savings."
howItWorks: "The driver types in addresses. GreenPath turns them into coordinates with OpenStreetMap's Nominatim and gets real road distances and driving times between every pair of stops from OSRM. A Genetic Algorithm then searches for the shortest order: it keeps a population of 100 routes, mixes good ones together, makes small random swaps, and repeats for 50 generations. If it can't beat the order the driver typed, it keeps that order, so the app never makes a route worse. The result is shown on a Leaflet map next to the original order, with time, fuel cost and CO₂ worked out for the driver's own vehicle."
decisions:
  - title: "Numbers that match the vehicle and agree with each other."
    text: "In FYP1 every vehicle used the same values and a fixed RM 1.99 a litre, so a motorcycle and a van got identical results. Now there are four vehicles (motorcycle, car, van, truck), each with its own fuel use and traffic factor, and fuel prices come weekly from data.gov.my with a fallback if the API is down. CO₂ is worked out from the fuel actually burned, so the CO₂ and fuel cost can never disagree: about 0.09 kg per km for a motorcycle against 0.32 for a van."
  - title: "Checking the GA against the perfect answer."
    text: "A Genetic Algorithm gives a good route, not a guaranteed best one. For up to 10 stops the exact best route can be found instantly with the Held-Karp algorithm, so the app computes it too and reports how far the GA's route is from it. That turns \"I think it's good\" into a number I can check."
  - title: "Time windows as a check, not a rule."
    text: "Drivers can set an earliest and latest arrival time per stop. The GA still optimises distance only, and the app then replays the route leg by leg with real driving times and tells the driver which stops would be on time, early or late. Making them hard rules needs a different, harder problem (VRPTW), which we left for future work."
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
