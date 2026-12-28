# UniGPA: GPA and CGPA Calculator

A free GPA and CGPA calculator for university students, on a 4.0 scale.

**Live demo:** https://silver-pegasus-8ae6f1.netlify.app

![UniGPA screenshot](screenshot.png)

## Features

- Semester GPA (SGPA) and updated CGPA, calculated as you type
- Optional previous CGPA and credit hours
- Editable grading scale
- Dark and light mode
- Copy result summary
- Data is saved only in your browser (`localStorage`)

## How to run

Download or clone this repository and open `index.html` in your browser.

## How it works

`GPA = sum of (grade points x credit hours) / total credit hours`

CGPA combines your previous CGPA and credit hours with the current semester in the same way.

## Project structure

| File | Purpose |
|---|---|
| `index.html` | Page layout |
| `app.js` | GPA calculation, grading scale and saved data |
| `styles.css` | Compiled Tailwind CSS |

## Built with

HTML, CSS (Tailwind, compiled) and JavaScript.

## Author

**Huzaifa Ghouri**, Computer Science, UET Taxila
