# Calendar processing tool
We are building a calendar assistant.


---
# Big picture checklist



---
# Iterations


## Iteration 6

- [ ] Build v9
- [ ] When I download the file, I want the name of the file to make it obvious what event it's associated with. If single event, seems easy. If multiple events, pick a theme that is a reasonable average and an event number. 


## Iteration 5

- [ ] Build v8
- [ ] Remove all the test functionality (eg test event, test card, etc) added in v7. It feels too confusing to the flow.




## Iteration 4

Test event card + ICS versioning

- [ ] Build v7
- [ ] Add a test event card that appears above the extracted events table after extraction. It shows a read-only preview of the first extracted event only.
- [ ] The test card must sync in real time with row 1 of the events table — any edit made to row 1 instantly updates the test card. They must never be out of sync.
- [ ] The test card is read-only — no cells are editable. It is a live preview only.
- [ ] The test card has a "Download test event" button that exports a single-event .ics for the first event only.
- [ ] The test card footer note reads: "If anything looks wrong, fix it in the table below before downloading everything."
- [ ] Each extracted event must be assigned a stable UID (e.g. UUID) at extraction time. The UID never changes, even after edits.
- [ ] Each event must track a SEQUENCE integer starting at 0. Every time any field on that event is edited, increment its SEQUENCE by 1.
- [ ] Every .ics export (both test and bulk) must include each event's current UID and SEQUENCE fields so calendar apps (Google, Apple, Outlook) replace rather than duplicate re-imported events.
- [ ] SEQUENCE is internal state only — never shown in the UI.

## Iteration 3
![How it is now](image.png)

- [x] Build v6
- [x] Use Design_Spec file
- [x] i want the "Your kid's schedule, finally on your calendar." to be on two lines. finally being the first word of the second line



- [x] Build v5
- [x] If there any extracted events which means it successfully extracted, have the button say clear all or something to let folks clear out the table and restart


- [x] Build v4
- [x] Remove the group edit panel (find/replace is too rigid)
- [x] Replace with an AI edit box — a free-text field where I can type natural language instructions to modify the extracted events (e.g. "shorten all titles", "remove duplicates", "add location X to all soccer events")


- [x] Build v3
- [x] I want checkmarks for each event extracted so that I can export one or selected multiple events at a time as an .ics 
- [x] Remove the plain text summary panel — the selectable event table makes it redundant.





## Iteration 2
![How it is now](image.png)

- [x] Build v2
- [x] So the below worked well. I want important details from notes to be included into the calendar. For example, instead of just saying No School in title. I would like it to say Holiday - Christmas or Holiday - Rosh Hashanah.  


## Iteration 1
- [x] Build v1
    - [x] I want to be able to input an image, PDF, or text and have it create an single ICS file I can import into Google Calendar or Apple Calendar.
    - [x] Pull out all the events from it
    - [x] Output a simple plain-text summary list of every event extracted, formatted as: Date | Title | Time (or All Day) | Location
    - [x] Output a single valid ICS file first, formatted as: Date | Title | Time (or All Day) | Location

    For the app interactions
    - For the interactions with the app, I would like to have there be a box which lets me input text or drag or import in files that are images or PDFs.
    - Then it should output the list of events with all details that will be part of the calendar event
    - And I would like to make inline edits to the outputted events

---
# Process
- The user will place the next tasks for you into an iteration.
- Work on the tasks in the earliest incomplete iteration in order until they are complete
- Have the user confirm that tasks are complete, test them, then check them off
    - Tasks are marked as `[ ][-][x]` for `not started`, `in-progress` and `complete` respectively
- Commit the iteration before moving onto the next one