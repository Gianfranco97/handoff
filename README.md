# Handoff
Local setup (Python 3.10+ and SQLite):
```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install --only-binary=:all: -r requirements.txt
```
Double-click Start.command on macOS, or run python3 -B server.py in the activated environment.
Keep the terminal open. Stop with Ctrl+C before restarting. The owner opens automatically.
If already running, use the original terminal. Use admin and the password printed there to sign back in.
Passwords for the owner change on restart; existing sessions remain valid for up to 12 hours unless signed out.
Keep the terminal, browser profile and launch link private.

Use Client access to set the initial client password. Add client generates credentials immediately.
Copy them before closing the dialog. Changing credentials ends only that user’s sessions.
To test, open http://127.0.0.1:8765/ in a separate private window on this computer.
Only the owner adds tasks and marks them ready. Use the paper plane to send a task for review, the return arrow to withdraw it, or the status menu to change it. Sending a parent for review includes all active descendants that still need review, at every depth. If any will change, confirm their count first. Already ready or approved descendants are untouched. Reopening an approved task also reopens approved ancestors. Green and blue counters show approved and ready direct children respectively. A client requests changes with feedback or approves.
Approval closes a task. Development = ready + approved. Progress counts individual checklist items equally.
One file per comment, up to 25 MB. Video playback depends on browser codecs.

The desktop launcher is local-only. Do not expose the development server to the internet or share the private directory.
For remote use, provide production hosting with HTTPS, a production server, persistent storage, backups,
upload validation and resource limits, and replace local owner launch authentication.
Data including media lives in private/handoff.sqlite3. Back up the private folder while stopped.
Tests: python3 -B -m unittest -v (isolated temporary databases).

## Client resources
Select the client and open Resources to share project links, external service credentials and notes. All active accounts of that client can read these resources, including passwords. Only the owner can add, edit or remove entries. This does not change sign-in credentials for Handoff. Put passwords only in the dedicated password field, never in URLs or notes. Removing a resource does not invalidate copies; rotate the password at the external service when withdrawing access.

Resource passwords use authenticated encryption. Keep the generated resources.key file on the persistent data volume, outside the database and app image. Protect the volume: anyone with both the database and the file can decrypt the passwords. Back up the key separately in protected storage and restore it alongside the matching database.

## Language
Spanish is the default. Choose English or Español on the sign-in page or dashboard.
The choice is stored per browser. Task names and comments retain their original text.
Language tests: node --test test_language.js.

## Hosted mode
Build the Dockerfile and route the HTTPS service domain to internal HTTP port 3000.
Mount a new named volume at /data, writable by UID 10001. Back up this volume before changing it.
Set HANDOFF_HOST to the exact public hostname without scheme or path, and HANDOFF_OWNER_SHA256
to the lowercase SHA-256 hex digest of a random 32-byte URL-safe owner key (hash the encoded text without newline).
Keep the original key offline. Use admin as username. Do not set a human password.
Do not expose container ports directly; only the trusted reverse proxy should set X-Forwarded-Proto.
Use one replica, and keep the volume and owner digest across deployments.

## Initial workspace
The demo is used only on the first startup of an empty database. Override HANDOFF_SEED
with single-line JSON in this format: ["Studio","studio",[["Website","Home",["Copy","Design"]]]].
The fields are client name, login name and a list of [group, section, task titles].
Keep customer data outside version control. Remove this variable after initialization.

## Continuous deployment
Push to main to run both test suites and request an Easypanel deployment.
Store the HTTPS deployment trigger URL in the repository Actions secret EASYPANEL_DEPLOY_URL.
The workflow checks request acceptance. Check the service deployment history for build status.

## Task data
The first start on an older database adds task hierarchy, ordering, revisions, description media and reply metadata in a transaction. Keep a backup of the stopped volume before updating. The one-time tree migration turns groups and sections into pending parent tasks, preserving original task IDs and discussions. Parent tasks contribute to progress, so percentages may change. All active tasks and subtasks count individually. The client must approve each ready task separately, including parents. Archiving hides a branch and its files; restoring preserves its discussion. Changing content requires review again, including previously approved ancestors. The compact state API omits note bodies; thread pages return ten entries, newest first.

## Organizing reviews
Use the plus beside any task to add a subtask. Use the pencil to rename it, edit a description or select a parent by its full path. The client portal shows only the signed-in client’s tasks, review queue and feedback. Drag the handle to reorder siblings. Trash is reversible; restore ancestors first.
Open a title for a quick view or use the expand icon for a shareable page. Task links require sign-in and the correct client account. Use Reply to quote a specific comment. The latest page opens first; each page reads from oldest to newest, with the composer below. Use Older or Newer to navigate. Authors can edit or remove their own messages. Edits are labeled; removing a message also removes its attachment, but preserves replies. Legacy client messages without a reliable account ID are read-only.
Descriptions support headings, lists, bold, italics, quotes, inline code and HTTP(S) links. Preview before saving. Attach up to 12 images, GIFs or videos per save (25 MB combined). Files are served only to authorized participants.
The approval button stays available to clients on open items. It lists outstanding children and links to them. Once every child is approved and the owner has marked the parent ready, the client can explicitly confirm the parent.

## Client accounts
Open Client access as the workspace owner to add users, change usernames or set a new password.
Usernames are unique across clients and case-insensitive. Use 12–120 characters for a new password or generate one. Leaving the password blank while editing keeps the current one. Stored passwords are never displayed.
Revoke access signs that user out on every device. Grant access restores sign-in without restoring old sessions. An account without a password needs one before first use.
The first startup after upgrading associates legacy sessions and usernames with each client's original account. Existing random keys remain valid and are rehashed after successful login.

## Blocked tasks and email notifications

Owners can mark a task **Blocked** without counting it as ready or approved. Confirming a parent review includes blocked descendants. Owners may also reply on approved tasks without reopening them.

Under **Notifications**, the owner manages global owner addresses and separate recipient lists and email languages for each client. Review batches produce one message per recipient. Clients receive review notices, replies to their comments and new owner comments on ready, approved or changes-requested tasks. Owners receive client approvals, change requests, comments, edits and deletions. Reading pages does not send mail.

Configure the hosted service with a sending-only `RESEND_API_KEY` secret and `RESEND_FROM` on a verified domain, then redeploy. Never commit credentials. With either missing, preferences can still be saved; new events are not queued or replayed. Each email goes to a single recipient and contains the event and authenticated task links, not comment contents. Transient errors are retried up to eight attempts. Check delivery in Resend; the local development launcher does not run the delivery worker.

## Task trees and feedback

Status filters keep matching tasks in their original hierarchy. Muted ancestors provide context. Counters always include all direct subtasks; the blocked count only appears above zero.

Clients can select **Request changes** when posting feedback in any state. Requesting changes on an approved task reopens it and invalidates approved ancestors. The owner or the client account that authored a comment can mark it resolved. Resolution does not automatically change task status, request review or approve work.
