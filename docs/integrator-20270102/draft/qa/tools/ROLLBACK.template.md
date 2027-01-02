# ROLLBACK, in plain English

What the install changed: one existing file, `index.html`. Everything else it added is new, and nothing calls the new files except the new lines in `index.html`. So putting the old page back takes the whole package out.

## Steps
1. Say that the staging copy is locked for a rollback.
2. Put the saved page back: upload `index.before.333e504c.html` (in this folder, {BEFOREBYTES} bytes) as `index.html`. Use the file; do not edit by hand.
3. Clear the site cache.
4. Read it back, twice. Run `python3 verify.py rollback`. It reads twice by itself. The page must read `{BEFORE}`.
5. Open the city in a fresh private window. It should look as it did before the install, and the gate caption is the old one again.
6. Leave the new files where they are. **Delete nothing.** They do nothing once the page no longer names them. Removing them later is a separate decision for the owner.
7. Release the lock. Write down what went wrong.

## If the read-back is wrong
- If the page does not read `{BEFORE}`: wait a minute (cache), run step 4 again. Then upload the saved file once more. If it still differs, stop and tell the owner. Do not try other edits.
- `{AFTER}` means the new page is still being served: the upload in step 2 did not take, or the cache was not cleared.

## What rollback does not do
A visitor with the page already open keeps what they loaded until they reload.
