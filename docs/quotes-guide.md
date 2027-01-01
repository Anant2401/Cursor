# Quote library: how to update it (every 3 months)

- `DB/pehchaan_quotes.json`: lines ready for the website, each with English, Hindi and a source.
- `DB/pehchaan_quotes_waiting.json`: sentences copied word for word from the books, NOT chosen yet.
- `DB/pehchaan_life_stories.json`: "Who am I?" stories, 6 clues and a name.

Steps
1. Choose about 75 lines from the waiting file. Read the text around each one in the book first (the book links are in `meta.books`). Leave a line out if it means something else in its place.
2. Write simple Hindi. Add the line to the library and remove it from the waiting file.
3. Add 2 life stories. Every clue needs a source that was read. Mix women and men, Chhattisgarh and elsewhere, and different fields.
4. Run `node scripts/build-quotes.cjs`, then all `scripts/validate-*.cjs`.

Leave out: promises that effort always brings success, shame, anything that could hurt a student who failed, leaders now in office, religion or caste arguments, and any quote without its original source. Living people: public facts only.
