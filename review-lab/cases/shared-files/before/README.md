# Shared files

An owner can download their own files. `createShare` creates a link that gives its holder access to one file until the link expires. File numbers are visible to every user.

`download(store, request)` answers a request with `fileId`, an optional signed-in `userId`, an optional share `token` and the current time as `now`.

Run the checks with `npm test`.
