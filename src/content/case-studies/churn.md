---
# Edit the text below. Anything in [ brackets ] shows on the site as a grey placeholder.
# Facts come from ~/ML_Ops/README.md (model card, drift and retrain sections) and reports/.
order: 2
project: churn
label: "MLOps"
title: "Customer Churn Prediction, end to end"
summary: "A model that predicts which customers of a UK online shop will stop buying in the next 90 days, wrapped in a full pipeline so it can be retrained, tracked and served like a real product."
role: "Solo, everything"
timeline: "About 2–3 weeks"
stack: "Python, scikit-learn, MLflow, FastAPI, Docker"
media: "[ 30–60 second demo GIF or video of the Retention Console ]"

card:
  image: ../../assets/images/churn-pipeline.png
  imageAlt: "Churn pipeline in three stages. Build: raw data, features, train, registry, export. Ship: pull request, CI, merge, Render build, live API. Watch and improve: prediction log, drift check, challenger, then promote only if better"
  blurb: "Not just a notebook: a full pipeline that trains, tracks experiments, serves the model through an API, and watches for drift, so it could actually be used by a real team."
  resultLabel: "Result"
  result: "PR-AUC 0.691 on held-out months. If a team can only call 10% of customers, 73% of the ones it picks really do churn (1.49× the base rate)."
  stack: "Python · scikit-learn · MLflow · Docker · FastAPI"

problem: "Keeping a customer is cheaper than finding a new one, but most shops only notice a customer has gone after they've stopped buying. I used about 780k real transactions from 5,878 customers of a UK online gift shop (the UCI Online Retail II dataset) to predict who is about to go quiet, so a retention team knows who to contact first."
diagram: ../../assets/images/churn-diagram.webp
diagramAlt: "Diagram of a loop: data, features, training with MLflow and the model registry, then FastAPI in Docker, the prediction log, a drift check, and retraining, which starts the loop again."
howItWorks: "Every month I take a snapshot of each active customer, using only what happened before that date, and label them as churned if they don't buy in the next 90 days. I picked 90 days because 80% of gaps between a customer's orders are 76 days or less. I train models, log every run to MLflow, and register the best one as the \"champion\". A FastAPI app in Docker serves it, and every prediction is saved. Then I replay later months through the API as if they were live traffic and check whether the inputs or the accuracy have drifted."
decisions:
  - title: "Split by time, not randomly."
    text: "Training uses mid-2010, validation early 2011, and the test is mid-2011, with a gap so no training label looks into the future. A random split would mix the same customer's past and future and make every number look better than it really is. A test checks this: if I add future transactions, the features must not change."
  - title: "I picked the stable model over the slightly better one."
    text: "Dropping one feature (tenure) cost about 0.02 PR-AUC but made all the inputs stop drifting. A model whose inputs drift just because of how the dataset was built can't be monitored: every alert would be noise."
  - title: "A new model has to win clearly."
    text: "The retrain script only promotes a challenger if its gain is statistically real and its calibration isn't worse. An earlier version only checked PR-AUC and promoted a model that ranked customers better but gave worse probabilities. I rolled that back and added the calibration guardrail."
wentWrong:
  title: "The model thought long history meant loyal"
  text: "My first version looked great on test, but once I replayed late-2011 traffic, monitoring flagged 8 of 12 features as drifting every month. It predicted 38% churn when the real number was 57%. The cause wasn't the customers, it was the dataset: it starts in December 2009, so in my 2010 training data nobody could have more than a year of history. By 2011 they could. The model had learned \"long history = loyal\" and kept missing churners. I fixed it by giving every customer the same 180-day lookback window, and later dropped tenure completely. In August 2011 the new model predicted 45% churn against a real 44%."
results:
  - value: "0.691"
    label: "PR-AUC on held-out test months (95% CI 0.671–0.712), with a 0.49 base rate"
  - value: "1.49×"
    label: "lift in the top 10% riskiest customers: 73% of them really churned"
nextTime: "Calibrate the challenger on recent data so it can pass the guardrail. Train on a full year of snapshots so Christmas is no longer a surprise. And move feature calculation into one shared place (a feature store) so training and serving can't drift apart. Honestly, gradient boosting wasn't significantly better than logistic regression here, so I'd also try keeping the simpler model."
---
