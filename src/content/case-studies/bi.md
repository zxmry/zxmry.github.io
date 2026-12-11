---
# Edit the text below. Anything in [ brackets ] shows on the site as a grey placeholder.
# Facts come from github.com/zxmry/business-ai-zam (README.md, PLAN.md, ROADMAP.md, ai.py, data.py, tests), up to the 5 Dec 2026 update.
order: 1
project: bi
label: "LLM app"
title: "AI Business Intelligence Assistant"
summary: "A tool where you upload a CSV or Excel file, ask a question in normal English, and get back the answer, the SQL behind it, and a chart."
role: "Solo, everything"
timeline: "About 2–3 weeks"
stack: "Python, Streamlit, DuckDB, Claude API"
media: "[ 30–60 second demo GIF or video ]"

card:
  image: ../../assets/images/bi-overview.webp
  imageAlt: "The BI Assistant Overview page for a 500-row sales file: row and column counts, missing cells, a table describing each column, and a note about outliers in revenue"
  blurb: "Upload business data, ask questions in plain English, and get back an answer with a chart. I built the whole pipeline: from the question, to the SQL, to the chart. Most of it also works with no AI at all."
  resultLabel: "Result"
  result: "32 automated tests run on every push. 4 of its 5 pages work with no API key."
  stack: "Python · Claude API · DuckDB · Streamlit"

problem: "Lots of people have their sales data in a spreadsheet but don't know SQL, so every question (\"which region sold the most last month?\") means waiting for someone else to pull the numbers. I wanted a tool where you just ask. [ check: is there a real person or moment that gave you this idea? ]"
diagram: ../../assets/images/bi-diagram.webp
diagramAlt: "Diagram: you type a question, Claude reads it with the column names and writes SQL, the SQL is checked to be one SELECT only, DuckDB runs it, and you get an answer and chart with the SQL used. Rows or errors go back to Claude."
howItWorks: "You upload a CSV or Excel file and it's loaded into DuckDB, a small database that runs inside the app. When you ask a question, I send Claude the question plus a summary of the tables (column names, types and 5 sample rows) and give it one tool: run_sql. Claude writes a query, my code checks it and runs it, and the rows go back to Claude so it can explain the result. The page shows the answer, a table, a chart and the SQL it used, so you can check its work."
decisions:
  - title: "DuckDB instead of a database server."
    text: "DuckDB runs SQL straight on the uploaded data inside the app, so there's nothing to install or host. For one person's spreadsheet a full database server would be overkill."
  - title: "The AI is never trusted with the data."
    text: "My code only runs a query if it's exactly one SELECT statement, and DuckDB's file access is switched off, so the AI can read the tables but can't change them or touch files on disk. If a query fails, the error goes back to Claude so it can fix it, with a limit of 5 tries so it can't loop forever."
  - title: "Useful without AI."
    text: "I split the app into five pages: Overview, Explore, SQL, Ask AI and Report. Only Ask AI needs the API. The others profile data quality, build charts with clicks, run your own SQL, and export a report."
wentWrong:
  title: "My AI app didn't work without AI credit"
  text: "The first version was just a chat box, and my API account had no credit, so the whole app was an error message. Instead of waiting, I treated it as a design problem. I made the app open cleanly with no key, showing a friendly \"AI paused\" message instead of crashing. I added a clearly labelled demo mode with real numbers from the sample data. And I built the four offline pages. It ended up a better tool, because most questions don't need an LLM at all."
results:
  - value: "32"
    label: "automated tests (SQL guard, file loading, the AI loop with a fake client, the app pages), run on GitHub on every push"
  - value: "4 of 5"
    label: "pages work fully offline, with no API key or credit"
nextTime: "The big missing piece is measuring the AI itself. Once I have API credit, I want to run a fixed set of real questions on the sample data and check every answer against numbers I work out by hand, so I can say how often it's right. [ check: add this result here once you've run it ]"
---
