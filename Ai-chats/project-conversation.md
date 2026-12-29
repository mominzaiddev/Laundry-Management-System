# AI Conversation Summary

## Laundry Management System --- Ashraf Power Laundry

### About this document

This document is a selected summary of the important project discussions
and learning topics. It is written in simple English from the project
work and conversation context available. It is **not a word-for-word
transcript** of the original ChatGPT conversations.

------------------------------------------------------------------------

## 1. Understanding the Assignment and the Real Problem

**My main question:**\
I have to complete a one-day software development assignment. I am a
beginner. Please explain what I need to build and how I should complete
the work step by step.

**AI assistance:**\
The assignment requires more than just building an application. I need
to understand a real problem, visit the business, collect genuine
information, build a small working tool using that data, document the
work and explain what I learned.

**What I worked on:**\
I chose Ashraf Power Laundry and focused on making laundry order
information easier to understand and analyse.

## 2. Planning the Project

**My main question:**\
What basic features should I work on for a laundry management project?

**AI assistance:**\
I can divide the application into smaller parts: - Customer
information - Laundry orders - Clothes and quantities - Bill
calculations - Payment information - Order records and dashboard

It is better to build and test the basic features first instead of
adding too many complicated features.

## 3. Creating the React Frontend

**My main question:**\
How do I create a dashboard in React, and where should I write the code?

**AI assistance:**\
The React application is kept in the `Frontend` folder. The main screen
is created using React components, and the application files are stored
inside `Frontend/src`.

**My main question:**\
What does `useState` do in React?

**AI assistance:**\
`useState` stores information that can change while the application is
running. For example, it can store customer details, form values, search
text and the currently selected page.

**My main question:**\
How can I add customer details through a form?

**AI assistance:**\
Create input fields for the customer's name, phone number and address.
Store the typed values in React state and handle the form submission.

**What I worked on:**\
I worked on the dashboard, customer form, search, editing information
and displaying records.

## 4. Understanding React Code and Fixing Frontend Errors

**My main question:**\
I cannot find the code section that I need to change. How can I locate
it?

**AI assistance:**\
Search for a nearby function, variable or heading in `App.jsx`. Check
the surrounding code before replacing anything so that the wrong section
is not changed.

**My main question:**\
My React application is showing a syntax error. What should I do?

**AI assistance:**\
Read the error message and check the file name and line number. A
missing bracket, quote, comma or incorrect template string can stop
React from compiling.

**My main question:**\
How can I open my dashboard after starting the project?

**AI assistance:**\
Run the frontend development command from the `Frontend` folder. When
Vite starts successfully, open the local address shown in the terminal,
usually `http://localhost:5173`.

**What I learned:**\
I learned to check the terminal error, find the relevant code and test
the application again after making a correction.

## 5. Understanding the Backend with Python Flask

**My main question:**\
What is a backend, and why does my project need one?

**AI assistance:**\
The backend processes application requests and communicates with the
database. The React frontend can request information from the backend
through API endpoints.

**My main question:**\
What is an API?

**AI assistance:**\
An API is a way for different parts of an application to communicate. In
this project, React can send a request to Flask, and Flask can return
information.

**What I worked on:**\
I used a Python Flask backend and worked with API routes for application
data.

## 6. Connecting the Frontend, Backend and Database

**My main question:**\
How can React get information from the Flask backend?

**AI assistance:**\
React can send an HTTP request to the backend API. The backend processes
the request and returns a response that React can display.

**My main question:**\
What should I check if the frontend is not showing the expected data?

**AI assistance:**\
Check that the frontend and backend servers are running, verify the API
address, and read the browser console and terminal messages.

**What I learned:**\
I learned that the frontend, backend and database have different
responsibilities and need to communicate correctly.

## 7. Working with Customers, Orders and Bills

**My main question:**\
How can I manage customer and laundry order information?

**AI assistance:**\
Keep customer and order information organised. Each order should have
details such as an order number, clothes, quantity and bill amount.

**My main question:**\
How can I calculate a laundry bill?

**AI assistance:**\
Use the service rate and quantity to calculate the amount. Add the
amounts for the items in an order to get the bill total.

**Project information used:**\
The collected order data uses a rate of ₹15 per item. The 20 records in
the CSV contain 79 clothes and a total bill amount of ₹1,185.

## 8. Understanding Payments and Damage Records

**My main question:**\
How should I handle payment and pending amounts?

**AI assistance:**\
The pending amount can be calculated by subtracting the amount paid from
the total bill.

**Project information used:**\
The shop's stated home delivery charge is ₹50. The damage compensation
arrangement discussed for the project is a 50/50 split.

**What I learned:**\
Business rules should be based on what the shop actually follows, rather
than assumptions made while coding.

## 9. Using Python to Read and Analyse CSV Data

**My main question:**\
I have collected 20 real laundry orders. How can I use this data in
Python?

**AI assistance:**\
Save the collected records in a CSV file. Python can read the file and
calculate useful information from the rows.

**My main question:**\
How do I read a CSV file?

**AI assistance:**\
Python's built-in `csv` module can read CSV data. `csv.DictReader` makes
it possible to access values using column names.

**My main question:**\
How can I calculate the total orders, clothes and revenue?

**AI assistance:**\
Read each row, convert number fields to numeric values and add them to
running totals.

**My main question:**\
How can I find the highest bill?

**AI assistance:**\
Compare the bill amount in each row and keep the record with the highest
amount.

**What I implemented:**\
I created `data.csv` and `analyze_orders.py` in the project root. The
Python script reads the CSV and prints a report.

**Actual output from the analysis script:**

``` text
===== ASHRAF POWER LAUNDRY REPORT =====
Total Orders: 20
Total Clothes: 79
Total Revenue: Rs. 1185.0
Highest Bill: Sumit
Highest Bill Amount: Rs. 210
======================================
```

## 10. Running the Project and Solving Terminal Problems

**My main question:**\
How do I run the frontend from PowerShell?

**AI assistance:**\
Open PowerShell in the project folder, move into the `Frontend` folder
and run `npm run dev`.

**My main question:**\
I typed the command incorrectly and PowerShell says it is not
recognised. What should I do?

**AI assistance:**\
Check the spelling of the command. For example, the correct command is
`npm`, not `nmp`.

**My main question:**\
What does a port already in use error mean?

**AI assistance:**\
It means another process may already be using that port. Check whether
the server is already running before starting another copy.

**What I learned:**\
I learned to run commands from the correct folder and read the terminal
output instead of guessing what went wrong.

## 11. Protecting Data and Testing Changes

**My main question:**\
How can I avoid losing existing project data when changing code?

**AI assistance:**\
Be careful when changing database or storage logic. Do not delete
existing records just to test a feature. Keep a backup and test changes
with care.

**My main question:**\
Should real customer names be published in a public GitHub repository?

**AI assistance:**\
Private customer information should not be exposed. Use anonymised names
in the public dataset and avoid uploading secret configuration files.

**What I worked on:**\
I anonymised the customer names in the CSV and added `.env` and other
unnecessary files to `.gitignore`.

## 12. Git and GitHub

**My main question:**\
What is Git, and why is it useful?

**AI assistance:**\
Git tracks changes in project files. A commit saves a version of the
work with a message describing the changes.

**My main question:**\
How can I upload my project to GitHub?

**AI assistance:**\
Initialise Git in the project folder, add the required files, create
commits, connect the local repository to GitHub and push the branch.

**My main question:**\
How can I check whether private files are being tracked?

**AI assistance:**\
Use Git commands to inspect tracked files and make sure `.env`,
`node_modules` and other private or unnecessary files are excluded.

**What I completed:**\
I created a public GitHub repository and pushed the Laundry Management
System project.

Repository:\
https://github.com/mominzaiddev/Laundry-Management-System

## 13. Project Documentation

**My main question:**\
What should I include in the README file?

**AI assistance:**\
The README should explain the project, its purpose, technologies, how to
run it, the actual output and known limitations.

**My main question:**\
What are `research.md` and `fieldwork.md` for?

**AI assistance:**\
`research.md` describes the problem and existing solutions.
`fieldwork.md` records the real shop visit, observations, conversation
and data collection process.

**What I worked on:**\
I created project documentation, added the fieldwork photos and saved
the research, fieldwork and reflection files in the `Docs` folder.

## 14. What I Learned from the Project

I started this project as a beginner and needed help with many parts of
the development process. I learned how to work with React, Python,
Flask, APIs, CSV files and GitHub.

I also learned how to read error messages, run commands from the correct
folders, test changes and organise project files.

The most important lesson was that software development is not only
about writing code. It is also important to understand the real problem,
collect genuine information, build something useful and test it
properly.

AI assistance helped me understand concepts and solve problems when I
got stuck. I still had to apply the changes, run the project and check
whether the code worked.
